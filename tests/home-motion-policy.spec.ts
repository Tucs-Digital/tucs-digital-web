import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

test("el código de la home no selecciona movimiento por la preferencia del sistema", async () => {
  async function scan(dir: string): Promise<string[]> {
    return (await Promise.all((await readdir(dir, { withFileTypes: true })).map(async file => {
      const path = join(dir, file.name);
      if (file.isDirectory()) return scan(path);
      if (!/\.(?:[cm]?[jt]sx?|css|scss)$/.test(file.name)) return [];
      const code = await readFile(path, "utf8");
      return /prefers-reduced-motion|\bmotion-(?:safe|reduce)\b|\b(?:respectReducedMotion|reducedMotion)\s*:\s*(?!false\b)\S/i.test(code)
        ? [path] : [];
    }))).flat();
  }
  expect(await scan("src")).toEqual([]);
});

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`la home compacta anima Vacío TUCS, FAQ y Contacto/footer con ${reducedMotion}`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion,
    });
    try {
      const page = await context.newPage();
      await page.goto("/");
      await expect(page.locator("[data-motion-state=ready][data-cinema=compact]")).toHaveCount(1);
      const stairs = page.locator(".pin-spacer-tucs-stairs");
      await expect(stairs).toHaveCount(1);
      await expect(page.locator(".pin-spacer-tucs-faq, .pin-spacer-tucs-contact, html.lenis")).toHaveCount(0);
      const pose = (selector: string) => page.locator(selector).first().evaluate(el => {
        const { transform, clipPath } = getComputedStyle(el);
        return { transform, clipPath };
      });
      const at = async (selector: string, offset: number) => {
        await page.locator(selector).first().evaluate((el, amount) => {
          scrollTo({ top: el.getBoundingClientRect().top + scrollY + amount, behavior: "instant" });
        }, offset);
      };
      for (const [section, target, start, end] of [
        [".pin-spacer-tucs-stairs", ".studio-volume", -650, 490],
        [".faq-rule", ".faq-rule", -850, -410],
        ["#contacto", ".finale-world", -780, -110],
      ] as const) {
        await at(section, start);
        await expect.poll(() => pose(target)).not.toEqual({ transform: "none", clipPath: "none" });
        const from = await pose(target);
        await at(section, end);
        await expect.poll(() => pose(target)).not.toEqual(from);
        await at(section, start);
        await expect.poll(() => pose(target)).toEqual(from);
      }
      await at("#contacto", -85);
      const beforeFooter = await pose(".finale-release");
      await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      await expect.poll(() => pose(".finale-release")).not.toEqual(beforeFooter);
      await page.locator(".questions summary").first().click();
      await expect(page.locator(".questions details[open] > p").first()).toHaveCSS("animation-name", "faq-answer-in");
      await expect(page.locator(".project-option").first()).toHaveCSS("transition-duration", "0.18s, 0.18s, 0.18s");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    } finally {
      await context.close();
    }
  });
}
