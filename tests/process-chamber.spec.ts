import { expect, test, type Page } from "@playwright/test";
import { readSceneRange, sceneRange } from "./helpers/scene-range";

const phone = { width: 390, height: 844 };
const chapters = ["Estrategia", "Diseño", "Desarrollo", "Lanzamiento"];
const phases = [.16, .38, .60, .82];
const scene = (page: Page) => page.locator("#proceso");
const spacer = (page: Page) => sceneRange(page, "process");
const front = (page: Page) => scene(page).locator("[data-process-front]");
const settle = (page: Page) => page.evaluate(() => new Promise<void>(resolve =>
  requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
async function jump(page: Page, top: number) {
  await page.evaluate(top => scrollTo({ top: Math.round(top), behavior: "instant" }), top);
  await settle(page);
}
const measure = (page: Page) => readSceneRange(page, "process");
const motion = (page: Page) => scene(page).evaluate(el => {
  const camera = new DOMMatrixReadOnly(getComputedStyle(el.querySelector(".process-camera")!).transform);
  const gates = [...el.querySelectorAll(".process-gate")].map(gate => new DOMMatrixReadOnly(getComputedStyle(gate).transform).m43);
  const dot = el.querySelector(".process-traveller")!;
  const remaining = parseFloat(getComputedStyle(el.querySelector(".process-draw")!).strokeDashoffset);
  return { camera: [camera.m13, camera.m43], gates, dot: Number(dot.getAttribute("cx")), remaining };
});

test("Proceso móvil conserva los cuatro capítulos, la cámara, la ruta y la reversa de escritorio", async ({ browser, baseURL }) => {
  const samples: Awaited<ReturnType<typeof motion>>[][] = [];
  for (const [viewport, touch, reducedMotion] of [
    [phone, true, "reduce"], [phone, true, "no-preference"], [{ width: 1440, height: 900 }, false, "no-preference"],
  ] as const) {
    const context = await browser.newContext({ baseURL, viewport, hasTouch: touch, isMobile: touch, reducedMotion });
    try {
      const page = await context.newPage();
      await page.goto("/");
      const { start, length } = await measure(page);
      expect(length).toBe(touch ? 1620 : 2088);
      await expect(scene(page)).toHaveAttribute("data-process", "chapters");
      const views = [];
      for (const index of [0, 1, 2, 3, 2, 1, 0]) {
        await jump(page, start + length * phases[index]);
        await expect(front(page).locator("b")).toHaveText(chapters[index]);
        await expect(front(page).locator("p")).toBeInViewport({ ratio: .99 });
        await expect(scene(page).locator(".process-meter span")).toHaveText(`0${index + 1} / 04`);
        await expect(scene(page).locator(".process-pips i").nth(index)).toHaveClass("current");
        expect(await front(page).evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m43)).toBeGreaterThan(110);
        views.push(await motion(page));
      }
      expect(views.slice(4)).toEqual(views.slice(0, 3).reverse());
      expect(views[0].remaining - views[3].remaining).toBeGreaterThan(100);
      expect(views[2].gates[0] - views[1].gates[0]).toBeGreaterThan(300);
      expect(views[2].camera[1] - views[0].camera[1]).toBeGreaterThan(300);
      if (touch) await expect(page.locator("html.lenis")).toHaveCount(0);
      samples.push(views);
    } finally { await context.close(); }
  }
  expect(samples[0]).toEqual(samples[1]);
  for (const [index, item] of samples[0].entries()) {
    expect(item.camera).toEqual(samples[2][index].camera);
    expect(item.gates).toEqual(samples[2][index].gates);
    expect(Math.abs(item.dot - samples[2][index].dot)).toBeLessThan(1);
  }
});

test("Proceso: gestos nativos, los tres ramales de salida y Atrás al mismo capítulo", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: phone, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage();
    await page.goto("/#proceso");
    const { start, length } = await measure(page);
    await expect(scene(page).getByRole("heading", { level: 2 })).toBeInViewport();
    const cdp = await context.newCDPSession(page);
    const swipeTo = async (fraction: number, pause: number) => {
      const delta = Math.round(start + length * fraction - await page.evaluate(() => scrollY));
      const y = delta > 0 ? 808 : 42, distance = -delta - Math.sign(delta) * 15, x = 220;
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      for (let i = 1; i <= 14; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y + distance * i / 14 }] });
        if (pause) await page.waitForTimeout(pause);
      }
      await page.waitForTimeout(125);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await settle(page);
    };
    await swipeTo(.16, 14);
    await expect(front(page).locator("b")).toHaveText("Estrategia");
    await swipeTo(.46, 0);
    await expect(front(page).locator("b")).toHaveText("Diseño");
    await swipeTo(.60, 15);
    await expect(front(page).locator("b")).toHaveText("Desarrollo");
    const position = await page.evaluate(() => scrollY);
    const saved = await motion(page);
    const tap = async (locator: ReturnType<Page["getByRole"]>) => {
      await expect(locator).toBeInViewport();
      const { x, y, width, height } = (await locator.boundingBox())!;
      await page.touchscreen.tap(x + width / 2, y + height / 2);
    };
    await tap(page.getByRole("button", { name: "Abrir menú" }));
    await tap(page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Servicios" }));
    await expect(page).toHaveURL("/servicios");
    await page.goBack();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(position, 0);
    await expect.poll(() => motion(page)).toEqual(saved);
    await swipeTo(.82, 15);
    await expect(front(page).locator("b")).toHaveText("Lanzamiento");
    await swipeTo(1.08, 0);
    await expect(scene(page).locator(".process-forks path").last()).toHaveCSS("stroke-dashoffset", "0px");
    await expect(scene(page).locator(".process-outlook i:visible")).toHaveCount(3);
    await expect(page.locator("#enfoque")).toBeInViewport();
    await swipeTo(.82, 14);
    await expect(scene(page).locator(".process-forks path").last()).toHaveCSS("stroke-dashoffset", "1px");
    await swipeTo(.47, 0);
    await expect(front(page).locator("b")).toHaveText("Diseño");
  } finally { await context.close(); }
});

