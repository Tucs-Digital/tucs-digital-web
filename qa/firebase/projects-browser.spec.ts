import { expect, test, type Page } from "@playwright/test";
import { choose, setToggle } from "./form-ui";
import AxeBuilder from "@axe-core/playwright";
import { Firestore } from "firebase-admin/firestore";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const host = "127.0.0.1:8177";
const auth = "127.0.0.1:9177";
const projectId = "demo-tucs-projects";
const email = "editor@example.invalid";
const password = `demo-${randomUUID()}`;
const evidence = process.env.TUCS_PROJECTS_EVIDENCE;

async function capture(page: Page, filename: string) {
  if (!evidence) return;
  await mkdir(evidence, { recursive: true });
  await page.screenshot({ path: resolve(evidence, filename) });
}

test("CMS: guardar, publicar, reordenar, republicar y archivar por navegador", async ({ page, browser, baseURL }) => {
  expect(process.env.FIRESTORE_EMULATOR_HOST).toBe(host);
  expect(process.env.FIREBASE_AUTH_EMULATOR_HOST).toBe(auth);
  expect(process.env.GCLOUD_PROJECT).toBe(projectId);
  const created = await fetch(`http://${auth}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
  });
  expect(created.ok).toBe(true);
  const { localId } = await created.json();
  const store = new Firestore({ projectId, host, ssl: false });
  try {
    await store.doc(`users/${localId}`).create({ role: "admin", active: true });
  } finally { await store.terminate(); }

  const publicContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const visitor = await publicContext.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  const full = (path: string) => `${baseURL}${path}`;
  const titles = (p: Page) => p.locator(".project-list h3");
  const fresh = async (path: string) => (await visitor.goto(full(path))) ?? await visitor.reload();
  async function show(path: string, expected: string[]) {
    const response = await fresh(path);
    expect(response?.status()).toBe(200);
    expect(response?.headers()["cache-control"]).toContain("no-store");
    await expect(titles(visitor)).toHaveText(expected);
  }
  async function fill(title: string, sortOrder: number, featured: boolean) {
    await page.getByLabel("Título del proyecto").fill(title);
    await page.getByLabel("Resumen").fill("Ficha de prueba del CMS. Contenido exclusivo del emulador.");
    await page.getByLabel("Orden de presentación").fill(String(sortOrder));
    await setToggle(page, "Proyecto destacado", featured);
  }
  async function send(button: string) {
    const response = page.waitForResponse(r => r.url() === full("/api/admin/catalog/proyectos") && r.request().method() === "POST");
    await page.getByRole("button", { name: button, exact: true }).click();
    const result = await response;
    expect(result.status(), result.status() === 204 ? undefined : await result.text()).toBe(204);
  }
  async function create(title: string, slug: string, order: number, featured: boolean) {
    await page.getByRole("link", { name: "Nuevo proyecto" }).click();
    await fill(title, order, featured);
    await expect(page.getByRole("region", { name: "Vista previa interna" })).toContainText(title);
    await send("Guardar borrador");
    await expect(page).toHaveURL(`/admin/proyectos/editar/${slug}`);
    await expect(page.getByRole("status").filter({ hasText: "Borrador guardado." })).toBeVisible();
    await expect(page.getByRole("button", { name: "Publicar", exact: true })).toBeEnabled();
  }
  const edit = (slug: string) => page.goto(full(`/admin/proyectos/editar/${slug}`));
  const first = "Ficha QA — Taller";
  const revised = "Ficha QA — Taller revisado";
  const second = "Ficha QA — Archivo";
  const third = "Ficha QA — Catálogo";
  try {
    await visitor.goto(full("/proyectos"));
    await expect(visitor.getByText("Archivo en preparación.", { exact: false })).toBeVisible();
    await show("/#proyectos", []);
    await expect(visitor.getByText("No hay proyectos destacados por ahora.")).toBeVisible();
    await page.goto("/admin/login");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    const session = page.waitForResponse(r => r.url() === full("/api/admin/session") && r.request().method() === "POST");
    await page.getByRole("button", { name: "Ingresar al panel" }).click();
    expect((await session).status()).toBe(204);
    await expect(page.getByRole("heading", { name: "Dashboard", level: 1 })).toBeVisible();
    expect((await page.context().cookies()).some(c => c.name === "tucs-qa-session" && c.httpOnly && c.sameSite === "Strict")).toBe(true);
    await page.getByRole("link", { name: "Proyectos", exact: true }).click();
    await create(first, "ficha-qa-taller", 20, true);
    await show("/proyectos", []);
    await expect(visitor.getByText(first, { exact: true })).toHaveCount(0);
    expect((await visitor.goto(full("/proyectos/ficha-qa-taller")))?.status()).toBe(404);
    await send("Publicar");
    await expect(page.getByText("Versión pública:")).toBeVisible();
    await show("/#proyectos", [first]);
    await expect(visitor.locator(".project-list img")).toHaveCount(0);
    await visitor.getByRole("link", { name: `Ver proyecto: ${first}` }).click();
    await expect(visitor).toHaveURL("/proyectos/ficha-qa-taller");
    await expect(visitor.getByRole("heading", { name: first, exact: true })).toBeVisible();
    await expect(visitor.getByRole("link", { name: "Quiero un proyecto similar" })).toHaveAttribute("href", "/#brief");
    await expect(visitor.getByRole("link", { name: "Visitar sitio" })).toHaveCount(0);
    await page.getByLabel("Título del proyecto").fill(revised);
    await page.getByLabel("Orden de presentación").fill("1");
    await page.getByLabel("Categoría").fill("Demo / Editorial");
    await choose(page, "Portada", "Estudio Norte · arquitectura");
    await page.getByLabel("Texto alternativo de la portada").fill("Ilustración de fachada en tonos arena.");
    await expect(page.getByRole("img", { name: "Ilustración de fachada en tonos arena." })).toBeVisible();
    await expect(page.getByRole("button", { name: "Archivar", exact: true })).toBeDisabled();
    await Promise.all([
      page.waitForEvent("dialog").then(async dialog => { expect(dialog.type()).toBe("confirm"); await dialog.dismiss(); }),
      page.getByRole("link", { name: "Volver al catálogo" }).click(),
    ]);
    await expect(page.getByLabel("Título del proyecto")).toHaveValue(revised);
    await send("Guardar borrador");
    await expect(page.getByRole("button", { name: "Republicar" })).toBeEnabled();
    await expect(page.getByText("Cambios sin publicar")).toBeVisible();
    await capture(page, "proyectos_panel_borrador_privado.png");
    await show("/proyectos", [first]);
    await expect(visitor.locator(".project-list img")).toHaveCount(0);
    await show("/#proyectos", [first]);
    await page.getByRole("link", { name: "Volver al catálogo" }).click();
    await create(second, "ficha-qa-archivo", 10, false);
    await send("Publicar");
    await expect(page.getByText("Versión pública:")).toBeVisible();
    await page.getByRole("link", { name: "Volver al catálogo" }).click();
    await create(third, "ficha-qa-catalogo", 15, true);
    await send("Publicar");
    await show("/proyectos", [second, third, first]);
    await show("/#proyectos", [third, first]);
    await edit("ficha-qa-taller");
    await send("Republicar");
    await expect(page.getByText("Cambios sin publicar")).toHaveCount(0);
    await show("/#proyectos", [revised, third]);
    await expect(visitor.getByRole("img", { name: "Ilustración de fachada en tonos arena." })).toHaveAttribute("src", "/assets/projects/norte.svg");
    await visitor.locator("#proyectos .project-catalog").scrollIntoViewIfNeeded();
    await capture(visitor, "proyectos_home_publicada.png");
    await show("/proyectos", [revised, second, third]);
    await capture(visitor, "proyectos_archivo_publicado.png");

    await page.getByRole("link", { name: "Volver al catálogo" }).click();
    await expect(page.getByRole("link", { name: `Editar ${revised}` })).toBeVisible();
    const filter = page.getByRole("navigation", { name: "Filtrar por estado" });
    await filter.getByRole("link", { name: "Publicados" }).click();
    await expect(page).toHaveURL("/admin/proyectos?estado=published");
    const search = page.getByRole("searchbox", { name: "Buscar en esta página" });
    await search.fill("tállér");
    await expect(page.getByRole("list", { name: "Proyectos" }).getByRole("listitem")).toHaveCount(1);
    await expect(page.getByRole("link", { name: `Editar ${revised}` })).toBeVisible();
    await search.fill("sin-coincidencias-qa");
    await expect(page.getByRole("heading", { name: "No encontramos coincidencias" })).toBeVisible();
    await page.getByRole("search").getByRole("button", { name: "Limpiar búsqueda" }).click();
    await expect(search).toHaveValue("");
    await expect(search).toBeFocused();
    expect((await new AxeBuilder({ page }).include(".cms-catalog")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
    await capture(page, "proyectos_panel_catalogo.png");
    const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    try {
      await mobile.goto(full("/#proyectos"));
      await expect(titles(mobile)).toHaveText([revised, third]);
      expect(await mobile.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    } finally { await mobile.close(); }

    for (const slug of ["ficha-qa-taller", "ficha-qa-catalogo", "ficha-qa-archivo"]) {
      await edit(slug);
      await page.getByRole("button", { name: "Archivar", exact: true }).click();
      await send("Confirmar archivo");
      await expect(page.getByText("Archivado", { exact: true })).toBeVisible();
      await fresh("/proyectos");
      await expect(visitor.locator(`#ficha-${slug}`)).toHaveCount(0);
      expect((await visitor.goto(full(`/proyectos/${slug}`)))?.status()).toBe(404);
    }
    await show("/#proyectos", []);
    await show("/proyectos", []);
    await expect(visitor.getByText("Todavía no hay proyectos publicados.", { exact: false })).toBeVisible();

    // Paginación real sin dejar fichas de prueba en el resto de la suite.
    const paging = new Firestore({ projectId, host, ssl: false });
    const sample = randomUUID().slice(0, 8);
    const rows = Array.from({ length: 21 }, (_, index) => paging.doc(`projects/qa-paginacion-${sample}-${index}`));
    let inserted = false;
    try {
      const batch = paging.batch();
      rows.forEach((ref, index) => batch.create(ref, { title: `QA · Página ${index + 1}`, status: "published", sortOrder: index }));
      await batch.commit();
      inserted = true;
      await page.goto("/admin/proyectos?estado=published");
      const list = page.getByRole("list", { name: "Proyectos" });
      await expect(list.getByRole("listitem")).toHaveCount(20);
      await page.getByRole("link", { name: "Siguiente página" }).click();
      await expect(page).toHaveURL(url => url.searchParams.get("estado") === "published" && url.searchParams.has("despues"));
      await expect(list.getByRole("listitem")).toHaveCount(1);
      await expect(list.getByRole("link", { name: "Editar QA · Página 21" })).toBeVisible();
      await page.getByRole("link", { name: "Primera página" }).click();
      await expect(page).toHaveURL("/admin/proyectos?estado=published");
      await expect(list.getByRole("listitem")).toHaveCount(20);
    } finally {
      try {
        if (inserted) {
          const batch = paging.batch();
          rows.forEach(ref => batch.delete(ref));
          await batch.commit();
        }
      } finally { await paging.terminate(); }
    }
  } finally { await publicContext.close(); }
});

test("sin Firestore: distinguir caída del catálogo vacío sin romper la home", async ({ page }) => {
  for (const path of ["/proyectos", "/#proyectos"]) {
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.getByText("No pudimos cargar los proyectos.", { exact: false })).toBeVisible();
    await expect(page.getByText("Archivo en preparación.", { exact: false })).toHaveCount(0);
    await expect(page.getByText("No hay proyectos destacados por ahora.")).toHaveCount(0);
    if (path === "/#proyectos") await expect(page.locator("#tecnologias h2")).toBeVisible();
  }
  for (const path of ["/servicios", "/#servicios"]) {
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.getByText("No pudimos cargar los servicios.", { exact: false })).toBeVisible();
    await expect(page.getByText("Todavía no hay servicios publicados.", { exact: false })).toHaveCount(0);
    if (path === "/#servicios") {
      await expect(page.getByText("No pudimos cargar los planes.", { exact: false })).toBeVisible();
      await expect(page.getByRole("form", { name: "Brief de proyecto" })).toBeVisible();
    }
  }
});
