import { expect, test } from "@playwright/test";

test("el escenario móvil aprovecha el ancho sin cortar la notebook ni los CTA", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    for (const width of [320, 390, 430, 600]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/");
      const geometry = await page.locator("#inicio").evaluate(hero => {
        const box = (selector: string) => hero.querySelector(selector)!.getBoundingClientRect();
        const img = box(".hero-art-tilt img");
        const primary = box(".hero-actions .action-solid");
        const secondary = box(".hero-actions .action-text");
        const copy = box(".hero-copy");
        return {
          artWidth: img.width, artFits: img.left >= 0 && img.right <= innerWidth,
          artRatio: img.width / img.height, floor: hero.getBoundingClientRect().bottom - img.bottom,
          copyFits: copy.left >= 0 && copy.right <= innerWidth,
          sameRow: primary.top === secondary.top, controlHeight: Math.min(primary.height, secondary.height),
          width: document.documentElement.scrollWidth, fillsViewport: hero.getBoundingClientRect().bottom >= innerHeight - 1,
        };
      });
      expect(geometry.width).toBe(width);
      expect(geometry.copyFits).toBe(true);
      expect(geometry.fillsViewport).toBe(true);
      expect(geometry.artFits).toBe(true);
      expect(geometry.artRatio).toBeCloseTo(545 / 289, 2);
      expect(geometry.artWidth).toBeGreaterThanOrEqual(Math.min(width - 25, 510));
      expect(geometry.floor).toBeGreaterThanOrEqual(72);
      expect(geometry.controlHeight).toBeGreaterThanOrEqual(44);
      if (width >= 390) expect(geometry.sameRow).toBe(true);
      await expect(page.locator(".hero-mobile-ribbons")).toBeVisible();
      await expect(page.locator(".hero-actions .action-text")).toHaveCSS("border-top-width", "1px");
    }
  } finally { await context.close(); }
});

for (const touch of [false, true]) {
  test(`la notebook repite el flote y descansa fuera de pantalla en ${touch ? "móvil" : "escritorio"}`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, hasTouch: touch, isMobile: touch, reducedMotion: touch ? "reduce" : "no-preference",
      viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 900 } });
    try {
      const page = await context.newPage();
      await page.goto("/");
      await expect(page.locator("[data-motion-state=ready]")).toHaveCount(1);
      const floatLayer = page.locator(".hero-art-float");
      const floatY = () => floatLayer.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42);
      await expect.poll(floatY).toBeLessThan(-4);
      await expect.poll(floatY).toBeGreaterThan(-1);
      await expect.poll(floatY).toBeLessThan(-4);
      await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      await expect(page.locator(".hero-stage")).not.toBeInViewport();
      const drift = () => floatLayer.evaluate(async el => {
        const y = () => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42;
        const start = y();
        let delta = 0;
        for (let i = 0; i < 16; i++) {
          await new Promise(requestAnimationFrame);
          delta = Math.max(delta, Math.abs(y() - start));
        }
        return delta;
      });
      await expect.poll(drift).toBe(0);
      const resting = await floatY();
      await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      await expect(page.locator(".hero-stage")).toBeInViewport();
      await expect.poll(async () => Math.abs(await floatY() - resting)).toBeGreaterThan(2);
    } finally { await context.close(); }
  });
}

