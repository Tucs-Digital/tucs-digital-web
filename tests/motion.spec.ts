import { expect, test, type Page } from "@playwright/test";

const desktop = { width: 1440, height: 900 };
const readY = (page: Page, selector: string) => page.locator(selector).first().evaluate(
  el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42);

test("Vacío TUCS se alinea, abre paso a Servicios y revierte sin añadir un pin", async ({ page }) => {
  await page.setViewportSize({ width: 1424, height: 805 });
  await page.goto("/");
  const studio = page.locator("#estudio");
  await expect(studio).toHaveAttribute("data-studio-architecture", "");
  await expect(studio.locator(".studio-plate, .studio-wall")).toHaveCount(0);
  await expect(page.locator(".pin-spacer-tucs-stairs:has(> #estudio)")).toHaveCount(1);
  await expect(page.locator(".pin-spacer-tucs-studio-architecture")).toHaveCount(0);
  const start = await pinPosition(page, "stairs", 0);
  const end = await pinPosition(page, "stairs", 1);
  expect(end - start).toBeCloseTo(419, 0);
  const depth = () => studio.locator(".studio-volume").evaluate(el =>
    new DOMMatrixReadOnly(getComputedStyle(el).transform).m43);
  const left = studio.locator(".studio-body-left"), right = studio.locator(".studio-body-right");
  const covered = start + (end - start) * .48;
  await scroll(page, covered);
  await expect(left).toHaveCSS("visibility", "hidden");
  const before = await depth();
  expect(before).toBeCloseTo(-360, 0);
  const separated = () => studio.evaluate(el => {
    const architecture = el.querySelector(".studio-architecture")!;
    const copy = el.querySelector(".home-row > :first-child")!.getBoundingClientRect();
    const frame = architecture.getBoundingClientRect();
    return { lateral: frame.left >= copy.right, stacked: frame.top >= copy.bottom };
  });
  for (const y of [end + 26, end + 150, end + 410]) {
    await scroll(page, y);
    expect(await separated()).toEqual({ lateral: true, stacked: false });
  }
  await expect.poll(depth).toBeGreaterThan(150);
  await scroll(page, end + 150);
  await expect(left).toHaveCSS("visibility", "visible");
  await expect(right).toHaveCSS("visibility", "visible");
  expect(await depth()).toBeCloseTo(0, 0);
  await expect(studio.getByRole("heading")).toBeInViewport();
  expect(await pinPosition(page, "services", 1) - await pinPosition(page, "services", 0)).toBeCloseTo(1159, 0);
  await scroll(page, await pinPosition(page, "services", .045));
  await expect(page.locator(".stack-titles .current")).toContainText("Desarrollo web");
  await expect(studio).not.toHaveCSS("position", "fixed");
  await scroll(page, covered);
  expect(await depth()).toBeCloseTo(before, 0);
  await expect(left).toHaveCSS("visibility", "hidden");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("[data-cinema=compact]")).toHaveCount(1);
  await scroll(page, await pinPosition(page, "stairs", 1) + 185);
  await expect(left).toHaveCSS("visibility", "visible");
  expect(Math.abs(await depth())).toBeLessThan(20);
  expect(await separated()).toEqual({ lateral: false, stacked: true });
  await expect(page.locator(".pin-spacer-tucs-studio-architecture, html.lenis")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("FAQ: trazo editorial reversible sin pin y acordeón nativo independiente", async ({ page }) => {
  await page.setViewportSize({ width: 1424, height: 805 });
  await page.goto("/");
  const faq = page.locator("#preguntas");
  await expect(faq).toHaveAttribute("data-faq-scene", "");
  const top = await faq.evaluate(el => el.getBoundingClientRect().top + scrollY);
  const firstRule = faq.locator(".faq-rule").first();
  const drawn = () => firstRule.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m11);
  await scroll(page, top - 780);
  expect(await drawn()).toBeLessThan(.1);
  await scroll(page, top - 320);
  expect(await drawn()).toBeGreaterThan(.96);
  await expect(faq).not.toHaveCSS("position", "fixed");
  await expect(faq.locator(".faq-rule").last()).toBeVisible();
  const questions = faq.locator("summary");
  await questions.first().focus();
  await page.keyboard.press("Enter");
  await expect(faq.locator("details[open] > p")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(questions.nth(1)).toBeFocused();
  await page.keyboard.press("Space");
  await expect(faq.locator("details[open]")).toHaveCount(1);
  await expect(faq.locator("details").nth(1)).toHaveAttribute("open", "");
  await page.keyboard.press("Space");
  await expect(faq.locator("details[open]")).toHaveCount(0);
  await questions.nth(1).blur();
  const bridge = faq.locator(".faq-bridge");
  const bridgeTop = await bridge.evaluate(el => el.getBoundingClientRect().top + scrollY);
  await scroll(page, bridgeTop - 150);
  const clip = () => bridge.locator("i").nth(1).evaluate(el => getComputedStyle(el).clipPath);
  expect(await clip()).toMatch(/^polygon\(0(?:px|%) 48%/);
  await expect(page.locator("#contacto")).toBeInViewport();
  await scroll(page, top - 780);
  expect(await drawn()).toBeLessThan(.1);
  expect(await clip()).toMatch(/^polygon\(100% 0(?:px|%),/);
});

test("Diferenciadores: ramales, abanico 3D reversible, luz y salida hacia FAQ", async ({ page }) => {
  await page.setViewportSize({ width: 1424, height: 805 });
  await page.goto("/");
  const section = page.locator("#enfoque");
  await expect(section).toHaveAttribute("data-decision", "triptych");
  const start = await pinPosition(page, "decision", 0);
  const end = await pinPosition(page, "decision", 1);
  const processEnd = await pinPosition(page, "process", 1);
  expect(start).toBeGreaterThan(processEnd);
  await scroll(page, (start + processEnd) / 2);
  const seams = await page.locator(".decision-threads path").evaluateAll(paths => {
    const forks = [...document.querySelectorAll<SVGPathElement>(".process-forks path")];
    return (paths as SVGPathElement[]).map((path, i) => {
      const p = path.getPointAtLength(0).matrixTransform(path.getScreenCTM()!);
      const q = forks[i].getPointAtLength(forks[i].getTotalLength()).matrixTransform(forks[i].getScreenCTM()!);
      return Math.hypot(p.x - q.x, p.y - q.y);
    });
  });
  expect(Math.max(...seams)).toBeLessThan(3);
  const geometry = () => section.locator(".decision-plane").evaluateAll(nodes => nodes.map(node => {
    const m = new DOMMatrixReadOnly(getComputedStyle(node).transform);
    return [m.m13, m.m43];
  }));
  await scroll(page, start + 5);
  const folded = await geometry();
  expect(folded.every(([, z]) => z < -100)).toBe(true);
  await scroll(page, start + (end - start) * .58);
  await expect(section).toHaveCSS("position", "fixed");
  await expect(page.locator("#proceso")).not.toHaveCSS("position", "fixed");
  const spread = await geometry();
  expect(spread.every(([, z]) => z > 0)).toBe(true);
  expect(spread[0][0] * spread[2][0]).toBeLessThan(0);
  await expect(section.getByRole("heading", { level: 3 })).toHaveText([
    "Claridad de alcance", "Diseño accesible", "Continuidad técnica",
  ]);
  const face = section.locator(".decision-face").nth(1);
  await face.hover({ position: { x: 20, y: 30 } });
  await expect.poll(() => face.evaluate(el => el.style.getPropertyValue("--beam-x"))).not.toBe("");
  await scroll(page, end - 4);
  await expect.poll(() => section.locator(".decision-outro i").last().evaluate(
    el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m11)).toBeGreaterThan(.95);
  await scroll(page, end + 120);
  await expect(section).not.toHaveCSS("position", "fixed");
  await expect(page.locator("#preguntas")).toBeInViewport();
  await scroll(page, start + (end - start) * .58);
  expect(await geometry()).toEqual(spread);
  await scroll(page, start + 5);
  expect(await geometry()).toEqual(folded);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(section).toHaveAttribute("data-decision", "triptych");
  await expect(page.locator('[data-native-stage] > #enfoque')).toHaveCount(1);
  await expect(section.getByRole("heading", { level: 3 })).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("Proceso: cuatro capítulos reversibles y relevo SVG en escritorio", async ({ page }, info) => {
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
  const entryAdvance = await process.locator(".process-traveller")
    .evaluate(dot => Number(dot.getAttribute("cx")));
  expect(entryAdvance).toBeGreaterThan(25);
  await scroll(page, start - 275);
  await expect(process.locator(".process-traveller")).toHaveAttribute("cx", "0");
  const front = process.locator("[data-process-front]");
  const names = ["Estrategia", "Diseño", "Desarrollo", "Lanzamiento"];
  const offsets: number[] = [];
  const frames: { camera: number[]; gates: number[] }[] = [];
  for (const i of [0, 1, 2, 3, 2, 1, 0]) {
    const y = start + (end - start) * [.16, .38, .60, .82][i];
    await scroll(page, y);
    await expect(front.locator("b")).toHaveText(names[i]);
    await expect(front.locator("p")).toBeInViewport();
    await expect(process).toHaveCSS("position", "fixed");
    await expect(page.locator("#tecnologias")).not.toHaveCSS("position", "fixed");
    expect(await front.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m43)).toBeGreaterThan(110);
    const remaining = await process.locator(".process-draw").evaluate(el => parseFloat(getComputedStyle(el).strokeDashoffset));
    offsets.push(remaining);
    frames.push(await process.evaluate(section => {
      const world = new DOMMatrixReadOnly(getComputedStyle(section.querySelector(".process-camera")!).transform);
      const gates = [...section.querySelectorAll(".process-gate")].map(gate =>
        new DOMMatrixReadOnly(getComputedStyle(gate).transform).m43);
      return { camera: [world.m13, world.m43], gates };
    }));
    if (i === 3) await page.screenshot({ path: info.outputPath("proceso-lanzamiento.png") });
  }
  expect(offsets.slice(0, 4)).toEqual([...offsets.slice(0, 4)].sort((a, b) => b - a));
  expect(offsets[0] - offsets[3]).toBeGreaterThan(100);
  offsets.slice(4).forEach((value, index) => expect(Math.abs(value - offsets[2 - index])).toBeLessThan(1));
  expect(Math.abs(frames[1].camera[0] - frames[0].camera[0])).toBeGreaterThan(.8);
  expect(frames[2].camera[1] - frames[0].camera[1]).toBeGreaterThan(300);
  expect(frames[2].gates[0] - frames[1].gates[0]).toBeGreaterThan(300);
  expect(frames.slice(4)).toEqual(frames.slice(0, 3).reverse());
  await scroll(page, end - 6);
  await expect(process.locator(".process-forks path").last()).toHaveCSS("stroke-dashoffset", "0px");
  await expect(process.locator(".process-outlook i:visible")).toHaveCount(3);
  await scroll(page, start + (end - start) * .82);
  await expect(process.locator(".process-outlook i:visible")).toHaveCount(0);
  await scroll(page, end + 60);
  await expect(process).not.toHaveCSS("position", "fixed");
  expect(errors).toEqual([]);
});

async function scroll(page: Page, y: number) {
  await page.evaluate(y => window.scrollTo({ top: y, behavior: "instant" }), y);
  await page.evaluate(() => new Promise<void>(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
}

async function pinPosition(page: Page, id: string, fraction: number) {
  const name = id === "decision" ? "benefits" : id;
  return page.locator(`.pin-spacer-tucs-${id}, [data-scene-rail="${name}"][data-native-stage]`).evaluate((spacer, fraction) =>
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
  await expect.poll(() => readY(page, ".hero-art-scroll")).toBeGreaterThan(5);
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
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Servicios", exact: true }).click();
  await expect(page).toHaveURL(/\/servicios$/);
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await page.getByRole("navigation", { name: "Principal" }).getByText("Inicio").click();
  await expect(page.locator(".pin-spacer")).toHaveCount(5);
});

test("la preferencia de Windows no sustituye la coreografía original de escritorio", async ({ page }) => {
  await page.setViewportSize(desktop);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-motion-state=ready][data-cinema=desktop]")).toHaveCount(1);
  await expect(page.locator(".hero-word")).toHaveCount(5);
  await expect(page.locator(".pin-spacer")).toHaveCount(5);
  await page.mouse.move(600, 380);
  await page.mouse.wheel(0, 300);
  await expect(page.locator("html")).toHaveClass(/lenis-smooth/);
  const word = await page.locator(".hero-word").first().elementHandle();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await word!.evaluate(el => el.isConnected)).toBe(true);
  await expect(page.locator(".hero-word")).toHaveCount(5);
  await expect(page.locator(".pin-spacer")).toHaveCount(5);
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
    const slug = await card.getAttribute("data-service-id");
    await expect(section.getByRole("link", { name: `Ver servicio: ${title}` })).toHaveAttribute("href", `/servicios/${slug}`);
    await expect(card.locator(".service-card-cta")).toBeHidden();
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
  await expect(page.getByLabel("Descripción del proyecto")).toBeInViewport();
  await page.getByLabel("Descripción del proyecto").fill("Mi sitio");
  await expect(page.getByLabel("Descripción del proyecto")).toBeFocused();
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
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Servicios", exact: true }).click();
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
  // Cada capa debe moverse independientemente; la imagen y su ancla no se transforman.
  await page.addInitScript(() => {
    const matrix = (node: Element) => new DOMMatrixReadOnly(getComputedStyle(node).transform);
    const sample = () => {
      const word = document.querySelector(".hero-line-accent .hero-word");
      const entry = document.querySelector(".hero-art-entry");
      const float = document.querySelector(".hero-art-float");
      const reflection = document.querySelector(".hero-art-reflection");
      if (word && entry && float && reflection) {
        const style = getComputedStyle(word);
        if (Number(style.opacity) < .99 && Math.abs(matrix(word).m42) > 8 && matrix(word).m43 < -10) {
          document.documentElement.dataset.observedIntro = "yes";
        }
        if (matrix(entry).m43 < -35 && Math.abs(matrix(entry).m13) > .04) {
          document.documentElement.dataset.observedArrival = "yes";
        }
        if (Math.abs(matrix(float).m12) > .002) {
          document.documentElement.dataset.observedFloat = "yes";
        }
        if (Number(getComputedStyle(reflection).opacity) > .2) {
          document.documentElement.dataset.observedReflection = "yes";
        }
        if (document.documentElement.dataset.observedIntro && document.documentElement.dataset.observedFloat) return;
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-observed-intro", "yes");
  await expect(page.locator("html")).toHaveAttribute("data-observed-arrival", "yes");
  await expect(page.locator(".hero-word").last()).toHaveCSS("opacity", "1");
  await expect(page.locator("html")).toHaveAttribute("data-observed-float", "yes");
  await expect(page.locator("html")).toHaveAttribute("data-observed-reflection", "yes");
  await expect(page.locator(".hero-stage img")).toHaveCSS("transform", "none");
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

test("Planes encastra las tres superficies, alinea la comparación y la revierte sin pin", async ({ page }) => {
  await page.setViewportSize({ width: 1424, height: 805 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const pricing = page.locator("#planes");
  await expect(pricing).toHaveAttribute("data-pricing-assembly", "");
  await expect(page.locator(".pin-spacer:has(> #planes)")).toHaveCount(0);
  const entrance = await pinPosition(page, "services", 1);
  const top = await pricing.evaluate(el => el.getBoundingClientRect().top + scrollY);
  const bed = pricing.locator(".pricing-bed");
  const depth = () => bed.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m43);
  await scroll(page, entrance);
  expect(await depth()).toBeLessThan(-300);
  await scroll(page, top - 325);
  await expect.poll(depth).toBeGreaterThan(-390);
  await expect.poll(depth).toBeLessThan(-20);
  await expect.poll(() => bed.evaluate(el => new Promise<number>(resolve => {
    const z = () => new DOMMatrixReadOnly(getComputedStyle(el).transform).m43;
    const before = z();
    requestAnimationFrame(() => resolve(Math.abs(z() - before)));
  }))).toBeLessThan(.01);
  const middle = await depth();
  expect(middle).toBeGreaterThan(-390);
  expect(middle).toBeLessThan(-20);
  await scroll(page, top + 5);
  await expect.poll(depth).toBeCloseTo(0, 0);
  const ctas = pricing.getByRole("link", { name: /preparar brief/i });
  await expect(ctas).toHaveCount(3);
  const positions = await ctas.evaluateAll(links => links.map(link => Math.round(link.getBoundingClientRect().top)));
  expect(new Set(positions).size).toBe(1);
  for (const link of await ctas.all()) await expect(link).toBeInViewport();
  const archive = await page.locator("#proyectos").evaluate(el => el.getBoundingClientRect().top + scrollY);
  await scroll(page, archive - 395);
  const alignment = await pricing.locator(".pricing-transfer").evaluate(el => {
    const a = document.querySelector(".project-catalog")!.getBoundingClientRect(), b = el.getBoundingClientRect();
    return Math.abs(a.left + a.width / 2 - b.left - b.width / 2);
  });
  expect(alignment).toBeLessThan(4);
  await scroll(page, top - 325);
  await expect.poll(depth).toBeCloseTo(middle, 0);
  await ctas.nth(1).focus();
  await expect(ctas.nth(1)).toBeFocused();
  await expect(bed).toHaveCSS("transform", "none");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#brief$/);
  await expect(page.getByRole("radio", { name: "Ecommerce" })).toBeChecked();
});

test("Planes a 390 px conserva el ensamblaje y el foco con ambas preferencias", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const pricing = page.locator("#planes");
  await expect(pricing).toHaveAttribute("data-pricing-assembly", "");
  await expect(page.locator(".pin-spacer:has(> #planes)")).toHaveCount(0);
  const stocks = pricing.locator(".plan-stock");
  await expect(stocks.last()).not.toHaveCSS("transform", "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(pricing).toHaveAttribute("data-pricing-assembly", "");
  await expect(stocks.last()).not.toHaveCSS("transform", "none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  const ctas = pricing.getByRole("link", { name: /preparar brief/i });
  await ctas.first().focus();
  for (const i of [0, 1]) {
    await page.keyboard.press("Tab");
    await expect(pricing.getByRole("link", { name: /ver alcance/i }).nth(i)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(ctas.nth(i + 1)).toBeFocused();
  }
  await page.keyboard.press("Enter");
  await expect(page.getByRole("radio", { name: "Sistemas a medida" })).toBeChecked();
});

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`Planes muestra profundidad con rueda rápida y revierte (${reducedMotion})`, async ({ page }) => {
    await page.setViewportSize({ width: 1424, height: 805 });
    await page.emulateMedia({ reducedMotion });
    await page.goto("/");
    const pricing = page.locator("#planes");
    await expect(pricing).toHaveAttribute("data-pricing-assembly", "");
    const start = Math.round(await pinPosition(page, "services", 1) - 70);
    const end = await pricing.evaluate(el => Math.round(el.getBoundingClientRect().top + scrollY + 25));
    const z = () => pricing.locator(".plan-stock").first().evaluate(el =>
      new DOMMatrixReadOnly(getComputedStyle(el).transform).m43);
    await scroll(page, start);
    await expect.poll(z).toBeCloseTo(-270, 0);
    const samples = await page.evaluateHandle(() => {
      const plate = document.querySelector(".plan-stock")!;
      const samples: number[] = [];
      const capture = () => {
        samples.push(new DOMMatrixReadOnly(getComputedStyle(plate).transform).m43);
        if (samples.length < 360) requestAnimationFrame(capture);
      };
      requestAnimationFrame(capture);
      return samples;
    });
    await page.mouse.move(1370, 675);
    await page.mouse.wheel(0, end - start);
    await expect.poll(z).toBeCloseTo(0, 0);
    expect(await samples.evaluate(values => values.filter(z => z > -220 && z < -20).length)).toBeGreaterThan(1);
    const beforeReverse = await samples.evaluate(values => values.length);
    await page.mouse.wheel(0, start - end);
    await expect.poll(z).toBeCloseTo(-270, 0);
    expect(await samples.evaluate((values, i) => values.slice(i).filter(z => z > -220 && z < -20).length, beforeReverse)).toBeGreaterThan(1);
  });
}

test("Planes mantiene el ensamblaje conjunto en un viewport bajo aunque no haya pins", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 420 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const pricing = page.locator("#planes");
  await expect(pricing).toHaveAttribute("data-pricing-assembly", "");
  await expect(page.locator("[data-cinema=compact]")).toHaveCount(1);
  await expect(page.locator(".pin-spacer-tucs-services")).toHaveCount(0);
  const depths = () => pricing.locator(".plan-stock").evaluateAll(els =>
    els.map(el => Math.round(new DOMMatrixReadOnly(getComputedStyle(el).transform).m43)));
  await expect.poll(depths).toEqual([-270, -145, -270]);
  const top = await pricing.evaluate(el => el.getBoundingClientRect().top + scrollY);
  await scroll(page, top + 190);
  await expect.poll(depths).toEqual([0, 0, 0]);
});

test("Contacto: plano editorial, brief estable y apertura reversible sin marco", async ({ page }) => {
  await page.setViewportSize({ width: 1424, height: 805 });
  await page.goto("/");
  const contact = page.locator("#contacto");
  await expect(contact).toHaveAttribute("data-finale", "");
  await expect(contact.getByRole("heading")).toHaveAccessibleName("Contanos tu proyecto.");
  const top = await contact.evaluate(el => el.getBoundingClientRect().top + scrollY);
  const form = contact.getByRole("form");
  const world = contact.locator(".finale-world");
  const depth = () => world.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m43);
  await scroll(page, top - 740);
  const far = await depth();
  expect(far).toBeLessThan(-300);
  expect(await form.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m43)).toBeLessThan(-240);
  await expect(contact.locator(".finale-trace")).toHaveCount(0);
  const fold = contact.locator(".finale-fold i");
  const thickness = () => fold.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m22);
  expect(await thickness()).toBeLessThan(.02);
  await scroll(page, top - 470);
  expect(await thickness()).toBeGreaterThan(.2);
  await scroll(page, top - 240);
  expect(await depth()).toBeGreaterThan(far + 250);
  const seam = await contact.locator(".finale-fold").evaluate(el => {
    const line = document.querySelector(".faq-bridge i")!.getBoundingClientRect();
    return Math.abs(el.getBoundingClientRect().top - line.top);
  });
  expect(seam).toBeLessThan(2);
  const goal = contact.getByLabel("Descripción del proyecto");
  await goal.focus();
  await goal.fill("Validar el cierre cinematográfico.");
  await expect(form).toHaveCSS("transform", "none");
  const [download] = await Promise.all([
    page.waitForEvent("download"), contact.getByRole("button", { name: "Descargar resumen" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("tucs-brief.txt");
  await expect(form).toHaveCSS("transform", "none");
  await expect(contact).not.toHaveCSS("position", "fixed");
  const release = contact.locator(".finale-release");
  await scroll(page, 100000);
  await expect(release).toHaveCSS("clip-path", /100% 0(?:px|%), 0(?:px|%) 0(?:px|%)\)$/);
  await expect(page.locator("footer")).toBeInViewport();
  await scroll(page, top - 740);
  await expect(release).toHaveCSS("clip-path", /100% 100%, 0(?:px|%) 100%\)$/);
  expect(await thickness()).toBeLessThan(.02);
  expect(await depth()).toBeCloseTo(far, 0);
  await page.goto("/contacto");
  await expect(page.locator(".finale-scenery")).toHaveCount(0);
  await expect(page.locator("footer")).toBeVisible();
});

test("móvil: progreso reversible, scroll nativo y brief accesible tras cambiar de orientación", async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("[data-cinema=compact]")).toHaveCount(1);
  await expect(page.locator(".pin-spacer-tucs-stairs")).toHaveCount(1);
  await expect(page.locator("html.lenis")).toHaveCount(0);
  await scroll(page, await pinPosition(page, "process", .16));
  const counter = page.locator("#proceso .process-meter span");
  await expect(counter).toHaveText("01 / 04");
  await scroll(page, await pinPosition(page, "process", .60));
  await expect(counter).toHaveText("03 / 04");
  await page.screenshot({ path: info.outputPath("proceso-mobile.png") });
  await scroll(page, await pinPosition(page, "process", .16));
  await expect(counter).toHaveText("01 / 04");
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.locator(".pin-spacer,html.lenis")).toHaveCount(0);
  await page.getByRole("link", { name: "Preparar brief de Tienda digital" }).click();
  await expect(page.getByRole("radio", { name: "Ecommerce" })).toBeChecked();
  await expect(page.getByRole("form", { name: "Brief de proyecto" })).toBeInViewport();
});

test("Project Index con cero proyectos conserva el relevo, el foco y el enlace sin pin nuevo", async ({ page }) => {
  await page.setViewportSize(desktop);
  await page.goto("/");
  const archive = page.locator("#proyectos");
  await expect(archive.getByText("No hay proyectos destacados por ahora.")).toBeVisible();
  await expect(archive.locator(".work-window")).toHaveCount(1);
  await expect(archive.locator(".portfolio-gateway")).toHaveCount(0);
  await expect(archive).toHaveAttribute("data-project-motion", "lateral");
  await expect(archive.locator(".project-index-register > span")).toHaveText("00");
  await expect(page.locator(".pin-spacer:has(> #proyectos)")).toHaveCount(0);
  await page.goto("/#proyectos");
  const link = archive.getByRole("link", { name: "Ver archivo de proyectos" });
  await link.focus();
  await expect(link).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/proyectos$/);
  await expect(page.getByRole("heading", { name: "Proyectos", exact: true })).toBeVisible();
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
  await expect(page.locator("[data-cinema=compact]")).toHaveCount(1);
  await expect(tech).toHaveAttribute("data-tech", "orbit");
  await expect(tech.locator("[data-tech-front]")).toHaveCount(1);
  await expect(page.locator("[data-native-stage] > #tecnologias")).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
