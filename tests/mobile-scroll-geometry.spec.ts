import { expect, test, type Page } from "@playwright/test";

const phone = { width: 390, height: 844 };
const pin = (page: Page) => page.locator('[data-scene-rail="process"][data-native-stage]');
const chapter = (page: Page) => page.locator("[data-process-front] h3 b");
const meter = (page: Page) => page.locator(".process-meter span");
const frames = (page: Page) => page.evaluate(() => new Promise<void>(resolve =>
  requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
const reading = (page: Page) => pin(page).evaluate(spacer => {
  const header = document.querySelector("header")!.offsetHeight;
  const section = spacer.firstElementChild as HTMLElement;
  const { height, top } = spacer.getBoundingClientRect();
  const distance = Math.round(height - section.getBoundingClientRect().height);
  return {
    y: scrollY, start: scrollY + top - header, distance,
    progress: (header - top) / distance,
    pinnedAt: section.getBoundingClientRect().top - header,
  };
});
async function toChapter(page: Page) {
  await page.goto("/");
  await expect(page.locator("[data-motion-state=ready]")).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
  await frames(page);
  const { start, distance } = await reading(page);
  await page.evaluate(y => scrollTo({ top: Math.round(y), behavior: "instant" }), start + distance * .43);
  await expect(chapter(page)).toHaveText("Diseño");
  await expect(meter(page)).toHaveText("02 / 04");
}

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`Scroll táctil: altura visual y resize real conservan el capítulo (${reducedMotion})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: phone, hasTouch: true, isMobile: true, reducedMotion });
    try {
      const page = await context.newPage();
      const errors: Error[] = [];
      page.on("pageerror", error => errors.push(error));
      await toChapter(page);
      const initial = await reading(page);
      // A visual-only resize must not change the rails' travel. Simulate browsers
      // reporting transient innerHeight with stable 100svh/layout dimensions.
      const restoreInnerHeight = await page.evaluateHandle(() => {
        const original = Object.getOwnPropertyDescriptor(window, "innerHeight")!;
        const h = innerHeight;
        Object.defineProperty(window, "innerHeight", { configurable: true, get: () => h - 88 });
        window.dispatchEvent(new Event("resize"));
        visualViewport?.dispatchEvent(new Event("resize"));
        return () => { Object.defineProperty(window, "innerHeight", original); };
      });
      const batches = await page.evaluateHandle(() => {
        const travel: string[] = [];
        const rail = document.querySelector<HTMLElement>('[data-scene-rail="process"]')!;
        const probe = new MutationObserver(records => {
          if (records.length) travel.push(rail.style.getPropertyValue("--scene-travel"));
        });
        probe.observe(rail, { attributes: true, attributeFilter: ["style"] });
        return travel;
      });
      // Longer than the resize quiet window and ScrollTrigger's own idle window.
      await page.waitForTimeout(450);
      expect(await reading(page)).toEqual(initial);
      expect(await batches.jsonValue()).toEqual([]);
      await restoreInnerHeight.evaluate(restore => restore());

      for (const height of [828, 804, 780, 756]) {
        await page.setViewportSize({ width: phone.width, height });
      }
      await expect.poll(async () => (await reading(page)).distance).toBe(1452);
      await expect(chapter(page)).toHaveText("Diseño");
      await expect(meter(page)).toHaveText("02 / 04");
      await expect(page.locator(".process-pips i").nth(1)).toHaveClass("current");
      const after = await reading(page);
      expect(Math.abs(after.progress - initial.progress)).toBeLessThan(.006);
      expect(Math.abs(after.pinnedAt)).toBeLessThan(1);
      expect(await batches.jsonValue()).toHaveLength(1);
      await expect(page.locator("html.lenis")).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test("Scroll táctil: girar en Proceso y volver conserva el capítulo", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: phone, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage();
    await toChapter(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(pin(page)).toHaveCount(0);
    await expect(chapter(page)).toHaveText("Diseño");
    await expect(chapter(page)).toBeInViewport();
    await expect(meter(page)).toHaveText("02 / 04");
    await page.setViewportSize(phone);
    await expect(pin(page)).toHaveCount(1);
    await expect(chapter(page)).toHaveText("Diseño");
    await expect(meter(page)).toHaveText("02 / 04");
    expect(Math.abs((await reading(page)).progress - .43)).toBeLessThan(.02);
  } finally {
    await context.close();
  }
});
