import { expect, test, type Locator, type Page } from "@playwright/test";

const phone = { width: 390, height: 844 };
const section = (page: Page) => page.locator("#servicios");
const stack = (page: Page) => page.locator(".pin-spacer-tucs-services > #servicios[data-stack]");
const sync = (page: Page) => page.evaluate(() => new Promise<void>(resolve =>
  requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
async function scroll(page: Page, top: number) {
  await page.evaluate(top => scrollTo({ top, behavior: "instant" }), Math.round(top));
  await sync(page);
}
async function range(page: Page) {
  await expect(stack(page)).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
  await sync(page);
  return stack(page).evaluate(el => ({
    start: Math.round(el.parentElement!.getBoundingClientRect().top + scrollY - document.querySelector("header")!.offsetHeight),
    length: el.parentElement!.offsetHeight - (el as HTMLElement).offsetHeight,
  }));
}
const cardState = (card: Locator) => card.evaluate(el => {
  const { transform, opacity } = getComputedStyle(el);
  const m = new DOMMatrixReadOnly(transform);
  return { depth: Math.round(m.m43), opacity };
});

test("Servicios comparte la secuencia, la profundidad y el CTA de escritorio en ambas preferencias móviles", async ({ browser, baseURL }) => {
  const samples = [];
  for (const [viewport, touch, reducedMotion] of [
    [phone, true, "reduce"], [phone, true, "no-preference"], [{ width: 1440, height: 900 }, false, "no-preference"],
  ] as const) {
    const context = await browser.newContext({ baseURL, viewport, hasTouch: touch, isMobile: touch, reducedMotion });
    try {
      const page = await context.newPage();
      await page.goto("/");
      const { start, length } = await range(page);
      const cards = section(page).locator(".feature-card");
      const count = await cards.count();
      expect(count).toBe(5);
      expect(length).toBe(touch ? 979 : 1260);
      const pose = [];
      for (const i of [0, 1, 2, 3, 4, 2, 0]) {
        // Use each settled pose, not a frame directly on the handoff boundary.
        const progress = Math.min(1, (i + .08) / (count - 1));
        await scroll(page, start + progress * length);
        const card = cards.nth(i);
        const title = await card.locator("h3").innerText();
        const href = `/servicios/${await card.getAttribute("data-service-id")}`;
        const action = section(page).getByRole("link", { name: `Ver servicio: ${title}` });
        await expect(action).toHaveAttribute("href", href);
        await expect(action).toBeInViewport({ ratio: 1 });
        await expect(section(page).locator(".stack-titles .current")).toContainText(title);
        await expect(section(page).locator(".stack-marks i").nth(i)).toHaveClass("current");
        await expect(section(page).locator(".stack-marks .current")).toHaveCount(1);
        await expect(card.locator(".service-card-cta")).toBeHidden();
        await expect(card.locator("h3")).toBeInViewport({ ratio: 1 });
        expect(await cardState(card)).toEqual({ depth: 0, opacity: "1" });
        if (i) expect((await cardState(cards.nth(i - 1))).depth).toBeLessThan(-10);
        pose.push({ title, href, depth: await cardState(cards.nth(0)) });
      }
      expect(pose[2]).toEqual(pose[5]);
      expect(pose[0]).toEqual(pose[6]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      if (touch) await expect(page.locator("html.lenis")).toHaveCount(0);
      samples.push(pose);
    } finally { await context.close(); }
  }
  expect(samples[0]).toEqual(samples[1]);
  expect(samples[0]).toEqual(samples[2]);
});

test("Servicios: gesto táctil nativo, salida a Planes y regreso a la misma tarjeta desde su ficha", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: phone, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage();
    await page.goto("/#servicios");
    const { start, length } = await range(page);
    await expect(section(page).locator("h2")).toBeInViewport();
    await expect(section(page).locator(".stack-titles .current")).toContainText("Desarrollo web");
    const cdp = await context.newCDPSession(page);
    const gesture = async (y: number, distance: number, delay: number) => {
      const x = 220;
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      for (let i = 1; i <= 16; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y + distance * i / 16 }] });
        if (delay) await page.waitForTimeout(delay);
      }
      await page.waitForTimeout(125);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    const y = () => page.evaluate(() => scrollY);
    await gesture(800, -Math.round(length * .45) - 15, 14);
    await expect(section(page).locator(".stack-titles .current")).toContainText("Sistemas a medida");
    const active = section(page).getByRole("link", { name: "Ver servicio: Sistemas a medida" });
    const before = await y();
    const rect = (await active.boundingBox())!;
    await page.touchscreen.tap(rect.x + rect.width / 2, rect.y + rect.height / 2);
    await expect(page).toHaveURL("/servicios/sistemas");
    await page.goBack();
    await expect.poll(y).toBeCloseTo(before, 0);
    await expect(section(page).locator(".stack-titles .current")).toContainText("Sistemas a medida");
    await gesture(120, Math.round(length * .26) + 15, 0);
    await expect(section(page).locator(".stack-titles .current")).toContainText("Ecommerce");
    await gesture(790, -680, 0);
    await gesture(760, -520, 10);
    await expect.poll(y).toBeGreaterThan(start + length);
    await expect(page.locator("#planes h2")).toBeInViewport();
  } finally { await context.close(); }
});

test("Servicios mantiene sus enlaces nativos cuando no cabe la pila o no hay JavaScript", async ({ browser, baseURL }) => {
  for (const javaScriptEnabled of [false, true]) {
    const context = await browser.newContext({ baseURL, viewport: phone, hasTouch: true, isMobile: true, javaScriptEnabled });
    try {
      const page = await context.newPage();
      await page.goto("/#servicios");
      if (javaScriptEnabled) {
        await range(page);
        await page.setViewportSize({ width: 844, height: 390 });
        await expect(section(page)).toHaveAttribute("data-service-deck", "");
      }
      await expect(page.locator(".pin-spacer-tucs-services")).toHaveCount(0);
      await expect(section(page).locator("li").getByRole("link")).toHaveCount(5);
      await expect(section(page).locator(".feature-card .service-card-cta").first()).toHaveAttribute("href", "/servicios/web");
      if (javaScriptEnabled) {
        await page.setViewportSize(phone);
        await range(page);
        await page.setViewportSize({ width: 390, height: 530 });
        await expect(section(page)).toHaveAttribute("data-service-deck", "");
        await page.setViewportSize(phone);
        await range(page);
        const action = section(page).locator("[data-service-action]");
        await action.focus();
        await page.keyboard.press("Tab");
        await expect(section(page).getByRole("link", { name: "Ver catálogo" })).toBeFocused();
      }
    } finally { await context.close(); }
  }
});
