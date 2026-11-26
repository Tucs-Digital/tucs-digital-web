import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { choose, setToggle } from "./form-ui";
import { Firestore } from "firebase-admin/firestore";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { chooseTheme } from "../../tests/header-controls";

test("Footer: el catálogo público sigue el orden editorial sin incluir borradores", async ({ page, browser, baseURL }) => {
  const projectId = "demo-tucs-projects", host = "127.0.0.1:8177";
  expect(process.env.FIRESTORE_EMULATOR_HOST).toBe(host);
  expect(process.env.GCLOUD_PROJECT).toBe(projectId);
  const db = new Firestore({ projectId, host, ssl: false });
  const names = ["Desarrollo web", "Ecommerce", "Sistemas a medida", "Automatización", "Consultoría", "Borrador privado"];
  const refs = names.map((_, index) => db.doc(`services/qa-footer-${index}`));
  const evidence = process.env.TUCS_FOOTER_REFERENCE_EVIDENCE;
  let inserted = false;
  try {
    const batch = db.batch();
    refs.forEach((ref, index) => batch.create(ref, {
      name: names[index], status: index === 5 ? "draft" : "published", sortOrder: index * 10,
      summary: "Ficha de prueba exclusiva del emulador.", priceMode: "quote", featured: false, amountMinor: null, currency: null,
    }));
    await batch.commit();
    inserted = true;
    await page.setViewportSize({ width: 1265, height: 750 });
    await page.goto("/contacto");
    const footer = page.getByRole("contentinfo");
    const links = footer.getByRole("navigation", { name: "Servicios", exact: true }).locator('a[href^="/servicios/qa-footer-"]');
    await expect(links).toHaveText(names.slice(0, 5));
    if (evidence) {
      await mkdir(evidence, { recursive: true });
      for (const theme of ["light", "dark"] as const) {
        await chooseTheme(page, theme);
        await page.evaluate(() => document.fonts.ready);
        await footer.screenshot({ path: resolve(evidence, `footer_${theme}_1265.png`) });
      }
    }
    await refs[4].update({ sortOrder: 1 });
    await refs[1].update({ status: "archived" });
    const noJs = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    try {
      const visitor = await noJs.newPage();
      await visitor.goto("/contacto");
      const mobileFooter = visitor.getByRole("contentinfo");
      const mobileLinks = mobileFooter.getByRole("navigation", { name: "Servicios", exact: true }).locator('a[href^="/servicios/qa-footer-"]');
      await expect(mobileLinks).toHaveText([names[0], names[4], names[2], names[3]]);
      await expect(mobileLinks.nth(1)).toHaveAttribute("href", "/servicios/qa-footer-4");
      expect(await visitor.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
      if (evidence) await mobileFooter.screenshot({
        path: resolve(evidence, "footer_movil_390.png"),
        // Leave the sticky header's layout intact, but out of the footer-only crop.
        style: ".site-header { visibility: hidden !important; }",
      });
    } finally { await noJs.close(); }
  } finally {
    try {
      if (inserted) {
        const batch = db.batch();
        refs.forEach(ref => batch.delete(ref));
        await batch.commit();
      }
    } finally { await db.terminate(); }
  }
});

test("Servicios: borrador, publicaciones y retirada, con el brief independiente", async ({ page, browser, baseURL }) => {
  const projectId = "demo-tucs-projects", host = "127.0.0.1:8177", auth = "127.0.0.1:9177";
  expect(process.env.FIRESTORE_EMULATOR_HOST).toBe(host);
  expect(process.env.FIREBASE_AUTH_EMULATOR_HOST).toBe(auth);
  expect(process.env.GCLOUD_PROJECT).toBe(projectId);
  const email = "servicios-qa@example.invalid", password = `demo-${randomUUID()}`;
  const created = await fetch(`http://${auth}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
  });
  expect(created.ok).toBe(true);
  const { localId } = await created.json();
  const db = new Firestore({ projectId, host, ssl: false });
  try { await db.doc(`users/${localId}`).create({ role: "admin", active: true }); }
  finally { await db.terminate(); }
  const publicContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const visitor = await publicContext.newPage();
  await page.setViewportSize({ width: 1440, height: 1050 });
  const url = (path: string) => `${baseURL}${path}`;
  const evidence = process.env.TUCS_SERVICES_EVIDENCE;
  const name = "QA C1 — Servicio editorial";
  const revised = "QA C1 — Servicio republicado";
  const summary = "Contenido de integración para el emulador, no es una oferta comercial.";
  const slug = "qa-c1-servicio-editorial";
  const detail = `/servicios/${slug}`;
  const refresh = async (path: string) => (await visitor.goto(url(path))) ?? await visitor.reload();
  const homepageCard = () => visitor.locator(`#servicios [data-service-id="${slug}"]`);
  const catalogCard = () => visitor.locator(`main [data-service-id="${slug}"]`);
  const footerServices = () => visitor.getByRole("contentinfo").getByRole("navigation", { name: "Servicios", exact: true });
  const send = async (button: string) => {
    const result = page.waitForResponse(r => r.url() === url("/api/admin/catalog/servicios") && r.request().method() === "POST");
    await page.getByRole("button", { name: button, exact: true }).click();
    expect((await result).status()).toBe(204);
  };
  try {
    expect((await refresh("/#servicios"))?.status()).toBe(200);
    await expect(visitor.getByText("Por ahora no hay servicios destacados.")).toBeVisible();
    await expect(visitor.locator("#servicios[data-stack]")).toHaveCount(0);
    await page.goto("/admin/login");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Ingresar al panel" }).click();
    await expect(page.getByRole("heading", { name: "Dashboard", level: 1 })).toBeVisible();
    await page.getByRole("link", { name: "Servicios", exact: true }).click();
    await page.getByRole("link", { name: "Nuevo servicio" }).click();
    const serviceName = page.getByRole("textbox", { name: "Nombre del servicio", exact: true });
    await serviceName.fill(name);
    await expect(serviceName).toHaveCSS("outline-offset", "-2px");
    await page.getByRole("textbox", { name: /^Slug\b/ }).fill(slug);
    await page.getByLabel("Resumen").fill(summary);
    const rich = page.getByRole("textbox", { name: "Descripción ampliada" });
    await rich.fill("Alcance extendido de la ficha de prueba.");
    await rich.press("ControlOrMeta+a");
    await page.getByRole("group", { name: "Formato de Descripción ampliada" }).getByRole("button", { name: "Negrita" }).click();
    await expect(rich.locator("strong")).toHaveText("Alcance extendido de la ficha de prueba.");
    await page.getByRole("button", { name: "Agregar beneficio" }).click();
    await page.getByLabel("Beneficios 1", { exact: true }).fill("Beneficio uno");
    await page.getByRole("button", { name: "Agregar beneficio" }).click();
    await page.getByLabel("Beneficios 2", { exact: true }).fill("Beneficio dos");
    await page.getByLabel("Para quién es").fill("Equipos que necesitan ordenar un catálogo.");
    await page.getByRole("textbox", { name: "Alcance del servicio", exact: true }).fill("Procesos editoriales del catálogo.");
    await page.getByRole("button", { name: "Agregar exclusión" }).click();
    await page.getByLabel("Qué queda fuera 1", { exact: true }).fill("Operación del inventario.");
    await choose(page, "Área del brief", "Ecommerce");
    await page.getByRole("button", { name: "Agregar pregunta" }).click();
    await page.getByLabel("Pregunta 1").fill("¿Incluye inventario?");
    await page.getByRole("textbox", { name: "Respuesta 1", exact: true }).fill("No, se puede cotizar por separado.");
    await choose(page, "Icono", "Comercio");
    await choose(page, "Modalidad de precio", "Desde");
    await page.getByLabel("Importe en unidades menores").fill("125000");
    await page.getByLabel("Moneda (ISO)").fill("ARS");
    await expect(page.getByRole("region", { name: "Vista previa interna" })).toContainText(/Desde ARS\s+1\.250,00/);
    await send("Guardar borrador");
    await expect(page).toHaveURL(`/admin/servicios/editar/${slug}`);
    await expect(rich.locator("strong")).toHaveText("Alcance extendido de la ficha de prueba.");
    if (evidence) {
      await mkdir(evidence, { recursive: true });
      await page.getByRole("heading", { name: "Detalle del servicio" }).evaluate(el => el.scrollIntoView({ block: "start" }));
      await rich.focus();
      await page.screenshot({ path: resolve(evidence, "servicio_editor_enriquecido.png"), caret: "initial" });
    }
    expect((await refresh(detail))?.status()).toBe(404);
    await refresh("/servicios");
    await expect(catalogCard()).toHaveCount(0);
    await expect(footerServices().locator(`a[href="${detail}"]`)).toHaveCount(0);
    await send("Publicar");
    await expect(page.getByRole("status").filter({ hasText: "Versión pública:" })).toContainText(name);
    await refresh("/#servicios");
    await expect(homepageCard().getByRole("heading")).toHaveText(name);
    await expect(visitor.locator("#servicios[data-stack]")).toHaveCount(0);
    await expect(homepageCard().getByRole("link", { name: `Ver servicio: ${name}` })).toHaveAttribute("href", detail);
    await expect(footerServices().getByRole("link", { name, exact: true })).toHaveAttribute("href", detail);
    await refresh("/servicios");
    await expect(catalogCard().getByRole("heading")).toHaveText(name);
    await catalogCard().getByRole("link").click();
    await expect(visitor).toHaveURL(detail);
    await expect(visitor.getByRole("heading", { name })).toBeVisible();
    await expect(visitor.getByText("Desde ARS 1.250,00")).toBeVisible();
    await expect(visitor.getByText("Beneficio dos")).toBeVisible();
    await expect(visitor.locator(".service-detail strong")).toHaveText("Alcance extendido de la ficha de prueba.");
    await expect(visitor.getByText("Equipos que necesitan ordenar un catálogo.")).toBeVisible();
    await expect(visitor.getByText("Operación del inventario.")).toBeVisible();
    await visitor.locator("summary").filter({ hasText: "¿Incluye inventario?" }).focus();
    await visitor.keyboard.press("Enter");
    await expect(visitor.getByText("No, se puede cotizar por separado.")).toBeVisible();
    await expect(visitor.getByRole("link", { name: "Consultar por este servicio" })).toHaveAttribute("href", "/#brief");
    if (evidence) {
      await mkdir(evidence, { recursive: true });
      await visitor.screenshot({ path: resolve(evidence, "servicios_ficha_publicada.png"), fullPage: true });
    }
    await serviceName.fill(revised);
    const heroTitle = "Un título distinto para la ficha publicada";
    await page.getByLabel("Título principal").fill(heroTitle);
    await page.getByLabel("Texto del botón de contacto").fill("Hablemos del catálogo");
    await page.getByLabel("Destino del botón de contacto").fill("/contacto");
    await page.getByLabel("Título de beneficios").fill("Lo que resuelve");
    await page.getByRole("button", { name: "Agregar destacado" }).click();
    await page.getByLabel("Título del destacado 1").fill("Gestión simple");
    await page.getByLabel("Descripción del destacado 1").fill("Actualizá el catálogo desde el panel.");
    await setToggle(page, "Mostrar presentación editorial", true);
    await page.getByLabel("Título de presentación", { exact: true }).fill("Una presentación desde el CMS");
    await page.getByRole("textbox", { name: "Texto de presentación" }).fill("Texto editorial de prueba.");
    await setToggle(page, "Mostrar tarjetas de beneficios", true);
    await page.getByLabel("Título de tarjetas", { exact: true }).fill("Beneficios visuales de prueba");
    await choose(page, "Icono de tarjeta 1", "Búsqueda");
    await page.getByLabel("Título de tarjeta 1").fill("Búsqueda por categoría");
    await page.getByLabel("Descripción de tarjeta 1").fill("Organizá y encontrá productos.");
    await setToggle(page, "Mostrar llamado a la acción de cierre", true);
    await page.getByLabel("Título del cierre").fill("Hablemos de tu proyecto");
    await page.getByLabel("Descripción del cierre").fill("Enviá una consulta de prueba.");
    await page.getByLabel("Texto del botón de cierre").fill("Consultar al estudio");
    await page.getByLabel("Destino del botón de cierre").fill("/contacto");
    await page.getByRole("button", { name: "Bajar Detalle", exact: true }).click();
    await page.getByRole("button", { name: "Bajar Detalle", exact: true }).click();
    await setToggle(page, "Preguntas frecuentes", false);
    await setToggle(page, "Servicios relacionados", false);
    await page.getByLabel("Título SEO").fill("SEO de la ficha editorial");
    await page.getByLabel("Descripción SEO").fill("Descripción SEO independiente del resumen.");
    await setToggle(page, "Mostrar también en la home", false);
    await send("Guardar borrador");
    await expect(page.getByRole("status").filter({ hasText: "Versión pública:" })).toContainText("Cambios sin publicar");
    const previewPath = `/admin/servicios/vista-previa/${slug}`;
    await expect(page.getByRole("link", { name: "Abrir vista previa del borrador guardado" })).toHaveAttribute("href", previewPath);
    await visitor.goto(url(previewPath));
    await expect(visitor).toHaveURL(/\/admin\/login$/);
    const preview = await page.context().newPage();
    try {
      await preview.goto(url(previewPath));
      await expect(preview.locator(".service-landing h1")).toHaveText(heroTitle);
      await expect(preview.locator("[data-service-section]")).toHaveCount(2);
      await expect(preview.locator("[data-service-section]").first()).toHaveAttribute("data-service-section", "plans");
      await expect(preview.getByRole("heading", { name: "Una presentación desde el CMS" })).toBeVisible();
      await expect(preview.getByRole("heading", { name: "Búsqueda por categoría" })).toBeVisible();
      await expect(preview.locator(".service-highlights")).toContainText("Gestión simple");
    } finally { await preview.close(); }
    if (evidence) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: resolve(evidence, "servicios_borrador_privado.png") });
    }
    await refresh("/#servicios");
    await expect(homepageCard().getByRole("heading")).toHaveText(name);
    await expect(footerServices().locator(`a[href="${detail}"]`)).toHaveText(name);
    await refresh(detail);
    await expect(visitor.locator("h1")).toHaveText(name);
    await expect(visitor.locator(".service-highlights")).toHaveCount(0);
    await send("Republicar");
    await expect(page.getByRole("status").filter({ hasText: "Versión pública:" })).toContainText(revised);
    await refresh("/#servicios");
    await expect(homepageCard()).toHaveCount(0);
    await refresh("/servicios");
    await expect(catalogCard().getByRole("heading")).toHaveText(revised);
    await expect(footerServices().locator(`a[href="${detail}"]`)).toHaveText(revised);
    await refresh(detail);
    await expect(visitor.locator("h1")).toHaveText(heroTitle);
    await expect(visitor.getByRole("link", { name: "Hablemos del catálogo" })).toHaveAttribute("href", "/contacto");
    await expect(visitor.getByRole("heading", { name: "Lo que resuelve" })).toBeVisible();
    await expect(visitor.getByRole("heading", { name: "Una presentación desde el CMS" })).toBeVisible();
    await expect(visitor.getByRole("heading", { name: "Búsqueda por categoría" })).toBeVisible();
    await expect(visitor.getByRole("link", { name: "Consultar al estudio" })).toHaveAttribute("href", "/contacto");
    await expect(visitor.getByText("¿Incluye inventario?")).toHaveCount(0);
    await expect(visitor).toHaveTitle(/SEO de la ficha editorial/);
    await expect(visitor.locator("meta[name=description]")).toHaveAttribute("content", "Descripción SEO independiente del resumen.");
    await page.getByRole("button", { name: "Archivar", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "¿Archivar servicio?" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await page.getByRole("button", { name: "Archivar", exact: true }).click();
    await send("Confirmar archivo");
    await expect(page.getByRole("status").filter({ hasText: "Estado:" })).toContainText("Archivado");
    expect((await refresh(detail))?.status()).toBe(404);
    await refresh("/servicios");
    await expect(catalogCard()).toHaveCount(0);
    await expect(footerServices().locator(`a[href="${detail}"]`)).toHaveCount(0);
    await page.getByRole("link", { name: "Volver al catálogo" }).click();
    await page.getByRole("link", { name: "Archivados", exact: true }).click();
    await expect(page).toHaveURL("/admin/servicios?estado=archived");
    await expect(page.getByRole("link", { name: `Editar ${revised}` })).toBeVisible();

    await page.getByRole("link", { name: "Editar página del catálogo" }).click();
    await expect(page.getByRole("heading", { name: "Editar catálogo de servicios" })).toBeVisible();
    await page.getByLabel("Título del catálogo").fill("Catálogo editorial QA");
    await page.getByLabel("Introducción del catálogo").fill("Introducción del índice editada desde el panel.");
    const sendIndex = async (button: string) => {
      const response = page.waitForResponse(res => res.url() === url("/api/admin/servicios/catalogo") && res.request().method() === "POST");
      await page.getByRole("button", { name: button, exact: true }).click();
      const result = await response;
      expect(result.status(), result.status() === 204 ? "" : await result.text()).toBe(204);
    };
    expect((await visitor.request.post(url("/api/admin/servicios/catalogo"), {
      headers: { Origin: new URL(baseURL!).origin }, data: {},
    })).status()).toBe(401);
    await sendIndex("Guardar borrador");
    await refresh("/servicios");
    await expect(visitor.locator("h1")).toHaveText("Qué podemos hacer por tu negocio");
    await sendIndex("Publicar");
    await refresh("/servicios");
    await expect(visitor.locator("h1")).toHaveText("Catálogo editorial QA");
    await expect(visitor.getByText("Introducción del índice editada desde el panel.")).toBeVisible();

    const phone = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true,
      hasTouch: true, storageState: await page.context().storageState() });
    try {
      const mobile = await phone.newPage();
      await mobile.goto(`/admin/servicios/editar/${slug}`);
      await expect(mobile.getByRole("textbox", { name: "Descripción ampliada" }).locator("strong")).toBeVisible();
      expect(await mobile.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
      expect((await new AxeBuilder({ page: mobile }).include(".cms-editor-workbench")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
    } finally { await phone.close(); }

    await refresh("/#brief");
    await expect(visitor.getByRole("radio", { name: "Ecommerce" })).not.toBeChecked();
    await expect(visitor.getByRole("form", { name: "Brief de proyecto" })).toBeVisible();
  } finally { await publicContext.close(); }
});
