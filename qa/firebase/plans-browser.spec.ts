import { expect, test } from "@playwright/test";
import { choose, setToggle } from "./form-ui";
import AxeBuilder from "@axe-core/playwright";
import { Firestore, Timestamp } from "firebase-admin/firestore";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

test("Planes: catálogo mixto, precios vinculados y consulta al brief sin cambiar el envío", async ({ page, browser, baseURL }) => {
  const projectId = "demo-tucs-projects", host = "127.0.0.1:8177", auth = "127.0.0.1:9177";
  expect(process.env.FIRESTORE_EMULATOR_HOST).toBe(host);
  expect(process.env.FIREBASE_AUTH_EMULATOR_HOST).toBe(auth);
  expect(process.env.GCLOUD_PROJECT).toBe(projectId);
  const email = "planes-qa@example.invalid", password = `demo-${randomUUID()}`;
  const created = await fetch(`http://${auth}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
  });
  expect(created.ok).toBe(true);
  const { localId } = await created.json();
  const service = "qa-c2-comercio", detail = `/servicios/${service}`;
  const first = "qa-plan-esencial", second = "qa-plan-avanzado", revised = "QA · Plan Esencial actualizado";
  const db = new Firestore({ projectId, host, ssl: false });
  const now = Timestamp.now();
  try {
    await db.doc(`users/${localId}`).create({ role: "admin", active: true });
    await db.doc(`services/${service}`).create({ name: "Comercio digital · QA", summary: "Ficha de prueba en el emulador.",
      briefArea: "ecommerce", featured: false, sortOrder: 20, priceMode: "fixed", amountMinor: 500000, currency: "ARS",
      status: "published", createdAt: now, updatedAt: now });
  } finally { await db.terminate(); }
  const context = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 } });
  const visitor = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 1050 });
  const fresh = async (path: string) => (await visitor.goto(path)) ?? await visitor.reload();
  const homeCards = () => visitor.locator("#planes [data-plan-id]");
  const detailCards = () => visitor.locator(".service-plans [data-plan-id]");
  const evidence = process.env.TUCS_PLANS_EVIDENCE;
  const edit = (slug: string) => page.goto(`/admin/planes/editar/${slug}`);
  async function clickAndWait(button: string, catalog = "planes") {
    const response = page.waitForResponse(r => r.url() === `${baseURL}/api/admin/catalog/${catalog}` && r.request().method() === "POST");
    await page.getByRole("button", { name: button, exact: true }).click();
    expect((await response).status()).toBe(204);
  }
  async function create(slug: string, title: string, mode: "from" | "fixed", amount: string, currency: string, featured: boolean, order: string) {
    await page.getByRole("link", { name: "Nuevo plan" }).click();
    await page.getByLabel("Nombre del plan").fill(title);
    await page.getByLabel("Slug").fill(slug);
    await choose(page, "Servicio vinculado", "Comercio digital · QA");
    await page.getByLabel("Alcance del plan").fill("Implementación de prueba. No es una oferta comercial.");
    await page.getByRole("button", { name: "Agregar incluido" }).click();
    await page.getByLabel("Qué incluye 1", { exact: true }).fill("Catálogo inicial");
    await page.getByRole("button", { name: "Agregar incluido" }).click();
    await page.getByLabel("Qué incluye 2", { exact: true }).fill("Validación del flujo de compra");
    await page.getByRole("button", { name: "Agregar exclusión" }).click();
    await page.getByLabel("Qué no incluye 1", { exact: true }).fill("Operación del inventario");
    await choose(page, "Modalidad de precio", mode === "from" ? "Desde" : "Precio fijo");
    await page.getByLabel("Importe", { exact: false }).fill(amount);
    await page.getByLabel("Moneda (ISO)").fill(currency);
    await choose(page, "Modalidad de precio", "A cotizar");
    await expect(page.getByLabel("Importe", { exact: false })).toHaveCount(0);
    await choose(page, "Modalidad de precio", mode === "from" ? "Desde" : "Precio fijo");
    await expect(page.getByLabel("Importe", { exact: false })).toHaveValue(amount);
    await expect(page.getByRole("region", { name: "Vista previa interna" })).toContainText(currency);
    await page.getByLabel("Orden de presentación").fill(order);
    await setToggle(page, "Mostrar también en la home", featured);
    await clickAndWait("Guardar borrador");
    await expect(page).toHaveURL(`/admin/planes/editar/${slug}`);
  }

  try {
    await fresh("/#planes");
    await expect(visitor.getByText("Por ahora no hay planes destacados.")).toBeVisible();
    await expect(visitor.locator("#planes[data-pricing-assembly]")).toHaveCount(0);
    await fresh(detail);
    await expect(visitor.locator(".service-direct-price")).toHaveText("ARS 5.000,00");
    await page.goto("/admin/login");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Ingresar al panel" }).click();
    await page.getByRole("link", { name: "Planes", exact: true }).click();
    await create(first, "QA · Plan Esencial", "from", "12500,50", "ARS", true, "20");
    await fresh(detail);
    await expect(detailCards()).toHaveCount(0);
    await clickAndWait("Publicar");
    await expect(page.getByText("Publicado", { exact: true })).toBeVisible();
    await fresh("/#planes");
    await expect(homeCards().locator("h3")).toHaveText(["QA · Plan Esencial"]);
    await expect(homeCards().locator(".quote")).toHaveText("Desde ARS 12.500,50");
    await expect(visitor.locator("#planes[data-pricing-assembly]")).toHaveCount(1);
    await expect(visitor.locator(".pin-spacer:has(> #planes)")).toHaveCount(0);
    const goal = visitor.getByLabel("Descripción del proyecto");
    await goal.fill("Necesito un catálogo y validar el recorrido de compra.");
    await visitor.getByRole("link", { name: "Preparar brief de QA · Plan Esencial" }).click();
    await expect(visitor).toHaveURL(/#brief$/);
    await expect(visitor.getByRole("radio", { name: "Ecommerce" })).toBeChecked();
    await expect(goal).toHaveValue("Necesito un catálogo y validar el recorrido de compra.");
    await expect(visitor.getByText("Plan de referencia: QA · Plan Esencial · Comercio digital · QA")).toBeVisible();
    await visitor.getByRole("button", { name: "Quitar plan" }).click();
    await expect(visitor.getByText("Plan de referencia:")).toHaveCount(0);
    await expect(goal).toHaveValue("Necesito un catálogo y validar el recorrido de compra.");
    await visitor.getByRole("link", { name: "Ver alcance de QA · Plan Esencial" }).click();
    await expect(visitor).toHaveURL(`${detail}#plan-${first}`);
    await expect(detailCards().locator(".service-plan-price")).toHaveText("Desde ARS 12.500,50");
    await expect(visitor.locator(".service-direct-price")).toHaveCount(0);
    await detailCards().getByRole("link", { name: "Consultar por este plan: QA · Plan Esencial" }).click();
    await expect(visitor).toHaveURL(`/?plan=${first}#brief`);
    await expect(visitor.getByRole("radio", { name: "Ecommerce" })).toBeChecked();
    await expect(visitor.getByText("Plan de referencia: QA · Plan Esencial · Comercio digital · QA")).toBeVisible();

    await page.getByRole("link", { name: "Volver al catálogo" }).click();
    await create(second, "QA · Plan Avanzado", "fixed", "200", "USD", false, "10");
    await clickAndWait("Publicar");
    await expect(page.getByText("Publicado", { exact: true })).toBeVisible();
    await fresh("/servicios");
    await expect(visitor.locator(`[data-service-id="${service}"]`)).toContainText("2 planes disponibles");
    await fresh(detail);
    await expect(detailCards().locator("h3")).toHaveText(["QA · Plan Avanzado", "QA · Plan Esencial"]);
    await expect(detailCards().locator(".service-plan-price")).toHaveText(["USD 200,00", "Desde ARS 12.500,50"]);
    await expect(detailCards().getByText("Operación del inventario")).toHaveCount(2);
    if (evidence) {
      await mkdir(evidence, { recursive: true });
      await page.screenshot({ path: resolve(evidence, "planes_editor_publicado.png"), fullPage: true });
      await visitor.screenshot({ path: resolve(evidence, "planes_por_servicio.png"), fullPage: true });
    }
    const phone = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true,
      hasTouch: true, storageState: await page.context().storageState() });
    try {
      const mobile = await phone.newPage();
      await mobile.goto(`/admin/planes/editar/${second}`);
      await expect(mobile.getByRole("heading", { name: "Editar plan" })).toBeVisible();
      expect(await mobile.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
      await mobile.getByRole("link", { name: "Ver vista previa" }).click();
      await expect(mobile).toHaveURL(/#cms-editor-preview$/);
      await expect(mobile.getByRole("region", { name: "Vista previa interna" })).toContainText("USD");
      await mobile.getByRole("link", { name: "Volver a los campos" }).click();
      await expect(mobile).toHaveURL(/#cms-editor-fields$/);
      expect((await new AxeBuilder({ page: mobile }).include(".cms-editor-workbench")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
      if (evidence) {
        await mobile.evaluate(() => window.scrollTo(0, 0));
        await mobile.screenshot({ path: resolve(evidence, "planes_editor_movil.png"), fullPage: true, caret: "initial" });
      }
    } finally { await phone.close(); }
    await fresh("/#planes");
    await expect(homeCards().locator("h3")).toHaveText(["QA · Plan Esencial"]);
    await edit(first);
    await page.getByLabel("Nombre del plan").fill(revised);
    await choose(page, "Modalidad de precio", "A cotizar");
    await clickAndWait("Guardar borrador");
    await expect(page.getByText("Cambios sin publicar")).toBeVisible();
    await fresh(detail);
    await expect(detailCards().last()).toContainText("Desde ARS 12.500,50");
    await clickAndWait("Republicar");
    await expect(page.getByRole("status").filter({ hasText: "Versión pública:" })).toContainText(revised);
    await fresh(detail);
    await expect(detailCards().last()).toContainText(revised);
    await expect(detailCards().last()).toContainText("A cotizar");

    await page.goto(`/admin/servicios/editar/${service}`);
    await page.getByRole("button", { name: "Archivar", exact: true }).click();
    await clickAndWait("Confirmar archivo", "servicios");
    await expect(page.getByText("Archivado", { exact: true })).toBeVisible();
    expect((await fresh(detail))?.status()).toBe(404);
    await fresh(`/?plan=${first}#brief`);
    await expect(homeCards()).toHaveCount(0);
    await expect(visitor.getByText("Plan de referencia:")).toHaveCount(0);
    await clickAndWait("Publicar", "servicios");
    await expect(page.getByText("Publicado", { exact: true })).toBeVisible();
    for (const slug of [first, second]) {
      await edit(slug);
      await page.getByRole("button", { name: "Archivar", exact: true }).click();
      await clickAndWait("Confirmar archivo");
      await expect(page.getByText("Archivado", { exact: true })).toBeVisible();
    }
    await fresh(detail);
    await expect(detailCards()).toHaveCount(0);
    await expect(visitor.locator(".service-direct-price")).toHaveText("ARS 5.000,00");
  } finally { await context.close(); }
});
