import { gsap } from "gsap";

const chapters = [
  { x: -12, y: 8, z: 84, rotationY: 0, rotationX: 0, rotationZ: 0, scale: 1.06 },
  { x: 48, y: -11, z: 98, rotationY: -10, rotationX: 3, rotationZ: 2, scale: 1.08 },
  { x: -34, y: 17, z: 115, rotationY: 9, rotationX: -4, rotationZ: -2, scale: 1.09 },
  { x: 31, y: -20, z: 130, rotationY: -5, rotationX: 2, rotationZ: 0, scale: 1.1 },
];

const views = [
  { x: -38, scale: .91, rotationY: -26, rotationX: 10, rotationZ: 8 },
  { x: 56, scale: 1.09, rotationY: 30, rotationX: -13, rotationZ: -12 },
  { x: -48, scale: 1.2, rotationY: -35, rotationX: 17, rotationZ: 14 },
  { x: 22, scale: 1.3, rotationY: 16, rotationX: -22, rotationZ: -7 },
];

export function processChamber(section: HTMLElement, desktop: boolean) {
  if (!desktop) return;
  const steps = [...section.querySelectorAll<HTMLElement>(".process-track > li")];
  const camera = section.querySelector(".process-camera");
  const path = section.querySelector<SVGPathElement>(".process-draw");
  const cursor = section.querySelector<SVGCircleElement>(".process-traveller");
  const forks = section.querySelectorAll(".process-forks path");
  const counter = section.querySelector(".process-meter span");
  const bar = section.querySelector(".process-meter > div:nth-child(2) i");
  const pips = [...section.querySelectorAll(".process-pips i")];
  if (steps.length !== chapters.length || !camera || !path || !cursor || !counter || !bar) return;

  const header = () => document.querySelector("header")?.offsetHeight ?? 0;
  section.dataset.process = "chapters";
  if (section.offsetHeight > innerHeight - header() + 2) {
    delete section.dataset.process;
    return;
  }

  const cleanup = () => {
    delete section.dataset.process;
    steps.forEach(step => delete step.dataset.processFront);
    pips.forEach(pip => pip.classList.remove("current"));
    counter.textContent = "01 / 04";
  };
  try {
    const length = path.getTotalLength();
    const draw = gsap.quickSetter(path, "strokeDashoffset");
    const move = gsap.quickSetter(cursor, "attr");
    const titles = steps.map(step => step.querySelector("h3 b"));
    const route = { fraction: 0 };
    const chapterTime = 1.35;
    let active = -1;
    gsap.set(path, { strokeDasharray: `${length} ${length}`, strokeDashoffset: length });
    gsap.set(forks, { strokeDasharray: "1 2", strokeDashoffset: 1 });
    gsap.set(camera, { transformPerspective: 850, ...views[0] });
    gsap.set(steps, {
      x: i => i ? (i % 2 ? 180 : -180) : -75, y: i => i ? 82 : 38,
      z: i => i ? -475 : -165, rotationY: i => i % 2 ? -60 : 42,
      rotationX: -16, rotationZ: i => i % 2 ? 12 : -9, scale: .64,
      autoAlpha: i => i ? 0 : 1, zIndex: 1,
    });
    gsap.set(titles, { clipPath: "inset(0 100% 0 0)" });
    gsap.set(cursor, { attr: { cx: 0, cy: 284 } });
    gsap.set(bar, { scaleX: 0 });

    const tl = gsap.timeline({
      scrollTrigger: {
        id: "tucs-process", trigger: section, pin: true, scrub: true,
        start: () => `top ${header()}px`,
        end: () => `+=${Math.round(gsap.utils.clamp(1420, 1840, innerHeight * 1.95))}`,
      },
    });
    for (let i = 0; i < steps.length; i++) {
      const at = i * chapterTime;
      if (i) {
        tl.to(steps[i - 1], {
          x: i % 2 ? -205 : 202, y: 78, z: -455, rotationY: i % 2 ? 52 : -54,
          rotationX: 22, rotationZ: i % 2 ? -14 : 13, scale: .63, autoAlpha: 0,
          ease: "power2.inOut", duration: .67,
        }, at).set(steps[i - 1], { zIndex: 1 }, at + .67);
      }
      tl.set(steps[i], { zIndex: 2 }, at)
        .to(steps[i], { ...chapters[i], autoAlpha: 1, duration: .74, ease: "power3.out" }, at)
        .to(camera, { ...views[i], duration: .86, ease: "power2.inOut" }, at)
        .to(titles[i], { clipPath: "inset(0 0% 0 0)", duration: .44, ease: "power2.out" }, at + .14)
        .to(route, { fraction: [.23, .47, .71, 1][i], duration: chapterTime, ease: "none" }, at);
    }
    const exit = steps.length * chapterTime;
    tl.to(forks, { strokeDashoffset: 0, duration: .57, stagger: .05, ease: "power2.out" }, exit - .12)
      .to(camera, { scale: .87, y: 58, rotationX: 29, rotationY: 0, duration: .7, ease: "power2.inOut" }, exit)
      .to(steps.at(-1)!, { z: -110, rotationX: 15, y: -38, scale: .94, duration: .7 }, exit);
    tl.to(bar, { scaleX: 1, duration: tl.duration(), ease: "none" }, 0);

    const render = () => {
      const travelled = length * route.fraction;
      const point = path.getPointAtLength(travelled);
      draw(length - travelled);
      move({ cx: point.x, cy: point.y });
      const current = Math.min(steps.length - 1, Math.floor((tl.time() + .0001) / chapterTime));
      if (current === active) return;
      active = current;
      steps.forEach((step, i) => step.toggleAttribute("data-process-front", i === active));
      pips.forEach((pip, i) => pip.classList.toggle("current", i === active));
      counter.textContent = `0${active + 1} / 04`;
    };
    tl.eventCallback("onUpdate", render);
    render();
    return cleanup;
  } catch (error) {
    cleanup();
    throw error;
  }
}
