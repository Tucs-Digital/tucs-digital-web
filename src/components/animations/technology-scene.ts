import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { flowBox, mountNativeStage, sceneNeighbor, stageDistance } from "./home-geometry";

const tau = Math.PI * 2;
const header = () => document.querySelector("header")?.offsetHeight ?? 0;
export const technologyFits = (section: HTMLElement, height: number) => section.offsetHeight <= height - header() + 3;

export function technologyScene(section: HTMLElement, desktop: boolean, viewportHeight: () => number) {
  const heading = section.querySelector<HTMLElement>("h2");
  const bench = section.querySelector<HTMLElement>(".tech-bench");
  const cards = [...section.querySelectorAll<HTMLElement>(".tech-node")];
  if (!heading || !bench || cards.length < 2) return;
  const caption = section.querySelector<HTMLElement>(".tech-counter")!;
  const ticks = [...section.querySelectorAll(".tech-ticks i")];
  const signal = section.querySelector<SVGPathElement>(".tech-signal")!;
  const grid = section.querySelector<HTMLElement>(".tech-grid")!;
  const light = section.querySelector<HTMLElement>(".tech-light")!;
  // On compact screens split the heading in its final orbital frame.
  if (!desktop) section.dataset.tech = "orbit";
  const split = SplitText.create(heading, { type: "lines", mask: "lines", linesClass: "tech-title-line", aria: "auto" });
  const adjacent = sceneNeighbor(section, "nextElementSibling");
  const next = adjacent?.matches('[data-motion="process"]') ? adjacent : null;
  const rail = next?.querySelector<HTMLElement>(".process-rail");
  const bridge = section.querySelector<SVGSVGElement>(".tech-handoff")!;
  const bridgePath = bridge.querySelector("path")!;

  section.dataset.tech = "orbit";
  let pointerCleanup: (() => void) | undefined;
  let releaseStage: (() => void) | undefined;
  const revert = () => {
    pointerCleanup?.();
    releaseStage?.();
    delete section.dataset.tech;
    section.style.removeProperty("--tech-bridge");
    for (const card of cards) {
      delete card.dataset.techFront;
      card.style.removeProperty("transform");
      card.style.removeProperty("z-index");
    }
    bridgePath.removeAttribute("d");
    caption.textContent = `01 / ${String(cards.length).padStart(2, "0")}`;
    ticks.forEach(tick => tick.classList.remove("current"));
    split.revert();
  };

  try {
    const pin = technologyFits(section, viewportHeight());
    if (!desktop && pin) releaseStage = mountNativeStage(section);
    const anchor = !desktop && pin ? flowBox(section) : section;
    const count = cards.length;
    const phase = { turn: -.56, focus: .08, launch: 0 };
    let width = bench.clientWidth, height = bench.clientHeight;
    const layers = new Array<number>(count);
    let active = -1;
    const render = () => {
      let front = -1, nearest = -Infinity;
      const camera = phase.focus * 36;
      cards.forEach((card, i) => {
        const angle = (i - phase.turn) * tau / count;
        const near = Math.cos(angle);
        const side = Math.sin(angle);
        if (near > nearest) { nearest = near; front = i; }
        const x = side * width * .315 * (1 - phase.launch * .24);
        const y = -height * .02 + (1 - near) * height * -.145 +
          side * height * .14 + phase.launch * height * .15;
        const z = (near - 1) * 198 + camera - phase.launch * 290;
        const scale = .69 + (near + 1) * .145 + Math.max(near, 0) ** 7 * phase.focus * .43;
        card.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x}px, ${y}px, ${z}px) rotateY(${side * -53}deg) rotateX(${(1 - near) * -11}deg) rotateZ(${side * 8}deg) scale(${scale})`;
        const layer = Math.round(1 + (near + 1) * 50);
        if (layers[i] !== layer) {
          layers[i] = layer;
          card.style.zIndex = `${layer}`;
        }
      });
      if (active !== front) {
        active = front;
        caption.textContent = `${String(active + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
        cards.forEach((card, i) => card.toggleAttribute("data-tech-front", i === active));
        ticks.forEach((tick, i) => tick.classList.toggle("current", i === active));
      }
    };
    const measure = () => { width = bench.clientWidth; height = bench.clientHeight; render(); };
    // Read layout on enter/resize only, not on every wheel or pointer frame.
    let rect: DOMRect | undefined;
    if (desktop) {
      const faces = cards.map(card => card.querySelector<HTMLElement>(".tech-face")!);
      const tiltX = gsap.quickTo(faces, "rotateX", { duration: .35, ease: "power2.out" });
      const tiltY = gsap.quickTo(faces, "rotateY", { duration: .35, ease: "power2.out" });
      const lightX = gsap.quickTo(light, "x", { duration: .45, ease: "power2.out" });
      const lightY = gsap.quickTo(light, "y", { duration: .45, ease: "power2.out" });
      const enter = () => { rect = bench.getBoundingClientRect(); };
      const tilt = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        const bounds = rect ?? bench.getBoundingClientRect();
        const x = gsap.utils.clamp(-1, 1, (e.clientX - bounds.left) / bounds.width * 2 - 1);
        const y = gsap.utils.clamp(-1, 1, (e.clientY - bounds.top) / bounds.height * 2 - 1);
        tiltX(-y * 7); tiltY(x * 10); lightX(x * 52); lightY(y * 36);
      };
      const leave = () => { rect = undefined; tiltX(0); tiltY(0); lightX(0); lightY(0); };
      bench.addEventListener("pointerenter", enter);
      bench.addEventListener("pointermove", tilt, { passive: true });
      bench.addEventListener("pointerleave", leave);
      pointerCleanup = () => {
        bench.removeEventListener("pointerenter", enter);
        bench.removeEventListener("pointermove", tilt);
        bench.removeEventListener("pointerleave", leave);
      };
    }

    gsap.set(grid, { transformPerspective: 680, rotateX: 58, y: 70, scale: .8 });
    gsap.set(signal, { strokeDashoffset: 1, transformOrigin: "50% 50%" });
    gsap.from(section.querySelector(".tech-map"), {
      clipPath: "inset(49% 0% 49% 0%)",
      scaleX: .58, ease: "none",
      scrollTrigger: {
        trigger: anchor, start: "top bottom", end: () => `top ${header()}px`, scrub: true,
      },
    });
    const compactBoundary = (direction: number) => {
      // Keep the near face between the header and the bottom edge at the
      // reading poses, even when the entire section is too tall to pin.
      const projected = Math.max(...cards.map(card => card.offsetHeight)) * 1.49;
      const travel = Math.max(52, viewportHeight() - header() - projected - 16);
      const center = (viewportHeight() + header()) * .5 + bench.clientHeight * .027;
      return `center ${center + direction * travel / 2}px`;
    };
    const tl = gsap.timeline({
      onUpdate: render,
      scrollTrigger: {
        id: "tucs-technology", trigger: pin || desktop ? anchor : bench, pin: desktop && pin, scrub: true,
        start: pin ? () => `top ${header()}px` : desktop ? "top 78%" : () => compactBoundary(1),
        end: pin ? () => `+=${desktop ? Math.round(gsap.utils.clamp(1380, 1740, viewportHeight() * 1.85)) : stageDistance("technology", viewportHeight())}` : desktop ? "bottom 26%" : () => compactBoundary(-1),
        invalidateOnRefresh: true,
        onRefresh: () => { rect = undefined; measure(); },
      },
    });
    tl.from(split.lines, { yPercent: 105, rotationX: -35, stagger: .12, duration: .58, ease: "power3.out" }, 0)
      .to(phase, { turn: 0, focus: .94, duration: .66, ease: "power2.inOut" }, 0)
      .to(grid, { rotateX: 49, y: 21, scale: 1.12, duration: .9 }, 0)
      .to(signal, { strokeDashoffset: 0, duration: .95, ease: "power2.inOut" }, .08);

    for (let i = 1; i < count; i++) {
      const at = .96 + (i - 1) * 1.05;
      tl.to(phase, { focus: .08, duration: .28, ease: "power2.inOut" }, at)
        .to(phase, { turn: i, duration: .68, ease: "power2.inOut" }, at)
        .to(phase, { focus: .96, duration: .35, ease: "power2.out" }, at + .44)
        .to(grid, { rotateZ: (i % 2 ? 1 : -1) * (4 + i), x: i % 2 ? 16 : -16, duration: .68, ease: "sine.inOut" }, at);
    }
    const exit = .96 + (count - 1) * 1.05;
    tl.to(phase, { turn: count - .8, focus: .35, launch: 1, duration: .78, ease: "power2.inOut" }, exit)
      .to(signal, { scaleY: .12, scaleX: .77, rotation: -12, duration: .78, ease: "sine.inOut" }, exit)
      .to(grid, { rotateX: 73, scale: .74, y: 66, duration: .78 }, exit);
    tl.fromTo(section.querySelector(".tech-track i"), { scaleX: 0 }, { scaleX: 1, duration: tl.duration(), ease: "none" }, 0);
    measure();

    if (rail && next instanceof HTMLElement) {
      // The pin spacer owns the added scroll. Connect to the next section in flow,
      // not to its document offset (which includes that spacer while pinned).
      const geometry = () => {
        const r = section.getBoundingClientRect(), b = bench.getBoundingClientRect();
        const process = next.getBoundingClientRect();
        const entry = next.matches('[data-process="chapters"]')
          ? next.querySelector(".process-entry-node")?.getBoundingClientRect() : undefined;
        const firstIcon = next.querySelector(".process-track svg")?.getBoundingClientRect();
        const railBox = rail.getBoundingClientRect();
        const target = entry ?? firstIcon ?? railBox;
        // The compact process icon has its own entrance transform. Anchor the
        // connection to the rail's layout instead of a moving icon face.
        const touchRail = !desktop && !entry && railBox.width > 0;
        const gap = (touchRail ? railBox.top : target.top + (entry ? 0 : target.height * .5)) - process.top;
        if (!r.width || !r.height || (!entry && !target.width)) return;
        const extension = Math.max(0, gap) + 2;
        section.style.setProperty("--tech-bridge", `${extension}px`);
        const sx = ((b.left - r.left + b.width * .67) / r.width) * 1000;
        const sy = ((b.top - r.top + b.height * .58) / (r.height + extension)) * 1000;
        const endX = touchRail ? railBox.left + Math.min(railBox.width, 2) * .5 : target.left;
        const ex = ((endX - r.left) / r.width) * 1000;
        const ey = (r.height + gap) / (r.height + extension) * 1000;
        if (!desktop && entry) {
          // Turn into the chamber from the gutter, not across its title or reading card.
          const seam = r.height / (r.height + extension) * 1000;
          const lane = Math.max(5, ex - 32);
          bridgePath.setAttribute("d", `M${sx} ${sy} C${sx + 75} ${sy + 85}, ${lane} ${seam - 90}, ${lane} ${seam} C${lane} ${ey - 60}, ${lane} ${ey}, ${ex} ${ey}`);
        } else {
          bridgePath.setAttribute("d", `M${sx} ${sy} C${sx + 110} ${sy + 80}, ${ex - 70} ${ey}, ${ex} ${ey}`);
        }
      };
      const handoff = { progress: 0 };
      gsap.set(bridgePath, { strokeDashoffset: 1, visibility: "hidden" });
      const trace = gsap.quickSetter(bridgePath, "strokeDashoffset");
      const traceVisibility = gsap.quickSetter(bridgePath, "visibility");
      gsap.to(handoff, { progress: 1, ease: "none",
        onUpdate: () => {
          trace(1 - handoff.progress);
          traceVisibility(handoff.progress > 0 ? "visible" : "hidden");
        },
        scrollTrigger: {
          id: "tucs-technology-handoff", trigger: flowBox(next), scrub: true,
          start: () => Math.max(tl.scrollTrigger?.end ?? 0, flowBox(next).getBoundingClientRect().top + scrollY - viewportHeight()),
          end: desktop ? "+=380" : () => `+=${Math.min(380, Math.round(viewportHeight() * .36))}`,
          onRefresh: geometry,
        },
      });
      geometry();
    }
    return revert;
  } catch (error) {
    revert();
    throw error;
  }
}
