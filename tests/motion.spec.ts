import { expect, test, type Page } from "@playwright/test";

const desktop = { width: 1440, height: 900 };
const readY = (page: Page, selector: string) => page.locator(selector).first().evaluate(
  el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42);

test("Proceso: cuatro capítulos reversibles, relevo SVG y alternativa compacta", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.setViewportSize({ width: 1424, height: 805 });
  await page.goto("/");
  const process = page.locator("#proceso");
  await expect(process).toHaveAttribute("data-process", "chapters");
  const start = await pinPosition(page, "process", 0);
  const end = await pinPosition(page, "process", 1);
  expect(await pinPosition(page, "technology", 1)).toBeLessThan(start);
  await scroll(page, start - 8);
  const seam = await page.locator(".tech-handoff path").evaluate(path => {
    const line = path as SVGPathElement;
    const end = line.getPointAtLength(line.getTotalLength()).matrixTransform(line.getScreenCTM()!);
    const node = document.querySelector(".process-entry-node")!.getBoundingClientRect();
    return Math.hypot(end.x - node.x, end.y - node.y);
  });
  expect(seam).toBeLessThan(3);
  const front = process.locator("[data-process-front]");
  const names = ["Estrategia", "Diseño", "Desarrollo", "Lanzamiento"];
  const offsets: number[] = [];
  for (const i of [0, 1, 2, 3, 2, 1, 0]) {
    const y = start + (end - start) * ((i * 1.35 + 1) / 6.1);
    await scroll(page, y);
    await expect(front.locator("b")).toHaveText(names[i]);
    await expect(front.locator("p")).toBeInViewport();
    await expect(process).toHaveCSS("position", "fixed");
    await expect(page.locator("#tecnologias")).not.toHaveCSS("position", "fixed");
    expect(await front.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m43)).toBeGreaterThan(70);
    const remaining = await process.locator(".process-draw").evaluate(el => parseFloat(getComputedStyle(el).strokeDashoffset));
    offsets.push(remaining);
    if (i === 3) await page.screenshot({ path: info.outputPath("proceso-lanzamiento.png") });
  }
  expect(offsets.slice(0, 4)).toEqual([...offsets.slice(0, 4)].sort((a, b) => b - a));
  expect(offsets[0] - offsets[3]).toBeGreaterThan(100);
  offsets.slice(4).forEach((value, index) => expect(Math.abs(value - offsets[2 - index])).toBeLessThan(1));
  await scroll(page, end - 6);
  await expect(process.locator(".process-forks path").last()).toHaveCSS("stroke-dashoffset", "0px");
  await scroll(page, end + 60);
  await expect(process).not.toHaveCSS("position", "fixed");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(process).not.toHaveAttribute("data-process", "chapters");
  await expect(process.locator("[data-process-front]")).toHaveCount(0);
  await expect(process.locator(".process-track li")).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  expect(errors).toEqual([]);
});