for (const touch of [false, true]) {
  test(`Hero 2.0: profundidad, relevo y reversa iguales en ${touch ? "touch" : "escritorio"}`, async ({ browser, baseURL }) => {
    const samples: number[][] = [];
    for (const reducedMotion of ["reduce", "no-preference"] as const) {
      const context = await browser.newContext({ baseURL, reducedMotion, hasTouch: touch, isMobile: touch,
        viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 900 } });
      try {
        const page = await context.newPage();
        await page.goto("/");
        await expect(page.locator("[data-motion-state=ready]")).toHaveCount(1);
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator(".hero-line-accent .hero-word")).toHaveCSS("opacity", "1");
        await expect(page.locator(".hero-line-accent")).not.toHaveCSS("clip-path", "none");
        const stage = page.locator(".hero-stage"), travel = stage.locator(".hero-art-scroll"), tilt = stage.locator(".hero-art-tilt");
        const y = () => page.evaluate(() => scrollY);
        const depth = () => travel.evaluate(el => Math.round(new DOMMatrixReadOnly(getComputedStyle(el).transform).m43));
        const yaw = () => tilt.evaluate(el => Math.abs(new DOMMatrixReadOnly(getComputedStyle(el).transform).m13));
        const handoff = () => page.locator(".hero-handoff").evaluate(el => Number(getComputedStyle(el).opacity));
        const height = await page.locator("#inicio").evaluate(el => Math.round(el.getBoundingClientRect().height));
        const start = await depth();
        const firstEdge = await handoff();
        const mid = Math.round(height * .56);
        const end = Math.round(height * .89);
        const jump = async (top: number) => {
          await page.evaluate(top => scrollTo({ top, behavior: "instant" }), top);
          await expect.poll(y).toBe(top);
        };
        await jump(mid);
        await expect.poll(depth).toBeLessThan(-42);
        const middle = await depth();
        await jump(end);
        await expect.poll(depth).toBeLessThan(middle - 18);
        await expect.poll(handoff).toBeGreaterThan(firstEdge);
        const final = await depth();
        await jump(mid);
        await expect.poll(depth).toBe(middle);
        await jump(0);
        await expect.poll(depth).toBe(start);
        samples.push([start, middle, final, Math.round(await handoff() * 100)]);
        await expect(page.locator(".pin-spacer:has(> #inicio)")).toHaveCount(0);
        if (touch) {
          await expect(page.locator("html.lenis")).toHaveCount(0);
          const p = await stage.boundingBox();
          expect(p).not.toBeNull();
          const cdp = await context.newCDPSession(page);
          const x = Math.round(p!.x + p!.width * .75);
          const top = Math.round(p!.y + p!.height * .7);
          await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: top }] });
          await expect.poll(yaw).toBeGreaterThan(.022);
          for (let i = 1; i <= 9; i++) {
            await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: top - 23 * i }] });
          }
          await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
          await expect.poll(y).toBeGreaterThan(110);
          await expect.poll(yaw).toBeLessThan(.002);
          await cdp.detach();
        } else {
          const p = await stage.boundingBox();
          expect(p).not.toBeNull();
          await page.mouse.move(p!.x + p!.width * .86, p!.y + p!.height * .54);
          await expect.poll(yaw).toBeGreaterThan(.03);
          await expect.poll(depth).toBe(start);
          await page.mouse.move(10, 120);
          await expect.poll(yaw).toBeLessThan(.002);
        }
      } finally { await context.close(); }
    }
    expect(samples[0]).toEqual(samples[1]);
  });
}

test("Hero 2.0 conserva foco nativo, texto y destinos sin JavaScript", async ({ page, browser, baseURL }) => {
  await page.goto("/");
  const hero = page.locator("#inicio");
  const cta = hero.getByRole("link", { name: "Solicitar presupuesto" });
  await expect(page.locator("[data-motion-state=ready]")).toHaveCount(1);
  await cta.focus();
  await expect(cta).toBeFocused();
  await expect(hero.locator(".hero-word").last()).toHaveCSS("opacity", "1");
  await expect(hero.locator(".hero-line-accent")).toHaveCSS("clip-path", "none");
  await page.keyboard.press("Tab");
  await expect(hero.getByRole("link", { name: "Ver proyectos" })).toBeFocused();
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 700 } });
  try {
    const native = await context.newPage();
    await native.goto("/");
    await expect(native.getByRole("heading", { level: 1 })).toHaveAccessibleName("Desarrollo web que impulsa negocios.");
    await expect(native.locator(".hero-word")).toHaveCount(0);
    await expect(native.locator("#inicio").getByRole("link", { name: "Solicitar presupuesto" })).toHaveAttribute("href", "/contacto");
    await native.getByRole("link", { name: "Ver proyectos" }).click();
    await expect(native).toHaveURL("/proyectos");
  } finally { await context.close(); }
});
