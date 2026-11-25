import { expect, test, type Page } from "@playwright/test";
import { readSceneRange, sceneRange } from "./helpers/scene-range";

const phone = { width: 390, height: 844 };
const tools = ["Next.js", "React", "TypeScript", "Tailwind CSS", "Playwright"];
const poses = [.12, .30, .48, .65, .82];
const orbit = (page: Page) => page.locator("#tecnologias[data-tech=orbit]");
const spacer = (page: Page) => sceneRange(page, "technology");
const front = (page: Page) => orbit(page).locator("[data-tech-front]");
const settle = (page: Page) => page.evaluate(() => new Promise<void>(resolve =>
  requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
async function travel(page: Page, top: number) {
  await page.evaluate(y => scrollTo({ top: Math.round(y), behavior: "instant" }), top);
  await settle(page);
}
const measure = (page: Page) => readSceneRange(page, "technology");

test("Tecnologías: la órbita móvil conserva los cinco planos, consola y reversa de escritorio", async ({ browser, baseURL }) => {
  const comparison: number[][][] = [];
  for (const [viewport, touch, reducedMotion] of [
    [phone, true, "reduce"], [phone, true, "no-preference"], [{ width: 1440, height: 900 }, false, "no-preference"],
  ] as const) {
    const context = await browser.newContext({ baseURL, viewport, hasTouch: touch, isMobile: touch, reducedMotion });
    try {
      const page = await context.newPage();
      await page.goto("/");
      const { start, length } = await measure(page);
      const samples: number[][] = [];
      for (const i of [0, 1, 2, 3, 4, 2, 0]) {
        await travel(page, start + length * poses[i]);
        await expect(front(page).locator("strong")).toHaveText(tools[i]);
        await expect(front(page).locator("small")).toBeInViewport({ ratio: .99 });
        await expect(orbit(page).locator(".tech-counter")).toHaveText(`0${i + 1} / 05`);
        await expect(orbit(page).locator(".tech-ticks .current")).toHaveCount(1);
        await expect(orbit(page).locator(".tech-ticks i").nth(i)).toHaveClass("current");
        const depth = await orbit(page).locator(".tech-node").evaluateAll(els => els.map(e =>
          Math.round(new DOMMatrixReadOnly(getComputedStyle(e).transform).m43)));
        expect(depth[i] - Math.min(...depth)).toBeGreaterThan(245);
        samples.push(depth);
      }
      expect(samples[2]).toEqual(samples[5]);
      expect(samples[0]).toEqual(samples[6]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      if (touch) {
        await expect(page.locator("html.lenis")).toHaveCount(0);
        const top = await orbit(page).evaluate(el => el.getBoundingClientRect().top);
        expect(top).toBeCloseTo(await page.locator("header").evaluate(el => el.getBoundingClientRect().bottom), 0);
      }
      comparison.push(samples);
    } finally { await context.close(); }
  }
  expect(comparison[0]).toEqual(comparison[1]);
  for (const [i, sample] of comparison[0].entries()) {
    sample.forEach((value, j) => expect(Math.abs(value - comparison[2][i][j])).toBeLessThanOrEqual(2));
  }
});

test("Tecnologías: gesto nativo, relevo SVG a Proceso y vuelta a la órbita", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: phone, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage();
    await page.goto("/#tecnologias");
    const { start, length } = await measure(page);
    const cdp = await context.newCDPSession(page);
    const swipe = async (y: number, distance: number, delay: number) => {
      const x = 295, steps = 16;
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      for (let i = 1; i <= steps; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y + distance * i / steps }] });
        if (delay) await page.waitForTimeout(delay);
      }
      await page.waitForTimeout(125);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    const to = async (fraction: number, delay: number) => {
      const delta = Math.round(start + length * fraction - await page.evaluate(() => scrollY));
      await swipe(delta > 0 ? 808 : 38, -delta - Math.sign(delta) * 15, delay);
      await settle(page);
    };
    await to(.30, 15);
    await expect(front(page).locator("strong")).toHaveText("React");
    await to(.78, 0);
    await expect(front(page).locator("strong")).toHaveText("Playwright");
    const signal = orbit(page).locator(".tech-handoff path");
    await expect(signal).toHaveCSS("visibility", "hidden");
    await to(.98, 9);
    await to(1.32, 8);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(start + length);
    await expect(signal).toHaveCSS("stroke-dashoffset", "0px");
    await expect(page.locator("#proceso h2")).toBeInViewport();
    const error = await signal.evaluate(node => {
      const path = node as SVGPathElement;
      const entry = document.querySelector("#proceso .process-entry-node")!.getBoundingClientRect();
      const end = path.getPointAtLength(path.getTotalLength()).matrixTransform(path.getScreenCTM()!);
      return Math.hypot(end.x - entry.left, end.y - entry.top);
    });
    expect(error).toBeLessThan(2);
    await to(.86, 12);
    await expect(front(page).locator("strong")).toHaveText("Playwright");
    await expect(signal).toHaveCSS("visibility", "hidden");
    await to(.48, 0);
    await expect(front(page).locator("strong")).toHaveText("TypeScript");
  } finally { await context.close(); }
});

test("Tecnologías conserva la órbita en paisaje sin fijar y la lista semántica sin JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: phone, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await measure(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(spacer(page)).toHaveCount(0);
    await expect(orbit(page)).toHaveCount(1);
    const bounds = await orbit(page).evaluate(el => {
      const bench = el.querySelector<HTMLElement>(".tech-bench")!;
      const cards = [...el.querySelectorAll<HTMLElement>(".tech-node")];
      const rect = bench.getBoundingClientRect(), header = document.querySelector("header")!.offsetHeight;
      const length = Math.max(52, innerHeight - header - Math.max(...cards.map(card => card.offsetHeight)) * 1.49 - 16);
      const start = rect.top + scrollY + rect.height / 2 - ((innerHeight + header) * .5 + bench.clientHeight * .027 + length / 2);
      return { start, length };
    });
    for (const i of [0, 2, 4, 0]) {
      await travel(page, bounds.start + bounds.length * poses[i]);
      await expect(front(page).locator("strong")).toHaveText(tools[i]);
      await expect(front(page).locator("small")).toBeInViewport();
    }
    await page.setViewportSize(phone);
    await measure(page);
    await page.setViewportSize({ width: 390, height: 560 });
    await expect(spacer(page)).toHaveCount(0);
    await page.setViewportSize(phone);
    await measure(page);
  } finally { await context.close(); }

  const native = await browser.newContext({ baseURL, viewport: phone, javaScriptEnabled: false });
  try {
    const page = await native.newPage();
    await page.goto("/#tecnologias");
    await expect(page.getByRole("heading", { name: "Las herramientas del sitio." })).toBeInViewport();
    const list = page.locator("#tecnologias").getByRole("list");
    await expect(list.getByRole("listitem")).toHaveCount(5);
    await expect(list.locator("strong")).toHaveText(tools);
    await expect(page.locator(".tech-console")).toBeHidden();
  } finally { await native.close(); }
});