async function scroll(page: Page, y: number) {
  await page.evaluate(y => window.scrollTo({ top: y, behavior: "instant" }), y);
  await page.evaluate(() => new Promise<void>(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
}

async function pinPosition(page: Page, id: string, fraction: number) {
  return page.locator(`.pin-spacer-tucs-${id}`).evaluate((spacer, fraction) =>
    spacer.getBoundingClientRect().top + scrollY - document.querySelector("header")!.offsetHeight +
    fraction * (spacer.clientHeight - spacer.firstElementChild!.getBoundingClientRect().height), fraction);
}

test("SplitText, escalera reversible y pila: el pin libera el contenido siguiente", async ({ page }, info) => {
  await page.setViewportSize(desktop);
  await page.goto("/");
  await expect(page.locator("[data-cinema=desktop]")).toBeVisible();
  await expect(page.locator("html")).toHaveClass(/lenis/);
  await expect(page.locator(".hero-word")).not.toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("Desarrollo web que impulsa negocios.");
  await page.mouse.wheel(0, 220);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(200);
  await expect.poll(() => readY(page, ".hero-stage")).toBeGreaterThan(5);
  await expect(page.locator("html")).not.toHaveClass(/lenis-scrolling/);

  const middle = await pinPosition(page, "stairs", .34);
  await scroll(page, middle);
  await expect(page.locator("#estudio")).toHaveCSS("position", "fixed");
  const panels = () => page.locator(".stair-curtain i").evaluateAll(els =>
    els.map(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42));
  const state = await panels();
  expect(state.at(-1)! - state[0]).toBeGreaterThan(60);
  await page.screenshot({ path: info.outputPath("escalera-dark.png") });
  await scroll(page, await pinPosition(page, "services", .46));
  await expect(page.locator("#servicios")).toHaveCSS("position", "fixed");
  await expect(page.locator("#estudio")).not.toHaveCSS("position", "fixed");
  await expect(page.locator("#servicios .feature-card").nth(2)).toHaveCSS("opacity", "1");
  await page.getByLabel("Tema de apariencia").selectOption("light");
  const before = await page.evaluate(() => scrollY);
  await page.getByLabel("Tema de apariencia").selectOption("dark");
  expect(await page.evaluate(() => scrollY)).toBeCloseTo(before, 0);
  await page.getByLabel("Tema de apariencia").selectOption("light");
  await page.screenshot({ path: info.outputPath("servicios-light.png") });
  await scroll(page, await pinPosition(page, "services", 1) + 640);
  await expect(page.locator("#servicios")).not.toHaveCSS("position", "fixed");
  await expect(page.getByRole("heading", { name: "Presencia web" })).toBeInViewport();
  await scroll(page, middle);
  const reverse = await panels();
  reverse.forEach((value, i) => expect(Math.abs(value - state[i])).toBeLessThan(4));
  await expect(page.locator(".pin-spacer-tucs-gallery")).toHaveCount(0);
  await page.getByRole("navigation", { name: "Principal" }).getByText("Servicios").click();
  await expect(page).toHaveURL(/\/servicios$/);
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await page.getByRole("navigation", { name: "Principal" }).getByText("Inicio").click();
  await expect(page.locator(".pin-spacer")).toHaveCount(4);
});

test("la preferencia de Windows no sustituye la coreografía original de escritorio", async ({ page }) => {
  await page.setViewportSize(desktop);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-motion-state=ready][data-cinema=desktop]")).toHaveCount(1);
  await expect(page.locator(".hero-word")).toHaveCount(5);
  await expect(page.locator(".pin-spacer")).toHaveCount(4);
  await page.mouse.move(600, 380);
  await page.mouse.wheel(0, 300);
  await expect(page.locator("html")).toHaveClass(/lenis-smooth/);
  const word = await page.locator(".hero-word").first().elementHandle();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await word!.evaluate(el => el.isConnected)).toBe(true);
  await expect(page.locator(".hero-word")).toHaveCount(5);
  await expect(page.locator(".pin-spacer")).toHaveCount(4);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("Desarrollo web que impulsa negocios.");
});

test("pila editorial: nombre, indicador y tarjeta coinciden al avanzar y retroceder", async ({ page }) => {
  await page.setViewportSize(desktop);
  await page.goto("/");
  const section = page.locator("#servicios[data-stack]");
  await expect(section).toHaveCount(1);
  const cards = section.locator(".feature-card");
  const count = await cards.count();
  expect(count).toBeGreaterThan(1);
  const start = await pinPosition(page, "services", 0);
  const end = await pinPosition(page, "services", 1);
  expect((end - start) / (count - 1)).toBeLessThanOrEqual(320);
  for (const i of [...Array(count).keys(), 1, 0]) {
    await scroll(page, start + (end - start) * i / (count - 1));
    const card = cards.nth(i);
    const title = await card.locator("h3").innerText();
    await expect(section.locator(".stack-titles .current")).toContainText(title);
    await expect(section.locator(".stack-marks .current")).toHaveCount(1);
    await expect(section.locator(".stack-marks i").nth(i)).toHaveClass(/current/);
    const geometry = await card.evaluate(el => {
      const title = el.querySelector("h3")!;
      const rect = title.getBoundingClientRect();
      return {
        front: title.contains(document.elementFromPoint(rect.left + 3, rect.top + rect.height / 2)),
        top: el.getBoundingClientRect().top - document.querySelector("header")!.getBoundingClientRect().bottom,
      };
    });
    expect(geometry.front).toBe(true);
    expect(geometry.top).toBeLessThan(desktop.height * .22);
  }
});

