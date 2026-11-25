import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { flowBox, mountNativeStage, sceneNeighbor, stageDistance } from "./home-geometry";

const folded = [
  { xPercent: 82, y: 105, z: -250, rotationY: 72, rotationX: -26, rotationZ: -15, scale: .78 },
  { xPercent: 0, y: 40, z: -365, rotationY: -16, rotationX: 56, rotationZ: 4, scale: .77 },
  { xPercent: -76, y: 128, z: -150, rotationY: -74, rotationX: 14, rotationZ: 16, scale: .82 },
] as const;
const fan = [
  { xPercent: -4, y: 13, z: 13, rotationY: 15, rotationX: 1, rotationZ: -3, scale: 1 },
  { xPercent: 0, y: -13, z: 51, rotationY: 0, rotationX: 0, rotationZ: 0, scale: 1 },
  { xPercent: 4, y: 13, z: 12, rotationY: -15, rotationX: 1, rotationZ: 3, scale: 1 },
] as const;

const header = () => document.querySelector("header")?.offsetHeight ?? 0;
export function decisionFits(section: HTMLElement, height: number, fanLayout: boolean) {
  if (!fanLayout || section.hasAttribute("data-decision-fan")) return section.offsetHeight <= height - header();
  // Check the reading plane, not the height of its unpinned reading fallback.
  section.dataset.decisionFan = "";
  try {
    return section.offsetHeight <= height - header();
  } finally {
    delete section.dataset.decisionFan;
  }
}

