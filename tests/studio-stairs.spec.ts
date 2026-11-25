import { expect, test, type Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { openServicesCatalog } from "./header-controls";

const phone = { width: 390, height: 844 };

async function stage(page: Page) {
  return page.locator("#estudio").evaluate(section => {
    const rect = section.getBoundingClientRect();
    const header = document.querySelector("header")!.offsetHeight;
    const spacer = section.closest(".pin-spacer-tucs-stairs");
    const top = (spacer ?? section).getBoundingClientRect().top + scrollY;
    const range = spacer ? Math.round(spacer.getBoundingClientRect().height - rect.height) : 0;
    const start = Math.round(top - (spacer ? header : innerHeight * .96));
    const end = spacer ? start + range : Math.round(top + rect.height - innerHeight * .38);
    const curtain = section.querySelector(".stair-curtain")!.getBoundingClientRect();
    return { start, end, range, h: curtain.height, w: curtain.width, sectionHeight: rect.height };
  });
}

async function at(page: Page, top: number) {
  await page.evaluate(top => scrollTo({ top, behavior: "instant" }), Math.round(top));
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
}

function pose(page: Page) {
  return page.locator("#estudio .stair-curtain i").evaluateAll(els => els.map(el => {
    const { m42 } = new DOMMatrixReadOnly(getComputedStyle(el).transform);
    return Math.round(100 * m42 / el.getBoundingClientRect().height);
  }));
}

const stageOffsetFromHeader = (page: Page) => page.locator("#estudio").evaluate(el =>
  el.getBoundingClientRect().top - document.querySelector("header")!.getBoundingClientRect().bottom);

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`Estudio: el material cambia sin mover la escena (${reducedMotion})`, async ({ browser, baseURL }) => {
    for (const compact of [false, true]) {
      const context = await browser.newContext({ baseURL, viewport: compact ? phone : { width: 1440, height: 900 },
        isMobile: compact, hasTouch: compact, reducedMotion });
      try {
        const page = await context.newPage();
        await page.goto("/");
        await expect(page.locator("[data-motion-state=ready]")).toHaveCount(1);
        await page.evaluate(() => document.fonts.ready);
        const { start, range } = await stage(page);
        const first = page.locator(".studio-body-left defs radialGradient stop").first();
        const volume = page.locator(".studio-volume");
        const ambient = page.locator(".studio-ambient");
        const target = start + range + (compact ? 105 : 135);
        await at(page, target);
        await expect(page.locator(".studio-body-left")).toBeVisible();
        await expect(first).toHaveCSS("stop-color", "rgb(48, 39, 65)");
        const dark = await ambient.evaluate(el => getComputedStyle(el).backgroundImage);
        const position = await page.evaluate(() => scrollY);
        const pose = await volume.evaluate(el => getComputedStyle(el).transform);
        const switchBox = (await page.getByRole("switch", { name: "Tema claro" }).boundingBox())!;
        const x = switchBox.x + switchBox.width / 2, y = switchBox.y + switchBox.height / 2;
        if (compact) await page.touchscreen.tap(x, y);
        else await page.mouse.click(x, y);
        await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
        await expect(first).toHaveCSS("stop-color", "rgb(253, 251, 255)");
        expect(await ambient.evaluate(el => getComputedStyle(el).backgroundImage)).not.toBe(dark);
        expect(await page.evaluate(() => scrollY)).toBe(position);
        await expect(volume).toHaveCSS("transform", pose);
        const evidence = process.env.TUCS_HEADER_EVIDENCE;
        if (evidence && reducedMotion === "no-preference") {
          await mkdir(evidence, { recursive: true });
          await page.screenshot({ path: resolve(evidence, `estudio_claro_${compact ? "movil" : "escritorio"}.png`) });
        }
        await at(page, start + range * .45);
        await expect(page.locator(".studio-body-left")).toHaveCSS("visibility", "hidden");
        await at(page, target);
        await expect(volume).toHaveCSS("transform", pose);
      } finally { await context.close(); }
    }
  });
}