test("un enlace directo al brief conserva su destino después de medir los pins", async ({ page }) => {
  await page.setViewportSize(desktop);
  await page.goto("/#brief");
  await expect(page.locator(".pin-spacer-tucs-services")).toHaveCount(1);
  await expect(page.getByLabel("Objetivo del proyecto")).toBeInViewport();
  await page.getByLabel("Objetivo del proyecto").fill("Mi sitio");
  await expect(page.getByLabel("Objetivo del proyecto")).toBeFocused();
});

test("la raíz activa las escenas: rueda, recarga y regreso a la posición fijada", async ({ page }) => {
  await page.setViewportSize(desktop);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-motion-state=ready][data-cinema=desktop]")).toHaveCount(1);
  const caption = page.locator(".stack-titles .current");
  await page.mouse.move(500, 420);
  const target = Math.round(await pinPosition(page, "services", .51));
  await page.mouse.wheel(0, target);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(target, 0);
  await expect(caption).toContainText("Sistemas a medida");
  await page.reload();
  await expect(page.locator("#servicios")).toHaveCSS("position", "fixed");
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(target, 0);
  await expect(caption).toContainText("Sistemas a medida");
  await page.getByRole("navigation", { name: "Principal" }).getByText("Servicios").click();
  await expect(page).toHaveURL(/\/servicios$/);
  await page.goBack();
  await expect(page.locator("#servicios")).toHaveCSS("position", "fixed");
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(target, 0);
  await expect(caption).toContainText("Sistemas a medida");
  await page.mouse.wheel(0, -340);
  await expect(caption).toContainText("Ecommerce");
});

