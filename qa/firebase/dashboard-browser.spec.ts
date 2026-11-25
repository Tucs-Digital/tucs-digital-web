import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { Firestore } from "firebase-admin/firestore";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const host = "127.0.0.1:8177";
const auth = "127.0.0.1:9177";
const projectId = "demo-tucs-projects";

async function capture(page: Page, filename: string) {
  const directory = process.env.TUCS_DASHBOARD_EVIDENCE;
  if (!directory) return;
  await mkdir(directory, { recursive: true });
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.screenshot({ path: resolve(directory, filename), fullPage: true, animations: "disabled" });
}

test("Dashboard editorial: datos reales del emulador, navegación, contraste y sesión", async ({ page, browser }) => {
  expect(process.env.FIRESTORE_EMULATOR_HOST).toBe(host);
  expect(process.env.FIREBASE_AUTH_EMULATOR_HOST).toBe(auth);
  expect(process.env.GCLOUD_PROJECT).toBe(projectId);
  await page.setViewportSize({ width: 1536, height: 1024 });

  const seed = randomUUID().slice(0, 8);
  const email = `dashboard-${seed}@example.invalid`;
  const password = `demo-${randomUUID()}`;
  const created = await fetch(`http://${auth}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
  });
  expect(created.ok).toBe(true);
  const { localId }: { localId: string } = await created.json();
  const store = new Firestore({ projectId, host, ssl: false });
  const member = store.doc(`users/${localId}`);
  const slug = `aa-qa-dashboard-${seed}`;
  const project = { summary: "Contenido de validación aislado del sitio de producción.", featured: true, sortOrder: 0 };
  const service = { name: "Servicio de validación", summary: project.summary, sortOrder: 0,
    status: "published", priceMode: "quote", amountMinor: null, currency: null };
  const fixtures = [
    [store.doc(`projects/${slug}-uno`), { ...project, title: "QA · Portada Norte", category: "Ficha de validación",
      cover: { id: "norte", alt: "Ilustración de una fachada" }, status: "published" }],
    [store.doc(`projects/${slug}-dos`), { ...project, title: "QA · Portada Oliva", category: "Ficha de validación",
      cover: { id: "oliva", alt: "Ilustración en tonos oliva" }, status: "published" }],
    [store.doc(`projects/${slug}-tres`), { ...project, title: "QA · Portada Flujo", category: "Ficha de validación",
      cover: { id: "flujo", alt: "Ilustración con formas superpuestas" }, status: "published" }],
    [store.doc(`projects/${slug}-borrador`), { ...project, title: "QA · Borrador privado", status: "draft" }],
    [store.doc(`projects/${slug}-archivo`), { ...project, title: "QA · Proyecto archivado", status: "archived" }],
    [store.doc(`services/${slug}`), service],
    [store.doc(`plans/${slug}`), { title: "Plan de validación", serviceSlug: slug, summary: project.summary, status: "draft",
      sortOrder: 0, featured: false, inclusions: [], exclusions: [], priceMode: "quote", amountMinor: null, currency: null }],
  ] as const;

  const signIn = async () => {
    await page.goto("/admin/login");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Ingresar al panel" }).click();
    await expect(page.getByRole("heading", { name: "Dashboard", level: 1 })).toBeVisible();
  };
  const kpi = (kind: string) => page.locator(`.cms-dashboard-stat[data-catalog="${kind}"] dd strong`);
  const ax = () => new AxeBuilder({ page }).include(".cms-workspace")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  let memberCreated = false;
  let seeded = false;
  try {
    await member.create({ role: "admin", active: true });
    memberCreated = true;
    await signIn();

    const initial = Object.fromEntries(await Promise.all(["proyectos", "servicios", "planes", "published"].map(async kind =>
      [kind, Number((await kpi(kind).textContent())?.replaceAll(".", ""))] as const)));
    if (initial.proyectos === 0) await expect(page.getByText("Aún no hay proyectos destacados publicados.")).toBeVisible();
    const batch = store.batch();
    for (const [ref, data] of fixtures) batch.create(ref, data);
    await batch.commit();
    seeded = true;
    await page.reload();
    for (const [kind, delta] of Object.entries({ proyectos: 5, servicios: 1, planes: 1, published: 4 })) {
      await expect(kpi(kind)).toHaveText(new Intl.NumberFormat("es-AR").format(initial[kind] + delta));
    }
    const highlights = page.getByRole("region", { name: "Proyectos destacados" });
    await expect(highlights.getByRole("link", { name: /^QA · Portada/ })).toHaveCount(3);
    await expect(highlights.getByText("QA · Borrador privado")).toHaveCount(0);
    await expect(highlights.getByText("QA · Proyecto archivado")).toHaveCount(0);
    await expect(highlights.getByRole("img", { name: "Ilustración de una fachada" })).toBeVisible();
    await expect(highlights.getByRole("link", { name: "QA · Portada Norte" })).toHaveAttribute("href", `/proyectos/${slug}-uno`);
    expect((await ax()).violations).toEqual([]);

    await page.getByRole("link", { name: "Saltar al contenido" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
    const theme = page.getByRole("button", { name: "Tema oscuro del panel" });
    await theme.click();
    await expect(theme).toHaveAttribute("aria-pressed", "true");
    expect((await ax()).violations).toEqual([]);
    await theme.click();
    await page.locator("body").click({ position: { x: 10, y: 10 } });
    await capture(page, "dashboard_escritorio.png");

    const quickActions = page.getByRole("region", { name: "Accesos rápidos" });
    for (const [label, kind] of [["Nuevo proyecto", "proyectos"], ["Nuevo servicio", "servicios"], ["Nuevo plan", "planes"]] as const) {
      await quickActions.getByRole("link", { name: label }).click();
      await expect(page).toHaveURL(`/admin/${kind}/nuevo`);
      await expect(page.getByRole("heading", { name: label, level: 1 })).toBeVisible();
      await page.getByRole("link", { name: "Dashboard", exact: true }).click();
      await expect(page.getByRole("heading", { name: "Dashboard", level: 1 })).toBeVisible();
    }

    const mobile = await browser.newContext({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, storageState: await page.context().storageState(),
    });
    try {
      const phone = await mobile.newPage();
      await phone.goto(new URL("/admin", page.url()).href);
      const menu = phone.getByRole("button", { name: "Menú del panel" });
      const nav = phone.getByRole("navigation", { name: "Navegación administrativa" });
      await expect(nav).toBeHidden();
      for (const width of [320, 390]) {
        await phone.setViewportSize({ width, height: 844 });
        expect(await phone.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
      await capture(phone, "dashboard_movil.png");
      await menu.click();
      await expect(menu).toHaveAttribute("aria-expanded", "true");
      await nav.getByRole("link", { name: "Servicios", exact: true }).focus();
      await phone.keyboard.press("Escape");
      await expect(menu).toBeFocused();
      await expect(nav).toBeHidden();
      await menu.click();
      await nav.getByRole("link", { name: "Proyectos", exact: true }).click();
      await expect(phone).toHaveURL("/admin/proyectos");
      await expect(menu).toHaveAttribute("aria-expanded", "false");
    } finally { await mobile.close(); }

    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL("/admin/login");
    expect((await page.request.get("/api/admin/access")).status()).toBe(401);
  } finally {
    try {
      if (seeded || memberCreated) {
        const cleanup = store.batch();
        if (seeded) for (const [ref] of fixtures) cleanup.delete(ref);
        if (memberCreated) cleanup.delete(member);
        await cleanup.commit();
      }
    } finally { await store.terminate(); }
  }
});
