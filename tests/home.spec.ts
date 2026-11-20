import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("el plan precarga el brief sin perder el objetivo ni enviar datos", async ({ page }) => {
  await page.goto("/");
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET" || request.url().includes("catálogo")) requests.push(request.url());
  });
  const goal = page.getByLabel("Objetivo del proyecto");
  await goal.fill("Necesito un catálogo accesible.");
  await page.getByRole("link", { name: "Preparar brief de Tienda digital" }).click();
  await expect(page).toHaveURL(/#brief$/);
  await expect(page.getByLabel("¿Qué necesitás?")).toHaveValue("ecommerce");
  await expect(goal).toHaveValue("Necesito un catálogo accesible.");
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar brief" }).click();
  const file = await downloaded;
  expect(file.suggestedFilename()).toBe("tucs-brief.txt");
  const text = await readFile((await file.path())!, "utf8");
  expect(text).toContain("Ecommerce");
  expect(text).toContain("Necesito un catálogo accesible.");
  await expect(page.getByRole("status").filter({ hasText: "No se envió" })).toBeVisible();
  expect(requests).toEqual([]);
});

test("lectura completa sin JavaScript, FAQ por teclado y estados editoriales", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: "reduce", baseURL });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("main").getByRole("region")).toHaveCount(10);
  await expect(page.getByText(/^sin casos publicados$/i)).toBeVisible();
  await expect(page.getByText("A cotizar", { exact: true })).toHaveCount(3);
  const item = page.locator("summary").first();
  await item.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("details[open] p")).toContainText("fecha objetivo");
  await expect(page.getByRole("button", { name: "Descargar brief" })).toBeDisabled();
  await context.close();
});

for (const [theme, width] of [["light", 390], ["dark", 1440]] as const) {
  test(`accesibilidad WCAG A/AA en la home: ${theme} a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.getByRole("combobox", { name: "Tema de apariencia" }).selectOption(theme);
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await page.locator("summary").first().click();
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(violations.map(({ id, nodes }) => ({ id, selectors: nodes.map(n => n.target) }))).toEqual([]);
  });
}
