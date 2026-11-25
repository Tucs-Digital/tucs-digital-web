import { expect, test } from "@playwright/test";
import { Firestore } from "firebase-admin/firestore";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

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
    await page.getByLabel("Nombre del servicio").fill(name);
    await page.getByLabel("Slug", { exact: false }).fill(slug);
    await page.getByLabel("Resumen").fill(summary);
    await page.getByLabel("Descripción ampliada").fill("Alcance extendido de la ficha de prueba.");
    await page.getByLabel("Beneficios").fill("Beneficio uno\nBeneficio dos");
    await page.getByLabel("Para quién es").fill("Equipos que necesitan ordenar un catálogo.");
    await page.getByLabel("Alcance del servicio").fill("Procesos editoriales del catálogo.");
    await page.getByLabel("Qué queda fuera").fill("Operación del inventario.");
    await page.getByLabel("Área del brief").selectOption("ecommerce");
    await page.getByRole("button", { name: "Agregar pregunta" }).click();
    await page.getByLabel("Pregunta 1").fill("¿Incluye inventario?");
    await page.getByLabel("Respuesta 1").fill("No, se puede cotizar por separado.");
    await page.getByLabel("Icono").selectOption("cart");
    await page.getByLabel("Modalidad de precio").selectOption("from");
    await page.getByLabel("Importe en unidades menores").fill("125000");
    await page.getByLabel("Moneda (ISO)").fill("ARS");
    await expect(page.getByRole("region", { name: "Vista previa interna" })).toContainText(/Desde ARS\s+1\.250,00/);
    await send("Guardar borrador");
    await expect(page).toHaveURL(`/admin/servicios/editar/${slug}`);
    expect((await refresh(detail))?.status()).toBe(404);
    await refresh("/servicios");
    await expect(catalogCard()).toHaveCount(0);
    await send("Publicar");
    await expect(page.getByRole("status").filter({ hasText: "Versión pública:" })).toContainText(name);
    await refresh("/#servicios");
    await expect(homepageCard().getByRole("heading")).toHaveText(name);
    await expect(visitor.locator("#servicios[data-stack]")).toHaveCount(0);
    await expect(homepageCard().getByRole("link", { name: `Ver servicio: ${name}` })).toHaveAttribute("href", detail);
    await refresh("/servicios");
    await expect(catalogCard().getByRole("heading")).toHaveText(name);
    await catalogCard().getByRole("link").click();
    await expect(visitor).toHaveURL(detail);
    await expect(visitor.getByRole("heading", { name })).toBeVisible();
    await expect(visitor.getByText("Desde ARS 1.250,00")).toBeVisible();
    await expect(visitor.getByText("Beneficio dos")).toBeVisible();
    await expect(visitor.getByText("Equipos que necesitan ordenar un catálogo.")).toBeVisible();
    await expect(visitor.getByText("Operación del inventario.")).toBeVisible();
    await visitor.getByText("¿Incluye inventario?").focus();
    await visitor.keyboard.press("Enter");
    await expect(visitor.getByText("No, se puede cotizar por separado.")).toBeVisible();
    await expect(visitor.getByRole("link", { name: "Consultar por este servicio" })).toHaveAttribute("href", "/#brief");
    if (evidence) {
      await mkdir(evidence, { recursive: true });
      await visitor.screenshot({ path: resolve(evidence, "servicios_ficha_publicada.png"), fullPage: true });
    }
    await page.getByLabel("Nombre del servicio").fill(revised);
    await page.getByLabel("Mostrar también en la home").uncheck();
    await send("Guardar borrador");
    await expect(page.getByRole("status").filter({ hasText: "Versión pública:" })).toContainText("Cambios sin publicar");
    if (evidence) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: resolve(evidence, "servicios_borrador_privado.png") });
    }
    await refresh("/#servicios");
    await expect(homepageCard().getByRole("heading")).toHaveText(name);
    await send("Republicar");
    await expect(page.getByRole("status").filter({ hasText: "Versión pública:" })).toContainText(revised);
    await refresh("/#servicios");
    await expect(homepageCard()).toHaveCount(0);
    await refresh("/servicios");
    await expect(catalogCard().getByRole("heading")).toHaveText(revised);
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
    await page.getByRole("link", { name: "Volver al catálogo" }).click();
    await page.getByRole("link", { name: "Archivados", exact: true }).click();
    await expect(page).toHaveURL("/admin/servicios?estado=archived");
    await expect(page.getByRole("link", { name: `Editar ${revised}` })).toBeVisible();

    await refresh("/#brief");
    await expect(visitor.getByRole("radio", { name: "Ecommerce" })).not.toBeChecked();
    await expect(visitor.getByRole("form", { name: "Brief de proyecto" })).toBeVisible();
  } finally { await publicContext.close(); }
});
