import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { chooseTheme, openServicesCatalog } from "./header-controls";

test("el switch conserva el tema antes de hidratar e ignora el antiguo valor Sistema", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const html = page.locator("html");
  const picker = page.getByRole("switch", { name: "Tema claro" });
  await expect(html).toHaveAttribute("data-theme", "dark");
  await picker.focus();
  await picker.press("Space");
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(picker).toHaveAttribute("aria-checked", "true");
  await expect(picker.locator(".theme-switch-thumb")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 24, 0)");
  // La preferencia debe pintarse aun cuando los bundles de hidratación no lleguen.
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(250, 248, 255)");
  await page.unroute("**/_next/static/**/*.js");
  await page.reload();
  await expect(picker).toHaveAttribute("aria-checked", "true");
  await page.evaluate(() => localStorage.setItem("tucs-theme", "system"));
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "dark");
  expect(await page.evaluate(() => localStorage.getItem("tucs-theme"))).toBeNull();
  await expect(picker).toHaveAttribute("aria-checked", "false");
});

test("se puede cambiar el tema en la página aunque el navegador no permita guardarlo", async ({ page }) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (this === localStorage && key === "tucs-theme") throw new DOMException("Storage disabled", "QuotaExceededError");
      original.call(this, key, value);
    };
  });
  await page.goto("/");
  await chooseTheme(page, "light");
  await chooseTheme(page, "dark");
});

test("menú móvil por teclado, cierre con Escape y navegación", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Saltar al contenido" })).toBeFocused();
  const trigger = page.getByRole("button", { name: /menú/ });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const nav = page.getByRole("navigation", { name: "Principal" });
  await expect(nav).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(nav.getByRole("link", { name: "Inicio" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(nav).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.click();
  await openServicesCatalog(page);
  await expect(page).toHaveURL(/\/servicios$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Qué podemos hacer por tu negocio");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("Servicios conserva el enlace al catálogo y permite explorar fichas con teclado", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Principal" });
  const toggle = nav.getByRole("button", { name: "Servicios", exact: true });
  const list = nav.getByRole("list", { name: "Servicios publicados" });
  await expect(list).toBeHidden();
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(list.getByRole("link", { name: "Desarrollo web" })).toHaveAttribute("href", "/servicios/web");
  await expect(nav.getByRole("link", { name: "Ver todos los servicios" })).toHaveAttribute("href", "/servicios");
  await page.keyboard.press("Tab");
  await expect(list.getByRole("link", { name: "Desarrollo web" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.click();
  if (process.env.TUCS_HEADER_EVIDENCE) {
    const artifactDir = process.env.TUCS_HEADER_EVIDENCE;
    await toggle.click();
    await chooseTheme(page, "light");
    await toggle.click();
    await expect(list).toBeVisible();
    await mkdir(artifactDir, { recursive: true });
    await page.screenshot({ path: resolve(artifactDir, "servicios_nav_claro.png") });
  }
  await page.getByRole("heading", { level: 1 }).click();
  await expect(list).toBeHidden();
});

test("el catálogo y el desplegable nativo se pueden recorrer sin JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto("/");
    const fallback = page.getByRole("navigation", { name: "Navegación principal sin JavaScript" });
    await fallback.getByText("Servicios", { exact: true }).click();
    await fallback.getByRole("link", { name: "Desarrollo web" }).click();
    await expect(page).toHaveURL("/servicios/web");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Desarrollo web");
  } finally { await context.close(); }
});

test("navegación de escritorio y destinos de los CTA", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const main = page.getByRole("main");
  await main.getByRole("link", { name: "Ver proyectos" }).click();
  await expect(page).toHaveURL(/\/proyectos$/);
  const nav = page.getByRole("navigation", { name: "Principal" });
  await expect(nav.getByRole("link", { name: "Proyectos" })).toHaveAttribute("aria-current", "page");
  await nav.getByRole("link", { name: "Nosotros" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("El estudio");
  await nav.getByRole("link", { name: "Inicio" }).click();
  await main.getByRole("link", { name: "Solicitar presupuesto" }).click();
  await expect(page).toHaveURL(/\/contacto$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Contacto");
  expect(errors).toEqual([]);
});

test("hero, logos y navegación caben en móvil, tablet y escritorio", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [320, 700], [360, 800], [375, 812], [390, 844], [430, 932], [768, 1024],
    [1024, 768], [1152, 720], [1280, 800], [1440, 900], [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    const layout = await page.evaluate(() => {
      const title = document.querySelector("h1")!.getBoundingClientRect();
      const header = document.querySelector("header")!.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      return {
        overflow: document.documentElement.scrollWidth - viewportWidth,
        titleVisible: title.left >= 0 && title.right <= viewportWidth && title.top >= header.bottom,
      };
    });
    expect(layout, `layout a ${width} × ${height}`).toEqual({ overflow: 0, titleVisible: true });
    if (width === 390 || width === 1440) {
      for (const theme of ["dark", "light"]) {
        await chooseTheme(page, theme as "dark" | "light");
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        await expect.poll(() => page.locator("header img").evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
        await expect.poll(() => page.locator(".hero-stage img").evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
        await page.screenshot({ path: testInfo.outputPath(`${width}-${theme}.png`), fullPage: true });
      }
    }
  }
});
