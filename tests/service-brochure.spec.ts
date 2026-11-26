import { expect, test } from "@playwright/test";
import { chooseTheme } from "./header-controls";

test("la ficha abre la portada con GSAP y conserva navegación nativa al volver", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.addInitScript(() => {
    const seen = new MutationObserver(records => {
      if (records.some(record => record.target instanceof HTMLElement &&
        record.target.matches(".service-hero-cover") && record.target.style.clipPath.startsWith("inset"))) {
        document.documentElement.dataset.coverMotionObserved = "";
        seen.disconnect();
      }
    });
    seen.observe(document, { subtree: true, attributes: true, attributeFilter: ["style"] });
  });
  await page.goto("/servicios/sistemas");
  const cover = page.locator(".service-hero-cover");
  await expect(cover).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-cover-motion-observed", "");
  await expect(cover).toHaveCSS("clip-path", "none");
  await expect(page.locator(".service-hero-title")).toHaveCSS("opacity", "1");
  await chooseTheme(page, "light");
  await expect(page.locator(".service-landing-hero")).toHaveCSS("grid-template-columns", /^\d+(\.\d+)?px \d+(\.\d+)?px$/);
  await page.getByRole("link", { name: "Ver planes y precios" }).click();
  await expect(page).toHaveURL("/servicios/sistemas#planes-del-servicio");
  await expect(page.locator("#planes-del-servicio h2")).toBeInViewport();
  await page.getByRole("link", { name: "Volver a Servicios" }).click();
  await expect(page).toHaveURL("/servicios");
  await expect(page.locator(".service-hero-cover")).toHaveCount(0);
});

test("ficha a 320 px sin JavaScript: título, planes y consulta siguen disponibles", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 720 } });
  try {
    const page = await context.newPage();
    await page.goto("/servicios/sistemas");
    const article = page.locator(".service-landing");
    await expect(article.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(article.locator(".service-landing-hero")).toHaveCSS("grid-template-columns", /^\d+(\.\d+)?px$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await article.getByRole("link", { name: "Ver planes y precios" }).click();
    await expect(article.locator("#planes-del-servicio h2")).toBeInViewport();
    await expect(article.locator(".plan-consult a").first()).toHaveAttribute("href", /^\/\?plan=[\w-]+#brief$/);
  } finally { await context.close(); }
});
