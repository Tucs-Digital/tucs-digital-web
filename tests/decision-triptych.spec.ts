import { expect, test, type Page } from "@playwright/test";
import { readSceneRange, sceneRange } from "./helpers/scene-range";

const phone = { width: 390, height: 844 };
const titles = ["Claridad de alcance", "Diseño accesible", "Continuidad técnica"];
const scene = (page: Page) => page.locator("#enfoque");
const spacer = (page: Page) => sceneRange(page, "decision");
const settle = (page: Page) => page.evaluate(() => new Promise<void>(done =>
  requestAnimationFrame(() => requestAnimationFrame(() => done()))));
async function jump(page: Page, top: number) {
  await page.evaluate(top => scrollTo({ top: Math.round(top), behavior: "instant" }), top);
  await settle(page);
}
const range = (page: Page, name = "decision") => readSceneRange(page, name);
const pose = (page: Page) => scene(page).locator(".decision-plane").evaluateAll(els => els.map(el => {
  const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
  return [Math.round(m.m13 / Math.hypot(m.m11, m.m12, m.m13) * 1000), Math.round(m.m43)];
}));

async function visibleReadingPose(page: Page, index: number) {
  const plane = scene(page).locator(".decision-plane").nth(index);
  await expect(plane.locator(".decision-copy")).toBeInViewport({ ratio: .99 });
  expect(await plane.evaluate(el => {
    const box = el.querySelector(".decision-copy")!.getBoundingClientRect();
    return [.15, .5, .85].every(x => [.15, .5, .85].every(y =>
      el.contains(document.elementFromPoint(box.left + x * box.width, box.top + y * box.height))));
  })).toBe(true);
}

test("Diferenciadores comparte abanico, luz y reversa con escritorio y entre preferencias", async ({ browser, baseURL }) => {
  const samples: number[][][][] = [];
  for (const [viewport, touch, reducedMotion] of [
    [phone, true, "reduce"], [phone, true, "no-preference"], [{ width: 1440, height: 900 }, false, "no-preference"],
  ] as const) {
    const context = await browser.newContext({ baseURL, viewport, hasTouch: touch, isMobile: touch, reducedMotion });
    try {
      const page = await context.newPage();
      await page.goto("/");
      const { start, length } = await range(page);
      expect(length).toBe(touch ? 785 : 999);
      await expect(scene(page)).toHaveAttribute("data-decision", "triptych");
      const at = (fraction: number) => jump(page, start + length * fraction);
      await at(.01);
      const folded = await pose(page);
      expect(folded.every(([, depth]) => depth < -100)).toBe(true);
      await at(.58);
      const fan = await pose(page);
      expect(fan.map(([, depth]) => depth)).toEqual([13, 51, 12]);
      expect(fan[0][0] * fan[2][0]).toBeLessThan(0);
      await expect(scene(page).getByRole("heading", { level: 3 })).toHaveText(titles);
      if (touch) {
        await expect(scene(page)).toHaveAttribute("data-decision-fan", "");
        await visibleReadingPose(page, 1);
        const centers = await scene(page).locator(".decision-plane").evaluateAll(els =>
          els.map(el => { const r = el.getBoundingClientRect(); return r.left + r.width / 2; }));
        expect(centers[1] - centers[0]).toBeGreaterThan(25);
        expect(centers[2] - centers[1]).toBeGreaterThan(25);
        await at(.41);
        await visibleReadingPose(page, 0);
        await at(.77);
        await visibleReadingPose(page, 2);
        await at(.58);
      } else {
        for (const copy of await scene(page).locator(".decision-copy").all()) {
          await expect(copy).toBeInViewport({ ratio: .99 });
        }
      }
      await expect(scene(page).locator(".decision-light")).toHaveCSS("opacity", "0.72");
      await at(.997);
      expect((await pose(page)).every(([, depth]) => depth < -65)).toBe(true);
      await expect(scene(page).locator(".decision-light")).toHaveCSS("opacity", "0.24");
      await expect.poll(() => scene(page).locator(".decision-outro i").last().evaluate(el =>
        new DOMMatrixReadOnly(getComputedStyle(el).transform).m11)).toBeGreaterThan(.95);
      await at(.58);
      expect(await pose(page)).toEqual(fan);
      await at(.01);
      expect(await pose(page)).toEqual(folded);
      if (touch) await expect(page.locator("html.lenis")).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      samples.push([folded, fan]);
    } finally { await context.close(); }
  }
  expect(samples[0]).toEqual(samples[1]);
  expect(samples[0][1]).toEqual(samples[2][1]);
});