test("Proceso mantiene la cámara en paisaje sin fijar y sus cuatro pasos sin JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: phone, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await measure(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(spacer(page)).toHaveCount(0);
    await expect(scene(page)).toHaveAttribute("data-process", "chapters");
    const { start, length } = await scene(page).evaluate(el => {
      const stage = el.querySelector(".process-sequence")!.getBoundingClientRect();
      const steps = [...el.querySelectorAll<HTMLElement>(".process-track li")];
      const height = Math.max(...steps.map(step => step.offsetHeight));
      const header = document.querySelector("header")!.offsetHeight;
      const length = Math.max(72, innerHeight - header - height * 1.42 - 22);
      return { start: stage.top + scrollY + steps[0].offsetTop + height * .5 - (innerHeight + header + length) * .5, length };
    });
    for (const index of [0, 1, 2, 3, 0]) {
      await jump(page, start + length * phases[index]);
      await expect(front(page).locator("b")).toHaveText(chapters[index]);
      await expect(front(page).locator("p")).toBeInViewport({ ratio: .99 });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(844);
    await page.setViewportSize(phone);
    await measure(page);
  } finally { await context.close(); }

  const native = await browser.newContext({ baseURL, viewport: phone, javaScriptEnabled: false });
  try {
    const page = await native.newPage();
    await page.goto("/#proceso");
    await expect(scene(page).getByRole("heading", { level: 2 })).toBeInViewport();
    const list = scene(page).getByRole("list");
    await expect(list.getByRole("listitem")).toHaveCount(4);
    await expect(list.locator("h3 b")).toHaveText(chapters);
    await expect(scene(page).locator(".process-meter")).toBeHidden();
  } finally { await native.close(); }
});