export function decisionScene(section: HTMLElement, desktop: boolean, narrow: boolean, height: () => number) {
  const planes = [...section.querySelectorAll<HTMLElement>(".decision-plane")];
  const arrangement = section.querySelector<HTMLElement>(".decision-planes");
  const paths = [...section.querySelectorAll<SVGPathElement>(".decision-threads path")];
  const heading = section.querySelector(".section-heading");
  const light = section.querySelector(".decision-light");
  const outro = section.querySelectorAll(".decision-outro i");
  if (!arrangement || planes.length !== 3 || paths.length !== 3 || !heading || !light) return;
  const before = sceneNeighbor(section, "previousElementSibling");
  const process = before?.matches('[data-process="chapters"]') ? before : null;
  section.dataset.decision = "triptych";
  const pin = decisionFits(section, height(), !desktop && narrow);
  if (desktop && !pin) {
    delete section.dataset.decision;
    return;
  }
  const fanLayout = !desktop && narrow && pin;
  if (fanLayout) section.dataset.decisionFan = "";
  const releaseStage = !desktop && pin ? mountNativeStage(section) : undefined;
  const anchor = releaseStage ? flowBox(section) : section;
  const compactHold = fanLayout ? 1.67 : pin ? 0 : 1.35;
  const exit = 1.88 + compactHold;
  const foldPose = (i: number) => desktop ? folded[i] : {
    ...folded[i], xPercent: folded[i].xPercent * .52, y: folded[i].y * .48,
  };

  const handlers: (() => void)[] = [];
  const cleanup = () => {
    releaseStage?.();
    handlers.forEach(remove => remove());
    paths.forEach(path => path.removeAttribute("d"));
    delete section.dataset.decisionFan;
    delete section.dataset.decision;
  };
  try {
    gsap.set(paths, { strokeDasharray: "1 2", strokeDashoffset: 1, autoAlpha: 0 });
    gsap.set(outro, { scaleX: 0, xPercent: 18, transformOrigin: "left" });
    planes.forEach((plane, i) => gsap.set(plane, foldPose(i)));
    const tl = gsap.timeline({ scrollTrigger: {
      id: "tucs-decision", trigger: pin ? anchor : arrangement, pin: desktop && pin, scrub: true,
      start: pin ? () => `top ${header()}px` : "top 95%",
      end: pin ? () => `+=${desktop ? Math.round(gsap.utils.clamp(710, 1050, height() * 1.11)) : stageDistance("benefits", height())}` : () => `bottom ${header()}px`,
    } });
    const copy = section.querySelectorAll(".decision-copy");
    tl.from(heading, { y: 21, clipPath: "inset(0 0 72% 0)", duration: .64 }, 0)
      .from(copy, { opacity: .48, duration: .42 }, .33)
      .to(light, { rotationZ: -13, scale: 1.2, opacity: .72, duration: .9, ...(!desktop && { xPercent: -6 }) }, 0)
      .to(paths, { opacity: 0, duration: .42 }, .52);
    planes.forEach((plane, i) => {
      const side = i - 1;
      const spread = (front: number): gsap.TweenVars => {
        if (!fanLayout) return { ...fan[i], ...(!desktop && { y: fan[i].y * .4 }) };
        if (i === front) return { ...fan[1], zIndex: 2 };
        const edge = i === 1 ? (front === 0 ? -1 : 1) : side;
        return { ...fan[edge + 1], xPercent: edge * 25, scale: .96, zIndex: 1 };
      };
      tl.to(plane, {
        xPercent: side * (desktop || fanLayout ? 22 : 11), y: side ? 0 : desktop ? -40 : -18, z: side ? 45 : 93,
        rotationY: -side * 40, rotationX: side ? -6 : 4, rotationZ: side * 8, scale: .97,
        ease: "power2.inOut", duration: .58,
      }, 0).to(plane, { ...spread(1), ease: "power2.out", duration: .53 }, .58);
      if (fanLayout) {
        // Let each full-size face take the foreground on the vertical scrub.
        // The back faces remain visible on either side of the same fan.
        [0, 1, 2].forEach((front, step) => {
          const at = 1.24 + step * .77;
          const { zIndex, ...pose } = spread(front);
          tl.to(plane, { ...pose, duration: .32, ease: "power2.inOut" }, at)
            .set(plane, { zIndex }, at + .15);
        });
      }
      tl.to(plane.querySelector(".decision-edge"), { scaleX: .38, duration: .53 }, exit)
        .to(plane, { z: -70, y: -13, rotationX: 15, rotationY: 0, rotationZ: 0, duration: .63 }, exit);
    });
    tl.to(light, { scale: .77, opacity: .24, rotationZ: 0, duration: .66, ...(!desktop && { xPercent: 0 }) }, exit)
      .to(outro, { scaleX: 1, xPercent: 0, duration: .5, stagger: .07, ease: "power3.out" }, exit + .15);

    const ends = process?.querySelectorAll<SVGPathElement>(".process-forks path");
    if (process && ends?.length === 3) {
      const show = gsap.quickSetter(paths, "visibility");
      const svg = paths[0].ownerSVGElement!;
      const measure = () => {
        const a = process.getBoundingClientRect(), b = section.getBoundingClientRect();
        const frame = svg.getBoundingClientRect();
        if (!frame.width || !frame.height) return;
        const row = arrangement.getBoundingClientRect();
        ends.forEach((path, i) => {
          const matrix = path.getScreenCTM();
          if (!matrix) return;
          const source = path.getPointAtLength(path.getTotalLength()).matrixTransform(matrix);
          const target = planes[i];
          const x = (source.x - frame.left) / frame.width * 1000;
          // Preceding pin spacing is consumed before these sections meet.
          const y = (source.y - a.bottom + b.top - frame.top) / frame.height * 500;
          const pivotX = row.left + row.width / 2, pivotY = row.top + row.height / 2;
          const pose = foldPose(i);
          const perspective = 920 / (920 - pose.z);
          const panelX = row.left + target.offsetLeft + target.offsetWidth * (.5 + pose.xPercent / 100);
          const panelY = row.top + target.offsetTop + target.offsetHeight * .25 + pose.y;
          const tx = (pivotX + (panelX - pivotX) * perspective - frame.left) / frame.width * 1000;
          const ty = (pivotY + (panelY - pivotY) * perspective - frame.top) / frame.height * 500;
          paths[i].setAttribute("d", `M${x} ${y} C${x} 25 ${tx} ${ty - 125} ${tx} ${ty}`);
        });
      };
      const entry = {
        id: "tucs-decision-threads", trigger: anchor, scrub: true,
        start: () => ScrollTrigger.getById("tucs-process")?.end ?? 0,
        end: () => tl.scrollTrigger?.start ?? 0,
      };
      if (desktop) {
        gsap.to(paths, { strokeDashoffset: 0, ease: "none", scrollTrigger: {
          ...entry, onRefresh: measure,
          onUpdate: self => show(self.progress > 0 ? "visible" : "hidden"),
        } });
      } else {
        // Retain subpixel dash offsets during touch scrubs (CSSPlugin rounds px).
        const draw = gsap.quickSetter(paths, "strokeDashoffset");
        const render = ({ progress }: ScrollTrigger) => {
          draw(1 - progress);
          show(progress > 0 ? "visible" : "hidden");
        };
        ScrollTrigger.create({
          ...entry, onUpdate: render, onRefresh: self => { measure(); render(self); },
        });
      }
      gsap.set(paths, { opacity: 1 });
      measure();
    }

    for (const plane of desktop ? planes : []) {
      const face = plane.querySelector<HTMLElement>(".decision-face")!;
      const pitch = gsap.quickTo(face, "rotationX", { duration: .25 });
      const yaw = gsap.quickTo(face, "rotationY", { duration: .25 });
      const beamX = gsap.quickSetter(face, "--beam-x", "%");
      const beamY = gsap.quickSetter(face, "--beam-y", "%");
      gsap.set(face, { transformPerspective: 630 });
      const reset = () => { pitch(0); yaw(0); beamX(50); beamY(45); };
      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || tl.progress() < .43 || tl.progress() > .72) return;
        const b = plane.getBoundingClientRect();
        const x = gsap.utils.clamp(0, 1, (event.clientX - b.left) / b.width);
        const y = gsap.utils.clamp(0, 1, (event.clientY - b.top) / b.height);
        pitch((.5 - y) * 11); yaw((x - .5) * 13); beamX(x * 100); beamY(y * 100);
      };
      plane.addEventListener("pointermove", move);
      plane.addEventListener("pointerleave", reset);
      handlers.push(() => {
        plane.removeEventListener("pointermove", move);
        plane.removeEventListener("pointerleave", reset);
        face.style.removeProperty("--beam-x"); face.style.removeProperty("--beam-y");
      });
    }
    return cleanup;
  } catch (error) {
    cleanup();
    throw error;
  }
}