test("Diferenciadores: ramales unidos a Proceso, scroll táctil y FAQ nativo", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: phone, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage();
    await page.goto("/");
    const { start, length } = await range(page);
    const process = await range(page, "process");
    const outgoing = process.start + process.length;
    expect(start).toBeGreaterThan(outgoing);
    const seam = outgoing + (start - outgoing) * .52;
    await jump(page, seam);
    const threads = scene(page).locator(".decision-threads path");
    await expect(threads.first()).toHaveCSS("visibility", "visible");
    const joins = await threads.evaluateAll(lines => lines.map((line, index) => {
      const path = line as SVGPathElement;
      const fork = document.querySelectorAll<SVGPathElement>(".process-forks path")[index];
      const start = path.getPointAtLength(0).matrixTransform(path.getScreenCTM()!);
      const stop = fork.getPointAtLength(fork.getTotalLength()).matrixTransform(fork.getScreenCTM()!);
      return [Math.hypot(start.x - stop.x, start.y - stop.y), parseFloat(getComputedStyle(path).strokeDashoffset)];
    }));
    for (const [gap, dash] of joins) {
      expect(gap).toBeLessThan(2);
      expect(dash).toBeGreaterThan(.42);
      expect(dash).toBeLessThan(.55);
    }
    const cdp = await context.newCDPSession(page);
    const to = async (top: number, delay: number) => {
      const delta = Math.round(top - await page.evaluate(() => scrollY));
      const x = 220, y = delta > 0 ? 807 : 39, distance = -delta - Math.sign(delta) * 15;
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      for (let i = 1; i <= 16; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y + distance * i / 16 }] });
        if (delay) await page.waitForTimeout(delay);
      }
      await page.waitForTimeout(125);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await settle(page);
    };
    await to(start + length * .28, 14);
    await to(start + length * .57, 0);
    await expect.poll(() => pose(page).then(p => p.map(([, depth]) => depth))).toEqual([13, 51, 12]);
    await expect(threads.first()).toHaveCSS("opacity", "0");
    await to(start + length + 120, 15);
    await expect(page.locator("#preguntas h2")).toBeInViewport();
    await to(start + length * .58, 0);
    await expect.poll(() => pose(page).then(p => p.map(([, depth]) => depth))).toEqual([13, 51, 12]);
    await to(start - 135, 13);
    await expect(threads.first()).toHaveCSS("opacity", "1");
    await expect.poll(() => pose(page).then(p => p.every(([, depth]) => depth < -100))).toBe(true);
    const summary = page.locator("#preguntas summary").first();
    await summary.scrollIntoViewIfNeeded();
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(summary.locator("..")).toHaveAttribute("open", "");
  } finally { await context.close(); }
});

test("Diferenciadores conserva los tres planos al girar y el contenido sin JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: phone, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage();
    await page.goto("/#enfoque");
    await range(page);
    await expect(scene(page)).toBeInViewport();
    await page.setViewportSize({ width: 320, height: 700 });
    await expect(spacer(page)).toHaveCSS("--scene-travel", "651px");
    const small = await range(page);
    await jump(page, small.start + small.length * .58);
    await visibleReadingPose(page, 1);
    await jump(page, small.start + small.length * .41);
    await visibleReadingPose(page, 0);
    await jump(page, small.start + small.length * .77);
    await visibleReadingPose(page, 2);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(spacer(page)).toHaveCount(0);
    await expect(scene(page)).toHaveAttribute("data-decision", "triptych");
    const { top, distance } = await scene(page).locator(".decision-planes").evaluate(el => {
      const rect = el.getBoundingClientRect(), head = document.querySelector("header")!.offsetHeight;
      return { top: rect.top + scrollY - innerHeight * .95, distance: rect.height + innerHeight * .95 - head };
    });
    await jump(page, top + distance * .48);
    expect((await pose(page)).map(([, depth]) => depth)).toEqual([13, 51, 12]);
    for (const copy of await scene(page).locator(".decision-copy").all()) await expect(copy).toBeInViewport({ ratio: .99 });
    await page.setViewportSize(phone);
    await expect(spacer(page)).toHaveCSS("--scene-travel", "785px");
    await range(page);
    await page.setViewportSize({ width: 390, height: 360 });
    await expect(spacer(page)).toHaveCount(0);
    await expect(scene(page)).toHaveAttribute("data-decision", "triptych");
  } finally { await context.close(); }
  const native = await browser.newContext({ baseURL, viewport: phone, javaScriptEnabled: false });
  try {
    const page = await native.newPage();
    await page.goto("/#enfoque");
    await expect(scene(page).getByRole("heading", { level: 2 })).toBeInViewport();
    await expect(scene(page).getByRole("heading", { level: 3 })).toHaveText(titles);
    await expect(scene(page).locator(".decision-threads")).toBeHidden();
  } finally { await native.close(); }
});