test("la entrada del título y la laptop se reproduce automáticamente al abrir la raíz", async ({ page }) => {
  await page.setViewportSize(desktop);
  await page.emulateMedia({ reducedMotion: "reduce" });
  // Capturar frames desde antes de hidratar: no basta con comprobar el estado final.
  await page.addInitScript(() => {
    const sample = () => {
      const word = document.querySelector(".hero-word");
      const laptop = document.querySelector(".hero-stage img");
      if (word && laptop) {
        const style = getComputedStyle(word);
        if (Number(style.opacity) < .99 && Math.abs(new DOMMatrixReadOnly(style.transform).m42) > 8) {
          document.documentElement.dataset.observedIntro = "yes";
        }
        if (Math.abs(new DOMMatrixReadOnly(getComputedStyle(laptop).transform).m12) > .002) {
          document.documentElement.dataset.observedFloat = "yes";
        }
        if (document.documentElement.dataset.observedIntro && document.documentElement.dataset.observedFloat) return;
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-observed-intro", "yes");
  await expect(page.locator(".hero-word").last()).toHaveCSS("opacity", "1");
  await expect(page.locator("html")).toHaveAttribute("data-observed-float", "yes");
});

test("la escala y el recorrido de la escalera y la pila coinciden con la fase 3.1", async ({ page }) => {
  await page.setViewportSize(desktop);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("#servicios[data-stack=pinned]")).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
  const stairs = await pinPosition(page, "stairs", 0);
  const services = await pinPosition(page, "services", 0);
  expect(Math.abs(await pinPosition(page, "stairs", 1) - stairs - 468)).toBeLessThan(3);
  expect(Math.abs(await pinPosition(page, "services", 1) - services - 1260)).toBeLessThan(3);
  await scroll(page, await pinPosition(page, "stairs", .34));
  const cover = page.locator(".stair-cover strong");
  await expect(cover).toHaveText(/Diseño\s*×\s*Desarrollo/);
  expect(await cover.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThan(100);
  const panels = await page.locator(".stair-curtain i").evaluateAll(els => els.map(el =>
    [el.clientHeight, new DOMMatrixReadOnly(getComputedStyle(el).transform).m42]));
  expect(panels).toHaveLength(5);
  expect(panels[0][0]).toBeGreaterThan(800);
  expect(panels[4][1] - panels[0][1]).toBeGreaterThan(60);
  await scroll(page, await pinPosition(page, "stairs", .8));
  await expect(page.locator(".stair-cover")).toHaveCSS("visibility", "hidden");
  await scroll(page, await pinPosition(page, "services", .51));
  await expect(page.locator(".stack-titles .current")).toContainText("Sistemas a medida");
  const depth = await page.locator("#servicios .feature-card").first().evaluate(el =>
    new DOMMatrixReadOnly(getComputedStyle(el).transform).m43);
  expect(depth).toBeLessThan(-15);
  await scroll(page, await pinPosition(page, "services", .26));
  await expect(page.locator(".stack-titles .current")).toContainText("Ecommerce");
});

test("planes y contacto conservan su recorrido original con cualquier preferencia", async ({ page }) => {
  await page.setViewportSize(desktop);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-cinema=desktop]")).toHaveCount(1);
  for (const selector of [".plan-card", ".section-contact form"]) {
    await scroll(page, 0);
    const before = await readY(page, selector);
    expect(before).toBeGreaterThan(15);
    const top = await page.locator(selector).first().evaluate(el => el.getBoundingClientRect().top + scrollY);
    await scroll(page, top);
    await expect.poll(() => readY(page, selector)).toBeLessThan(before);
  }
});

test("móvil: progreso reversible, scroll nativo y brief accesible tras cambiar de orientación", async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("[data-cinema=compact]")).toHaveCount(1);
  await expect(page.locator(".pin-spacer,html.lenis")).toHaveCount(0);
  const start = await page.locator("#proceso").evaluate(el => el.getBoundingClientRect().top + scrollY);
  await scroll(page, start - 650);
  const litBefore = await page.locator(".step-lit").count();
  await scroll(page, start - 100);
  await expect.poll(() => page.locator(".step-lit").count()).toBeGreaterThan(litBefore);
  await page.screenshot({ path: info.outputPath("proceso-mobile.png") });
  await scroll(page, start - 680);
  await expect.poll(() => page.locator(".step-lit").count()).toBeLessThan(3);
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.locator(".pin-spacer,html.lenis")).toHaveCount(0);
  await page.getByRole("link", { name: "Preparar brief de Tienda digital" }).click();
  await expect(page.getByLabel("¿Qué necesitás?")).toHaveValue("ecommerce");
  await expect(page.getByLabel("Objetivo del proyecto")).toBeInViewport();
});

