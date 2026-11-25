import { gsap } from "gsap";
import { flowBox, mountNativeStage, stageDistance } from "./home-geometry";

const chapters = [
  { time: 0, x: -3, y: 18, z: 125, yaw: 3, approach: [-58, 105, -415, 54], leg: .22,
    camera: { xPercent: -5, y: 26, z: -80, rotationY: -21, rotationX: 6, rotationZ: 5, scale: 1.04 },
    gates: [-65, -330, -520], map: [1, .92, 0] },
  { time: 1.60, x: 11, y: 3, z: 145, yaw: -9, approach: [78, 37, -500, -69], leg: .46,
    camera: { xPercent: 10, y: -16, z: 62, rotationY: 48, rotationX: -20, rotationZ: -24, scale: .96 },
    gates: [-140, -255, -440], map: [1.17, .71, -5] },
  { time: 3.15, x: -7, y: 19, z: 165, yaw: 9, approach: [-72, 112, -500, 66], leg: .72,
    camera: { xPercent: -9, y: 39, z: 270, rotationY: -13, rotationX: 25, rotationZ: 12, scale: 1.13 },
    gates: [225, -125, -410], map: [.94, 1.26, 3] },
  { time: 4.75, x: 6, y: -2, z: 184, yaw: -5, approach: [55, -145, -510, -46], leg: 1,
    camera: { xPercent: 0, y: -45, z: 30, rotationY: 5, rotationX: -28, rotationZ: -3, scale: 1.35 },
    gates: [-30, -180, -350], map: [1, 1, 0] },
] as const;

const exit = 6.42;
const relay = .36;
const header = () => document.querySelector("header")?.offsetHeight ?? 0;
export const processFits = (section: HTMLElement, height: number) => section.offsetHeight <= height - header() + 2;

