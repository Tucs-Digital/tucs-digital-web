import { expect, test } from "@playwright/test";

test("la preferencia persiste antes de hidratar y Sistema sigue al navegador", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const html = page.locator("html");
  const picker = page.getByRole("combobox", { name: "Tema de apariencia" });
  await expect(html).toHaveAttribute("data-theme", "dark");
  await picker.selectOption("light");
  await expect(html).toHaveAttribute("data-theme", "light");
  // La preferencia debe pintarse aun cuando los bundles de hidratación no lleguen.
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(250, 248, 255)");
  await page.unroute("**/_next/static/**/*.js");
  await page.reload();
  await expect(picker).toHaveValue("light");
  await picker.selectOption("system");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(html).toHaveAttribute("data-theme", "light");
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
  await nav.getByRole("link", { name: "Servicios" }).click();
  await expect(page).toHaveURL(/\/servicios$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Qué podemos hacer por tu negocio");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("Servicios conserva el enlace al catálogo y permite explorar fichas con teclado", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Principal" });
  const toggle = nav.getByLabel("Desplegar lista de servicios");
  const list = nav.getByRole("list", { name: "Servicios publicados" });
  await expect(nav.getByRole("link", { name: "Servicios", exact: true })).toHaveAttribute("href", "/servicios");
  await expect(list).toBeHidden();
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(list.getByRole("link", { name: "Desarrollo web" })).toHaveAttribute("href", "/servicios/web");
  await page.keyboard.press("Tab");
  await expect(list.getByRole("link", { name: "Desarrollo web" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.getByRole("heading", { level: 1 }).click();
  await expect(list).toBeHidden();
});

test("el catálogo y el desplegable nativo se pueden recorrer sin JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto("/");
    const fallback = page.getByRole("navigation", { name: "Navegación móvil" });
    await fallback.getByLabel("Desplegar lista de servicios").click();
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
        await page.getByRole("combobox", { name: "Tema de apariencia" }).selectOption(theme);
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        await expect.poll(() => page.locator("header img").evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
        await expect.poll(() => page.locator(".hero-stage img").evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
        await page.screenshot({ path: testInfo.outputPath(`${width}-${theme}.png`), fullPage: true });
      }
    }
  }
});
