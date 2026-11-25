import { expect, test } from "@playwright/test";

test("Hero: la notebook responde en el arte y ambos CTA sin desplazar su hitbox", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const hero = page.locator("#inicio");
  const primary = hero.getByRole("link", { name: "Solicitar presupuesto" });
  const secondary = hero.getByRole("link", { name: "Ver proyectos" });
  const pose = () => hero.locator(".hero-art-tilt").evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m13);
  await expect(page.locator("[data-motion-state=ready]")).toHaveCount(1);
  await expect(hero.locator(".hero-art-entry")).toHaveCSS("opacity", "1");
  await expect(primary).toHaveCSS("opacity", "1");
  await page.evaluate(() => document.fonts.ready);
  const first = (await primary.boundingBox())!;
  const other = (await secondary.boundingBox())!;
  const stage = (await hero.locator(".hero-stage").boundingBox())!;
  await page.mouse.move(stage.x + stage.width * .94, stage.y + stage.height * .5);
  await expect.poll(pose).toBeLessThan(-.17);
  await page.mouse.move(first.x + first.width * .8, first.y + first.height * .55, { steps: 9 });
  await expect.poll(pose).toBeGreaterThan(.13);
  const inner = primary.locator("[data-cta-body]");
  await expect.poll(() => inner.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41)).toBeGreaterThan(3);
  expect(await primary.boundingBox()).toEqual(first);
  await page.mouse.move(other.x + other.width * .85, other.y + other.height / 2);
  await expect.poll(pose).toBeGreaterThan(.06);
  await expect.poll(() => secondary.locator("svg").evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41)).toBeCloseTo(3, 0);
  expect(await secondary.boundingBox()).toEqual(other);
  await page.mouse.move(8, 110);
  await expect.poll(async () => Math.abs(await pose())).toBeLessThan(.002);
  await expect.poll(() => inner.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41)).toBe(0);
  await primary.focus();
  await expect(primary).toBeFocused();
  await expect(primary).toHaveCSS("outline-style", "solid");
  await expect(inner).toHaveCSS("transform", "none");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/contacto");
  const whatsapp = page.getByRole("main").getByRole("link", { name: "Escribinos por WhatsApp" });
  const bounds = (await whatsapp.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width * .82, bounds.y + bounds.height / 2);
  await expect.poll(() => whatsapp.locator("[data-cta-body]").evaluate(el =>
    new DOMMatrixReadOnly(getComputedStyle(el).transform).m41)).toBeGreaterThan(3);
  expect(await whatsapp.boundingBox()).toEqual(bounds);
});

test("CTA táctil: presión sobre el interior y scroll nativo sin activar navegación", async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("[data-motion-state=ready]")).toHaveCount(1);
    const primary = page.locator("#inicio").getByRole("link", { name: "Solicitar presupuesto" });
    await expect(primary).toHaveCSS("opacity", "1");
    const body = primary.locator("[data-cta-body]");
    const bounds = (await primary.boundingBox())!;
    const cdp = await context.newCDPSession(page);
    const x = Math.round(bounds.x + bounds.width / 2), y = Math.round(bounds.y + bounds.height / 2);
    const scale = () => body.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m11);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    await expect.poll(scale).toBeLessThan(.99);
    expect(await primary.boundingBox()).toEqual(bounds);
    for (let i = 1; i <= 9; i++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - 24 * i }] });
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
    await expect.poll(scale).toBe(1);
    await expect(page).toHaveURL("/");
    await expect(page.locator(".pin-spacer:has(> #inicio), html.lenis")).toHaveCount(0);
  } finally { await context.close(); }
});

test("los canales oficiales y el brief tienen destinos nativos aun sin JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 700 } });
  try {
    const page = await context.newPage();
    await page.goto("/contacto");
    const main = page.getByRole("main");
    const whatsapp = "https://wa.me/5491144713445";
    const phone = "tel:+541144713445";
    const instagram = "https://www.instagram.com/tucsdigital/";
    await expect(main.getByRole("link", { name: "Escribinos por WhatsApp" })).toHaveAttribute("href", whatsapp);
    await expect(main.getByRole("link", { name: "Llamar al 11 4471-3445" })).toHaveAttribute("href", phone);
    await expect(main.getByRole("link", { name: "Instagram @tucsdigital" })).toHaveAttribute("href", instagram);
    const footer = page.getByRole("navigation", { name: "Canales de contacto", exact: true });
    await expect(footer.getByRole("link", { name: "WhatsApp", exact: true })).toHaveAttribute("href", whatsapp);
    await expect(footer.getByRole("link", { name: "Llamar al 11 4471-3445" })).toHaveAttribute("href", phone);
    await expect(footer.getByRole("link", { name: "Instagram @tucsdigital" })).toHaveAttribute("href", instagram);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await main.getByRole("link", { name: "Preparar mi brief" }).click();
    await expect(page).toHaveURL("/#brief");
    await expect(page.getByRole("form", { name: "Brief de proyecto" })).toBeVisible();
    await expect(page.locator("#contacto").getByRole("link", { name: "Escribinos por WhatsApp" })).toHaveAttribute("href", whatsapp);
    const ctas = page.locator("main [data-cta]:visible");
    expect(await ctas.count()).toBeGreaterThan(10);
  } finally { await context.close(); }
});
