import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { chooseTheme } from "./header-controls";

test("las dos filas del footer comparten márgenes con el navbar y Contacto", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/");
    for (const width of [320, 640, 768, 1265, 1600, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      const layout = await page.evaluate(() => {
        const bounds = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
        const edges = (selector: string) => {
          const { left, right } = bounds(selector);
          return [left, right];
        };
        return {
          header: edges(".header-inner"),
          contact: edges(".section-contact .home-row"),
          top: edges(".footer-inner"),
          bottom: edges(".footer-bottom"),
          legalRight: bounds(".footer-legal").right,
          returnLeft: bounds(".footer-return").left,
          scrollWidth: document.documentElement.scrollWidth,
        };
      });
      expect(layout.top, `${width}px: columnas`).toEqual(layout.contact);
      expect(layout.bottom, `${width}px: separador legal`).toEqual(layout.contact);
      expect(layout.header, `${width}px: navbar`).toEqual(layout.contact);
      expect(layout.legalRight, `${width}px: botón fuera del texto`).toBeLessThanOrEqual(layout.returnLeft);
      expect(layout.scrollWidth).toBe(width);
    }
  } finally { await context.close(); }
});

test("el footer usa los glifos oficiales y conserva los enlaces sin JavaScript", async ({ browser, baseURL, request }) => {
  for (const file of ["whatsapp-black.svg", "whatsapp-white.svg", "instagram-black.svg", "instagram-white.svg"]) {
    const asset = await request.get(`/assets/brands/${file}`);
    expect(asset.ok()).toBe(true);
    expect(asset.headers()["content-type"]).toContain("image/svg+xml");
  }
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/contacto");
    const footer = page.getByRole("contentinfo");
    const channels = footer.getByRole("navigation", { name: "Canales de contacto" });
    await expect(channels.getByRole("link").first()).toHaveAccessibleName(/Instagram/);
    await expect(channels.getByRole("link")).toHaveCount(2);
    await expect(channels.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\//);
    await expect(channels.getByRole("link", { name: /Instagram/ })).toHaveAttribute("href", /^https:\/\/www\.instagram\.com\//);
    await expect(channels.locator('[data-brand="whatsapp"]')).toHaveCSS("background-image", /whatsapp-white\.svg/);
    await expect(channels.locator('[data-brand="instagram"]')).toHaveCSS("background-image", /instagram-white\.svg/);
    await expect(footer.getByRole("navigation", { name: "Navegación" }).getByRole("link"))
      .toHaveText(["Inicio", "Servicios", "Proyectos", "Nosotros", "Contacto"]);
    for (const title of ["Política de privacidad", "Términos y condiciones"]) {
      await expect(footer.getByText(title, { exact: true })).toBeVisible();
      await expect(footer.getByRole("link", { name: title })).toHaveCount(0);
    }
    await page.getByRole("link", { name: "Volver arriba" }).click();
    await expect(page).toHaveURL(/\/contacto#arriba$/);
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  } finally { await context.close(); }
});

for (const compact of [false, true]) {
  test(`trazo reversible y vuelta animada desde el footer en ${compact ? "móvil" : "escritorio"}`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL, viewport: compact ? { width: 390, height: 844 } : { width: 1265, height: 900 },
      isMobile: compact, hasTouch: compact, reducedMotion: compact ? "reduce" : "no-preference",
    });
    try {
      const page = await context.newPage();
      await page.goto("/");
      await expect(page.locator("[data-motion-state=ready]")).toHaveCount(1);
      const footer = page.locator(".site-footer[data-footer-motion]");
      const trace = footer.locator(".footer-signal i").last();
      const move = (part: number) => page.evaluate(part => {
        const bottom = document.documentElement.scrollHeight - innerHeight;
        scrollTo({ top: part === 1 ? bottom : bottom - part, behavior: "instant" });
      }, part);
      await move(1);
      await expect(trace).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
      await move(600);
      await expect(trace).not.toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
      await move(1);
      await expect(trace).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
      const link = footer.getByRole("link", { name: "Volver arriba" });
      await expect(link).toBeInViewport();
      const theme = compact ? "dark" : "light";
      await chooseTheme(page, theme);
      await expect(footer.locator('[data-brand="instagram"]')).toHaveCSS("background-image", compact ? /instagram-white/ : /instagram-black/);
      await expect(footer.locator('[data-brand="whatsapp"]')).toHaveCSS("background-image", compact ? /whatsapp-white/ : /whatsapp-black/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(compact ? 390 : 1265);
      expect((await new AxeBuilder({ page }).include(".site-footer")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
      if (!compact) {
        await link.focus();
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.press("Tab");
        await expect(link).toBeFocused();
        await expect(link.locator(".footer-return-ring")).toHaveCSS("stroke-dashoffset", "0px");
      }
      const artifactDir = process.env.TUCS_FOOTER_EVIDENCE;
      if (artifactDir) {
        await mkdir(artifactDir, { recursive: true });
        await page.screenshot({ path: resolve(artifactDir, `footer_${compact ? "movil" : "escritorio"}.png`) });
      }
      const start = await page.evaluate(() => scrollY);
      if (compact) {
        const box = (await link.boundingBox())!;
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      } else await page.keyboard.press("Enter");
      await expect.poll(() => page.evaluate(start => scrollY > 0 && scrollY < start - 150, start), { intervals: [15, 20, 40, 75] }).toBe(true);
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
      await expect(page.getByRole("main")).toBeFocused();
      await expect(page).toHaveURL(/\/#arriba$/);
      await expect(page.locator(".site-header")).toBeInViewport();
    } finally { await context.close(); }
  });
}
