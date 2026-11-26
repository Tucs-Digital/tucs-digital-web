import { expect, test, type Locator, type Page } from "@playwright/test";

const phone = { width: 390, height: 844 };
const section = (page: Page) => page.locator("#servicios");
const stack = (page: Page) => page.locator(".pin-spacer-tucs-services > #servicios[data-stack]");
const windowed = (page: Page) => page.locator('[data-scene-rail="services"][data-services-windowed]');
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
    await expect(page).toHaveURL("/#servicios");
    await expect(page.locator("[data-motion-state=ready]")).toHaveCount(1);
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

test("Servicios conserva la pila, los destinos y la reversa a baja altura y en paisaje", async ({ browser, baseURL }) => {
  for (const viewport of [{ width: 390, height: 530 }, { width: 844, height: 390 }]) {
    const context = await browser.newContext({ baseURL, viewport, hasTouch: true, isMobile: true });
    try {
      const page = await context.newPage();
      await page.goto("/#servicios");
      const rail = windowed(page);
      await expect(rail).toHaveCount(1);
      await page.evaluate(() => document.fonts.ready);
      await sync(page);
      await expect(stack(page)).toHaveCount(0);
      await expect(section(page)).toHaveAttribute("data-stack", "pinned");
      await expect(page.locator("html.lenis")).toHaveCount(0);
      const lane = await rail.evaluate(el => {
        const header = document.querySelector(".site-header")!.getBoundingClientRect().height;
        return { start: el.getBoundingClientRect().top + scrollY - header,
          travel: parseFloat(getComputedStyle(el).getPropertyValue("--scene-travel")),
          window: el.querySelector(".services-window")!.getBoundingClientRect().height, header };
      });
      expect(lane.window + lane.header).toBeCloseTo(viewport.height, 0);
      const cards = section(page).locator(".feature-card");
      const order = await cards.evaluateAll(nodes => nodes.map(node => node.getAttribute("data-service-id")));
      const poses = new Set<string | null>(), links = new Set<string | null>();
      let travelled = false;
      for (let i = 0; i <= 74; i++) {
        await scroll(page, lane.start + lane.travel * i / 74);
        const sample = await section(page).evaluate(el => {
          const idx = [...el.querySelectorAll(".stack-marks i")].findIndex(mark => mark.classList.contains("current"));
          const card = el.querySelectorAll(".feature-card")[idx];
          const action = el.querySelector("[data-service-action]")!;
          const frame = el.closest(".services-window")!.getBoundingClientRect();
          const css = getComputedStyle(card), matrix = new DOMMatrixReadOnly(css.transform);
          const title = card.querySelector("h3")!.getBoundingClientRect();
          const link = action.getBoundingClientRect();
          const within = (box: DOMRect) => box.top >= frame.top - 1 && box.bottom <= Math.min(frame.bottom, innerHeight) + 1;
          const href = action.getAttribute("href");
          return { id: card.getAttribute("data-service-id"), depth: matrix.m43, opacity: css.opacity,
            read: within(title), link: within(link), href };
        });
        expect(sample.href).toBe(`/servicios/${sample.id}`);
        if (sample.depth === 0 && sample.opacity === "1" && sample.read) poses.add(sample.id);
        if (sample.link) links.add(sample.id);
        travelled ||= sample.depth < -1 && sample.opacity === "1";
      }
      expect([...poses]).toEqual(order);
      expect([...links]).toEqual(order);
      expect(travelled).toBe(true);
      const action = section(page).locator("[data-service-action]");
      await action.focus();
      await expect(action).toBeInViewport({ ratio: 1 });
      await expect(action).toHaveAttribute("href", `/servicios/${order.at(-1)}`);
      await scroll(page, lane.start);
      await expect(action).toHaveAttribute("href", `/servicios/${order[0]}`);
      await page.setViewportSize(phone);
      await range(page);
      await expect(rail).toHaveCount(0);
    } finally { await context.close(); }
  }
});

test("Servicios mantiene sus enlaces nativos sin JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: phone, hasTouch: true, isMobile: true, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/#servicios");
    await expect(windowed(page)).toHaveCount(0);
    await expect(stack(page)).toHaveCount(0);
    await expect(section(page).locator("li").getByRole("link")).toHaveCount(5);
    await expect(section(page).locator(".feature-card .service-card-cta").first()).toHaveAttribute("href", "/servicios/web");
  } finally { await context.close(); }
});