export function processChamber(section: HTMLElement, desktop: boolean, height: () => number) {
  const steps = [...section.querySelectorAll<HTMLElement>(".process-track > li")];
  const track = section.querySelector<HTMLElement>(".process-track");
  const camera = section.querySelector(".process-camera");
  const map = section.querySelector(".process-map");
  const gates = [...section.querySelectorAll(".process-gate")];
  const outlook = [...section.querySelectorAll(".process-outlook i")];
  const path = section.querySelector<SVGPathElement>(".process-draw");
  const cursor = section.querySelector<SVGCircleElement>(".process-traveller");
  const forks = section.querySelectorAll(".process-forks path");
  const counter = section.querySelector(".process-meter span");
  const bar = section.querySelector(".process-meter > div:nth-child(2) i");
  const pips = [...section.querySelectorAll(".process-pips i")];
  if (!track || steps.length !== chapters.length || !camera || !map || gates.length !== 3 || outlook.length !== 3 || !path || !cursor || !counter || !bar) return;

  section.dataset.process = "chapters";
  const pin = processFits(section, height());
  if (!pin && desktop) {
    delete section.dataset.process;
    return;
  }
  const releaseStage = !desktop && pin ? mountNativeStage(section) : undefined;
  const anchor = releaseStage ? flowBox(section) : section;
  const space = section.querySelector<HTMLElement>(".process-sequence")!;
  // When the section cannot pin, base the scrub on the reading plane rather
  // than spending the early and late chapters offscreen on the section edges.
  const boundary = (direction: number) => {
    const top = steps[0].offsetTop;
    const cardHeight = Math.max(...steps.map(step => step.offsetHeight));
    const travel = Math.max(72, height() - header() - cardHeight * 1.42 - 22);
    return `${top + cardHeight * .5}px ${(height() + header()) * .5 + direction * travel / 2}px`;
  };

  const cleanup = () => {
    releaseStage?.();
    delete section.dataset.process;
    steps.forEach(step => delete step.dataset.processFront);
    pips.forEach(pip => pip.classList.remove("current"));
    counter.textContent = "01 / 04";
  };
  try {
    const length = path.getTotalLength();
    // Read the immutable path once; per-frame SVG geometry reads can force
    // layout after the camera and card transforms have already been written.
    const segments = 512;
    const points = Array.from({ length: segments + 1 }, (_, i) => path.getPointAtLength(length * i / segments));
    const draw = gsap.quickSetter(path, "strokeDashoffset");
    const move = gsap.quickSetter(cursor, "attr");
    const titles = steps.map(step => step.querySelector("h3 b"));
    const route = { fraction: 0, intro: 0 };
    let active = -1;
    gsap.set(path, { strokeDasharray: `${length} ${length}`, strokeDashoffset: length });
    gsap.set(forks, { strokeDasharray: "1 2", strokeDashoffset: 1 });
    gsap.set(camera, { transformPerspective: 920, xPercent: -6, y: 70, z: -360, scale: .78, rotationY: 42, rotationX: 38, rotationZ: -18 });
    gsap.set(gates, { z: i => -i * 210, scaleX: .62, rotationY: i => (i - 1) * 18 });
    gsap.set(outlook, { rotationX: 86, scaleY: .10, autoAlpha: 0 });
    gsap.set(steps, {
      xPercent: i => chapters[i].approach[0], y: i => chapters[i].approach[1],
      z: i => chapters[i].approach[2], rotationY: i => chapters[i].approach[3],
      rotationX: i => i === 3 ? -38 : 27, rotationZ: i => i % 2 ? 13 : -12, scale: .74,
      autoAlpha: 0, zIndex: 1,
    });
    gsap.set(titles, { clipPath: "inset(0 100% 0 0)" });
    gsap.set(cursor, { attr: { cx: 0, cy: 284 } });
    gsap.set(bar, { scaleX: 0 });

    let sync = () => {};
    const tl = gsap.timeline({
      scrollTrigger: {
        id: "tucs-process", trigger: pin ? anchor : space, pin: desktop && pin, scrub: true,
        start: pin ? () => `top ${header()}px` : () => boundary(1),
        end: pin ? () => `+=${desktop ? Math.round(gsap.utils.clamp(1680, 2150, height() * 2.32)) : stageDistance("process", height())}` : () => boundary(-1),
        onRefresh: () => sync(),
      },
    });
    const heading = section.querySelector(".section-heading");
    if (heading) tl.from(heading, { y: 28, z: -80, rotationX: -13, transformPerspective: 680, duration: .85 }, 0);
    for (const [i, chapter] of chapters.entries()) {
      const at = chapter.time;
      const [scaleX, scaleY, rotation] = chapter.map;
      if (i) {
        tl.to(steps[i - 1], {
          xPercent: i % 2 ? -60 : 59, y: i === 3 ? 126 : 61, z: -405,
          rotationY: i % 2 ? 59 : -58, rotationX: i === 3 ? 43 : 18, rotationZ: i % 2 ? -17 : 16,
          scale: .72, ease: "power2.inOut", duration: .88,
        }, at).to(steps[i - 1], { autoAlpha: 0, duration: .24 }, at + .60)
          .set(steps[i - 1], { zIndex: 1 }, at + relay);
      }
      tl.set(steps[i], { zIndex: 2 }, at + (i ? relay : 0))
        .to(steps[i], { autoAlpha: 1, duration: .26 }, at)
        .to(steps[i], {
          xPercent: desktop ? chapter.x : chapter.x * .56, y: desktop ? chapter.y : chapter.y * .52,
          z: chapter.z, rotationY: chapter.yaw,
          rotationX: i === 3 ? -3 : 0, rotationZ: i % 2 ? 2 : -2, scale: 1.03,
          duration: i ? .88 : 1.02, ease: "power2.inOut",
        }, at)
        // The scenery moves as a 3D volume; reading planes settle independently.
        .to(camera, { ...chapter.camera, duration: 1.08, ease: "sine.inOut" }, at)
        .to(gates, {
          z: j => chapter.gates[j], scaleX: j => i === 1 ? .58 + j * .26 : i === 3 ? 1.27 - j * .12 : 1,
          rotationY: j => i === 1 ? 31 - j * 30 : i === 2 ? -5 + j * 7 : (j - 1) * 8,
          autoAlpha: j => i === 2 && j === 0 ? 0 : 1, duration: 1.03, ease: "power2.inOut",
        }, at)
        .to(map, { scaleX, scaleY, rotation, transformOrigin: "0% 59.1667%", duration: .99, ease: "sine.inOut" }, at)
        .to(titles[i], { clipPath: "inset(0 0% 0 0)", duration: .48, ease: "power2.out" }, at + .32)
        .to(route, { fraction: chapter.leg, duration: (chapters[i + 1]?.time ?? exit) - at, ease: "none" }, at);
    }
    tl.to(forks, { strokeDashoffset: 0, duration: .70, stagger: .08, ease: "power2.out" }, exit)
      .to(camera, { scale: 1.32, z: -255, y: 95, rotationX: 61, rotationY: 0, rotationZ: 0, duration: 1, ease: "power2.inOut" }, exit)
      .to(gates, { z: -410, rotationX: 62, autoAlpha: .14, duration: .9 }, exit)
      .to(outlook, { autoAlpha: 1, rotationX: 9, scaleY: 1, duration: .46, stagger: .08, ease: "power3.out" }, exit + .38)
      .to(steps.at(-1)!, { xPercent: 10, z: -235, rotationX: 30, rotationY: -15, y: -58, scale: .82, duration: 1 }, exit);
    tl.to(bar, { scaleX: 1, duration: tl.duration(), ease: "none" }, 0);

    const render = () => {
      const fraction = gsap.utils.clamp(0, 1, route.intro + (1 - route.intro) * route.fraction);
      const at = fraction * segments;
      const index = Math.min(Math.floor(at), segments - 1);
      const a = points[index], b = points[index + 1], t = at - index;
      draw(length * (1 - fraction));
      move({ cx: a.x + (b.x - a.x) * t, cy: a.y + (b.y - a.y) * t });
      const time = tl.time();
      const current = chapters.reduce((index, chapter, i) => time >= chapter.time + relay ? i : index, 0);
      if (current === active) return;
      active = current;
      steps.forEach((step, i) => step.toggleAttribute("data-process-front", i === active));
      pips.forEach((pip, i) => pip.classList.toggle("current", i === active));
      counter.textContent = `0${active + 1} / 04`;
    };
    tl.eventCallback("onUpdate", render);
    // Carry colour beyond the seam before fixing the chamber in place.
    gsap.to(route, { intro: .075, ease: "none", onUpdate: render, scrollTrigger: {
      trigger: anchor, scrub: true,
      start: () => (tl.scrollTrigger?.start ?? 0) - (desktop ? 260 : Math.min(260, height() * .29)),
      end: () => tl.scrollTrigger?.start ?? 0,
    } });
    // Refresh seeks scrubbed timelines with callbacks suppressed.
    sync = render;
    sync();
    return cleanup;
  } catch (error) {
    cleanup();
    throw error;
  }
}
