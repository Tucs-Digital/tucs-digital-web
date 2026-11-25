import { expect, test } from "@playwright/test";
import { readSceneRange } from "./helpers/scene-range";

test.use({ viewport: { width: 430, height: 850 }, hasTouch: true });

test("05–07: desplazamiento nativo reversible, sin transform en el escenario", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/#tecnologias");
  await expect(page.locator("[data-motion-state=ready][data-cinema=compact]")).toHaveCount(1);
  await expect(page.locator("html.lenis")).toHaveCount(0);
  await expect(page.locator(".pin-spacer-tucs-technology, .pin-spacer-tucs-process, .pin-spacer-tucs-decision")).toHaveCount(0);
  await expect(page.locator(".scene-rail[data-native-stage]")).toHaveCount(3);

  for (const [id, slug] of [["technology", "tecnologias"], ["process", "proceso"], ["decision", "enfoque"]] as const) {
    const range = await readSceneRange(page, id);
    const section = page.locator(`#${slug}`);
    await expect(section).toHaveCSS("position", "sticky");
    await expect(section).toHaveCSS("transform", "none");
    const point = () => section.evaluate(el => ({
      y: scrollY, offset: el.getBoundingClientRect().top - document.querySelector("header")!.offsetHeight,
    }));
    const enter = await section.evaluate((el, y) => {
      window.scrollTo({ top: Math.round(y), behavior: "instant" });
      return el.getBoundingClientRect().top - document.querySelector("header")!.offsetHeight;
    }, range.start + range.length * .18);
    expect(Math.abs(enter)).toBeLessThan(1);
    await page.mouse.move(215, 500);
    const before = (await point()).y;
    for (const delta of [75, 115, -65, -125]) {
      const from = (await point()).y;
      await page.mouse.wheel(0, delta);
      await expect.poll(async () => (await point()).y, { message: `${id}: scroll ${delta}` }).toBe(from + delta);
      expect(Math.abs((await point()).offset)).toBeLessThan(1);
    }
    expect((await point()).y).toBe(before);
    await page.evaluate(y => scrollTo({ top: Math.round(y), behavior: "instant" }), range.start + range.length + 48);
    expect((await point()).offset).toBeLessThan(-40);
  }
  await expect(page.locator("#preguntas")).toBeInViewport();
  expect(errors).toEqual([]);
});

test("05–07: rebote y pausas del escenario se detectan durante gestos táctiles en ambas direcciones", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "Inyección de gestos nativos por CDP; la prueba de rueda cubre los otros motores.");
  const cdp = await context.newCDPSession(page);
  await page.goto("/");
  for (const [id, slug] of [["technology", "tecnologias"], ["process", "proceso"], ["decision", "enfoque"]] as const) {
    const { start, length } = await readSceneRange(page, id);
    for (const [position, sign] of [[start - 55, 1], [start + length * .5, 1], [start + length + 55, -1]]) {
      await page.evaluate(y => scrollTo({ top: Math.round(y), behavior: "instant" }), position);
      const probe = await page.locator(`#${slug}`).evaluateHandle(el => {
        const samples: { y: number; error: number }[] = [];
        const header = document.querySelector("header")!.offsetHeight;
        const rail = el.parentElement!;
        let frame: number;
        const read = () => {
          const stage = el.getBoundingClientRect(), bounds = rail.getBoundingClientRect();
          const expected = Math.min(Math.max(bounds.top, header), bounds.bottom - stage.height);
          samples.push({ y: scrollY, error: Math.abs(stage.top - expected) });
          frame = requestAnimationFrame(read);
        };
        read();
        return () => { cancelAnimationFrame(frame); return samples; };
      });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 210, y: 510 }] });
      for (let i = 1; i <= 16; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 210, y: 510 - sign * i * 9 }] });
      }
      // Let the finite movement settle before releasing, without synthetic scroll position changes.
      await page.waitForTimeout(130);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      const samples = await probe.evaluate(stop => stop());
      expect(sign * (samples.at(-1)!.y - samples[0].y)).toBeGreaterThan(90);
      expect(Math.max(...samples.map(s => s.error))).toBeLessThan(1);
      for (let i = 1; i < samples.length; i++) {
        expect(sign * (samples[i].y - samples[i - 1].y)).toBeGreaterThanOrEqual(0);
      }
    }
  }
});
