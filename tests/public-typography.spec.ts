import { expect, test, type Page } from "@playwright/test";

function footerType(page: Page) {
  return page.getByRole("contentinfo").evaluate(footer => {
    const selectors = [".footer-inner h2", ".footer-links a", ".footer-discipline", ".footer-bottom small", ".footer-legal span"];
    return selectors.map(selector => {
      const { fontSize, lineHeight, fontWeight } = getComputedStyle(footer.querySelector(selector)!);
      return { fontSize, lineHeight, fontWeight };
    });
  });
}

test("los H1 interiores comparten escala y el footer mantiene su tipografía entre rutas", async ({ page }) => {
  const profiles = [
    { width: 320, interior: 36, hero: 39.2, footerLink: "14px" },
    { width: 390, interior: 36, hero: 47.775, footerLink: "14px" },
    { width: 768, interior: 49.632, hero: 44.8, footerLink: "13px" },
    { width: 1440, interior: 74.16, hero: 81.36, footerLink: "13px" },
  ];
  for (const profile of profiles) {
    await page.setViewportSize({ width: profile.width, height: 900 });
    await page.goto("/");
    const hero = page.getByRole("heading", { level: 1 });
    const homeSize = await hero.evaluate(el => parseFloat(getComputedStyle(el).fontSize));
    expect(homeSize, `Hero a ${profile.width}px`).toBeCloseTo(profile.hero, 2);
    const homeFooter = await footerType(page);
    expect(homeFooter.map(item => item.fontSize)).toEqual(["14px", profile.footerLink, "13px", "12px", "12px"]);

    for (const route of ["/servicios", "/servicios/sistemas", "/nosotros", "/proyectos", "/contacto"]) {
      await page.goto(route);
      const title = page.getByRole("main").getByRole("heading", { level: 1 });
      await expect(title).toBeVisible();
      const metrics = await title.evaluate(async el => {
        await document.fonts.ready;
        const css = getComputedStyle(el);
        const range = document.createRange();
        range.selectNodeContents(el);
        const box = el.getBoundingClientRect();
        const text = range.getBoundingClientRect();
        return {
          size: parseFloat(css.fontSize), lineHeight: parseFloat(css.lineHeight), weight: css.fontWeight,
          textFits: text.left >= box.left - 1 && text.right <= box.right + 1,
        };
      });
      expect(metrics.size, `${route} a ${profile.width}px`).toBeCloseTo(profile.interior, 2);
      expect(metrics.lineHeight / metrics.size).toBeCloseTo(1.02, 2);
      expect(metrics.weight).toBe("750");
      expect(metrics.textFits, `${route}: título sin recorte`).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(profile.width);
      expect(await footerType(page)).toEqual(homeFooter);
    }
  }
});