test("la galería mide su contenido: sin viaje para uno; varias fichas llegan a ambos extremos", async ({ page }) => {
  // Geometría aislada en el navegador de prueba: no se crean registros ni una ruta demo.
  const compact = { width: 390, height: 844 };
  await page.setViewportSize(compact);
  await page.goto("/");
  await expect(page.locator("[data-cinema=compact]")).toHaveCount(1);
  await page.locator(".archive-plate").evaluate(el => {
    el.outerHTML = '<div class="work-window"><ul class="work-grid"><li class="surface work-card">A</li></ul></div>';
  });
  await page.setViewportSize(desktop);
  await expect(page.locator("[data-cinema=desktop]")).toHaveCount(1);
  await expect(page.locator("[data-gallery]")).toHaveCount(0);
  await page.setViewportSize(compact);
  await expect(page.locator("[data-cinema=compact]")).toHaveCount(1);
  await page.locator(".work-grid").evaluate(el => {
    for (let i = 0; i < 3; i++) el.appendChild(el.firstElementChild!.cloneNode(true));
  });
  await page.setViewportSize(desktop);
  await expect(page.locator(".pin-spacer-tucs-gallery")).toHaveCount(1);
  await scroll(page, await pinPosition(page, "gallery", 1));
  const remaining = await page.locator(".work-window").evaluate(el =>
    el.querySelector(".work-card:last-child")!.getBoundingClientRect().right - el.getBoundingClientRect().right);
  expect(Math.abs(remaining)).toBeLessThan(3);
  await scroll(page, await pinPosition(page, "gallery", 0) - 50);
  await expect.poll(() => page.locator(".work-grid").evaluate(el =>
    new DOMMatrixReadOnly(getComputedStyle(el).transform).m41)).toBeCloseTo(0, 0);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("[data-gallery],.pin-spacer")).toHaveCount(0);
  await expect(page.locator(".work-window")).toHaveCSS("overflow-x", "auto");
});

test("Tecnologías: cinco acercamientos 3D, salida al Proceso y reversa sin pins simultáneos", async ({ page }) => {
  await page.setViewportSize({ width: 1424, height: 805 });
  await page.goto("/");
  const tech = page.locator("#tecnologias");
  await expect(tech).toHaveAttribute("data-tech", "orbit");
  await expect(page.getByRole("heading", { name: "Las herramientas del sitio." })).toHaveCount(1);
  const start = await pinPosition(page, "technology", 0);
  const end = await pinPosition(page, "technology", 1);
  expect(end - start).toBeGreaterThanOrEqual(1380);
  expect(await pinPosition(page, "services", 1)).toBeLessThan(start);
  const front = tech.locator("[data-tech-front]");
  for (const [fraction, name] of [
    [.12, "Next.js"], [.30, "React"], [.48, "TypeScript"], [.65, "Tailwind CSS"], [.82, "Playwright"],
  ] as const) {
    await scroll(page, start + (end - start) * fraction);
    await expect(front).toContainText(name);
    const camera = await tech.locator(".tech-node").evaluateAll(cards => cards.map(card => {
      const m = new DOMMatrixReadOnly(getComputedStyle(card).transform);
      return { front: card.hasAttribute("data-tech-front"), depth: m.m43, yaw: m.m13, width: card.getBoundingClientRect().width };
    }));
    const hero = camera.find(card => card.front)!;
    expect(hero.depth - Math.min(...camera.map(card => card.depth))).toBeGreaterThan(245);
    expect(hero.width - Math.min(...camera.map(card => card.width))).toBeGreaterThan(90);
    expect(camera.some(card => Math.abs(card.yaw) > .35)).toBe(true);
    await expect(tech).toHaveCSS("position", "fixed");
    expect(await page.locator("#estudio,#servicios").evaluateAll(sections =>
      sections.some(section => getComputedStyle(section).position === "fixed"))).toBe(false);
  }
  const path = tech.locator(".tech-handoff path");
  await expect(path).toHaveCSS("visibility", "hidden");
  await scroll(page, end + 400);
  await expect(tech).not.toHaveCSS("position", "fixed");
  await expect(path).toHaveCSS("stroke-dashoffset", "0px");
  await expect(page.locator("#proceso")).toBeInViewport();
  for (const [fraction, name] of [[.82, "Playwright"], [.65, "Tailwind CSS"], [.48, "TypeScript"], [.30, "React"], [.12, "Next.js"]] as const) {
    await scroll(page, start + (end - start) * fraction);
    await expect(front).toContainText(name);
  }
  await expect(path).toHaveCSS("visibility", "hidden");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(tech).toHaveAttribute("data-tech", "route");
  await expect(tech.locator("[data-tech-front]")).toHaveCount(0);
  await expect(page.locator(".pin-spacer-tucs-technology")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
