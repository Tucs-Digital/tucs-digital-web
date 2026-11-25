import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("el plan precarga el brief sin perder el objetivo ni enviar datos", async ({ page }) => {
  await page.goto("/");
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET" || request.url().includes("catálogo")) requests.push(request.url());
  });
  const goal = page.getByLabel("Descripción del proyecto");
  await goal.fill("Necesito un catálogo accesible.");
  await page.getByRole("link", { name: "Preparar brief de Tienda digital" }).click();
  await expect(page).toHaveURL(/#brief$/);
  await expect(page.getByRole("radio", { name: "Ecommerce" })).toBeChecked();
  await expect(goal).toHaveValue("Necesito un catálogo accesible.");
  await expect(page.getByText("Plan de referencia: Tienda digital · Ecommerce")).toBeVisible();
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar resumen" }).click();
  const file = await downloaded;
  expect(file.suggestedFilename()).toBe("tucs-brief.txt");
  const text = await readFile((await file.path())!, "utf8");
  expect(text).toContain("Ecommerce");
  expect(text).toContain("Plan de referencia: Tienda digital");
  expect(text).toContain("Necesito un catálogo accesible.");
  await expect(page.getByRole("status").filter({ hasText: "no envía datos" })).toBeVisible();
  expect(requests).toEqual([]);
});

test("lectura completa sin JavaScript, FAQ por teclado y estados editoriales", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: "reduce", baseURL });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("main").getByRole("region")).toHaveCount(10);
  await expect(page.locator("#proyectos").getByText("No hay proyectos destacados por ahora.")).toBeVisible();
  await expect(page.getByText("A cotizar", { exact: true })).toHaveCount(3);
  const item = page.locator("#preguntas summary").first();
  await item.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#preguntas details[open] p")).toContainText("fecha objetivo");
  await expect(page.getByRole("button", { name: "Descargar resumen" })).toBeDisabled();
  await context.close();
});

test("Contacto a 320 px aloja el check de selección y conserva scroll táctil al rotar", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 700 }, isMobile: true, hasTouch: true });
  try {
    const page = await context.newPage();
    await page.goto("/#brief");
    await expect(page.locator("[data-motion-state=ready][data-cinema=compact]")).toHaveCount(1);
    const option = page.locator(".project-options label").filter({ hasText: "Sistemas a medida" });
    await option.tap();
    await expect(option.getByRole("radio")).toBeChecked();
    await expect(option.locator(".project-check")).toHaveCSS("opacity", "1");
    expect(await option.evaluate(el => {
      const rect = el.querySelector(".project-option")!.getBoundingClientRect();
      const check = el.querySelector(".project-check")!.getBoundingClientRect();
      return rect.left <= check.left && rect.right >= check.right;
    })).toBe(true);
    for (const [width, height] of [[320, 700], [700, 320], [320, 700]]) {
      await page.setViewportSize({ width, height });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await expect(page.locator(".pin-spacer-tucs-contact, html.lenis")).toHaveCount(0);
      await expect(option.getByRole("radio")).toBeChecked();
    }
  } finally {
    await context.close();
  }
});

test("Contacto: radios con teclado, validación nativa y estado de error HTTP", async ({ page }) => {
  await page.route("**/api/contact", route => route.fulfill({
    status: 503, json: { sent: false, message: "El envío todavía no está disponible." },
  }));
  await page.goto("/#brief");
  const form = page.getByRole("form", { name: "Brief de proyecto" });
  const button = form.getByRole("button", { name: "Enviar mi proyecto" });
  await button.click();
  await expect(form.getByLabel("Nombre")).toBeFocused();
  await form.getByLabel("Nombre").fill("Persona de prueba");
  await form.getByLabel("Correo electrónico").fill("correo-inválido");
  await button.click();
  await expect(form.getByLabel("Correo electrónico")).toBeFocused();
  await form.getByLabel("Correo electrónico").fill("prueba@example.com");
  const radio = form.getByRole("radio", { name: "Desarrollo web" });
  await radio.focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await expect(form.getByRole("radio", { name: "Ecommerce" })).toBeChecked();
  await form.getByLabel("Descripción del proyecto").fill("Necesito probar la validación del formulario.");
  await button.click();
  await expect(form.getByRole("status")).toHaveText("El envío todavía no está disponible.");
  await expect(button).toBeEnabled();
});

test("API de Contacto rechaza origen ajeno, datos inválidos y señuelo", async ({ request, baseURL }) => {
  const body = { nombre: "Prueba", correo: "prueba@example.com", servicio: "web", objetivo: "Descripción para una prueba de validación." };
  const foreign = await request.post("/api/contact", { headers: { origin: "https://example.com" }, data: body });
  expect(foreign.status()).toBe(403);
  for (const data of [{ ...body, correo: "inválido" }, { ...body, website: "spam" }, { ...body, servicio: "inexistente" }]) {
    const result = await request.post("/api/contact", { headers: { origin: new URL(baseURL!).origin }, data });
    expect(result.status()).toBe(400);
    expect(await result.json()).toMatchObject({ sent: false });
  }
});

for (const [theme, width] of [["light", 390], ["dark", 1440]] as const) {
  test(`accesibilidad WCAG A/AA en la home: ${theme} a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.getByRole("combobox", { name: "Tema de apariencia" }).selectOption(theme);
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await page.locator("#preguntas summary").first().click();
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(violations.map(({ id, nodes }) => ({ id, selectors: nodes.map(n => n.target) }))).toEqual([]);
  });
}