test("Escalera: misma cubierta, cinco paños y secuencia en móvil y escritorio", async ({ browser, baseURL }) => {
  const samples: number[][] = [];
  for (const [viewport, touch, reducedMotion] of [
    [phone, true, "no-preference"], [phone, true, "reduce"],
    [{ width: 1440, height: 900 }, false, "no-preference"],
  ] as const) {
    const context = await browser.newContext({ baseURL, viewport, isMobile: touch, hasTouch: touch, reducedMotion });
    try {
      const page = await context.newPage();
      await page.goto("/");
      await expect(page.locator(`[data-motion-state=ready][data-cinema=${touch ? "compact" : "desktop"}]`)).toHaveCount(1);
      await page.evaluate(() => document.fonts.ready);
      const studio = page.locator("#estudio");
      const cover = studio.locator(".stair-cover");
      const panes = studio.locator(".stair-curtain i");
      await expect(cover.locator("strong")).toHaveText("Diseño × Desarrollo");
      await expect(panes).toHaveText(["01", "02", "03", "04", "05"]);
      await expect(page.locator(".pin-spacer-tucs-stairs > #estudio")).toHaveCount(1);
      if (touch) await expect(page.locator(".pin-spacer-tucs-studio-architecture, html.lenis")).toHaveCount(0);
      const { start, end, w, h, range, sectionHeight } = await stage(page);
      expect(range).toBe(touch ? 354 : 468);
      expect(w).toBe(await page.evaluate(() => document.documentElement.clientWidth));
      expect(Math.abs(h - sectionHeight)).toBeLessThanOrEqual(1); // Section has a one-pixel border.
      expect(h).toBeGreaterThan(viewport.height * .9);
      const scrub = (progress: number) => at(page, start + (end - start) * progress);
      await scrub(0);
      await expect(cover).toHaveCSS("visibility", "visible");
      expect(await pose(page)).toEqual([101, 101, 101, 101, 101]);
      await scrub(.34);
      const joining = await pose(page);
      expect(joining[0]).toBe(0);
      expect(joining[4]).toBeGreaterThan(45);
      await scrub(.49);
      expect(await pose(page)).toEqual([0, 0, 0, 0, 0]);
      await scrub(.65);
      await expect(cover).toHaveCSS("visibility", "hidden");
      const departing = await pose(page);
      expect(departing[0]).toBeLessThan(-35);
      expect(departing[4]).toBe(0);
      await scrub(.34);
      await expect(cover).toHaveCSS("visibility", "visible");
      expect(await pose(page)).toEqual(joining);
      await scrub(0);
      expect(await pose(page)).toEqual([101, 101, 101, 101, 101]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(w);
      samples.push([...joining, ...departing]);
    } finally { await context.close(); }
  }
  expect(samples[0]).toEqual(samples[1]);
  samples[0].forEach((value, index) => expect(Math.abs(value - samples[2][index])).toBeLessThanOrEqual(2));
});

test("un deslizamiento táctil cruza la Escalera y vuelve sin capturar el gesto", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: phone, isMobile: true, hasTouch: true });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("[data-motion-state=ready]")).toHaveCount(1);
    await page.evaluate(() => document.fonts.ready);
    const cdp = await context.newCDPSession(page);
    const gesture = async (y: number, distance: number, pause: number) => {
      const x = 290;
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      for (let i = 1; i <= 14; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y + distance * i / 14 }] });
        if (pause) await page.waitForTimeout(pause);
      }
      await page.waitForTimeout(120);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    const y = () => page.evaluate(() => scrollY);
    const { start, end, range } = await stage(page);
    await gesture(820, -(start + range * .34 + 16), 14);
    await expect.poll(y).toBeGreaterThan(start + range * .2);
    await expect.poll(y).toBeLessThan(start + range * .5);
    await expect.poll(async () => Math.abs(await stageOffsetFromHeader(page))).toBeLessThan(1);
    await gesture(710, -445, 0);
    await expect.poll(y).toBeGreaterThan(end);
    await expect(page.locator("#estudio h2")).toBeInViewport();
    await expect.poll(() => stageOffsetFromHeader(page)).toBeLessThan(-10);
    await gesture(115, 690, 0);
    await expect.poll(y).toBeLessThan(start);
    await expect(page.locator(".stair-cover")).toHaveCSS("visibility", "visible");
    await expect(page.locator(".stair-curtain")).toHaveCSS("pointer-events", "none");
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(page.locator("[data-cinema=compact]")).toHaveCount(1);
    await expect(page.locator(".pin-spacer, html.lenis")).toHaveCount(0);
    const short = await stage(page);
    await at(page, short.start + (short.end - short.start) * .49);
    expect(await pose(page)).toEqual([0, 0, 0, 0, 0]);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(844);
    // Height changes within one matchMedia bucket still recheck whether the copy fits.
    await page.setViewportSize({ width: 390, height: 560 });
    await expect(page.locator(".pin-spacer-tucs-stairs")).toHaveCount(0);
    await page.setViewportSize(phone);
    await expect(page.locator(".pin-spacer-tucs-stairs > #estudio")).toHaveCount(1);
    await page.setViewportSize({ width: 390, height: 560 });
    await expect(page.locator(".pin-spacer-tucs-stairs")).toHaveCount(0);
  } finally { await context.close(); }
});

test("Escalera: ancla a Estudio sin JS y restauración del recorrido táctil con Atrás", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: phone, isMobile: true, hasTouch: true, javaScriptEnabled: false });
  try {
    const native = await context.newPage();
    await native.goto("/#estudio");
    await expect(native.locator("#estudio h2")).toBeInViewport();
    await expect(native.locator(".stair-cover")).toBeHidden();
    await expect(native.locator(".stair-curtain")).toBeHidden();
    await expect(native.getByRole("main").getByRole("region")).toHaveCount(10);
  } finally { await context.close(); }
  const touch = await browser.newContext({ baseURL, viewport: phone, isMobile: true, hasTouch: true });
  try {
    const page = await touch.newPage();
    await page.goto("/#estudio");
    await expect(page.locator("[data-motion-state=ready]")).toHaveCount(1);
    await expect(page.locator(".stair-cover strong")).toBeInViewport();
    await page.goto("/");
    await expect(page.locator(".pin-spacer-tucs-stairs > #estudio")).toHaveCount(1);
    await page.evaluate(() => document.fonts.ready);
    const { start, range } = await stage(page);
    await at(page, start + range * .34);
    const joining = await pose(page);
    // Point taps on screen, not locator actions that first scroll the sticky header into view.
    const tapVisible = async (selector: ReturnType<Page["getByRole"]>) => {
      await expect(selector).toBeInViewport();
      const { x, y, width, height } = (await selector.boundingBox())!;
      await page.touchscreen.tap(x + width / 2, y + height / 2);
    };
    await tapVisible(page.getByRole("button", { name: "Abrir menú" }));
    await openServicesCatalog(page, tapVisible);
    await expect(page).toHaveURL("/servicios");
    await page.goBack();
    await expect.poll(async () => Math.abs(await stageOffsetFromHeader(page))).toBeLessThan(1);
    await expect.poll(() => pose(page)).toEqual(joining);
    await expect(page.locator("[data-motion-state=ready]")).toHaveCount(1);
  } finally { await touch.close(); }
});
