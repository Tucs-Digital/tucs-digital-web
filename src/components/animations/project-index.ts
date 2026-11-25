import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { sceneNeighbor } from "./home-geometry";

export function projectIndexScene(section: HTMLElement, desktop: boolean, narrow: boolean) {
  const heading = section.querySelector("h2");
  const register = section.querySelector(".project-index-register");
  const strokes = section.querySelectorAll(".project-index-channel i");
  const rule = section.querySelector(".project-index-rule i");
  const exit = section.querySelector(".project-index-exit");
  const signal = section.querySelector(".project-index-signal");
  if (!heading || !register || !rule || !exit || !signal || !strokes.length) return;
  const next = sceneNeighbor(section, "nextElementSibling");
  const lab = next?.matches(".section-technology") ? next.querySelector(".tech-bench") : null;
  section.dataset.projectMotion = narrow ? "vertical" : desktop ? "lateral" : "diagonal";
  // These strokes receive the plane from Pricing without moving or restyling either neighbour.
  const entry = gsap.timeline({ scrollTrigger: {
    id: "tucs-project-index-register", trigger: register, start: "top 97%", end: "top 40%", scrub: .24,
  } });
  entry
    .fromTo(strokes,
      { z: i => -135 + i * 19, y: i => (narrow ? -13 : -26) - i * 6,
        rotationY: narrow ? 0 : -49, rotationX: narrow ? 48 : 0, scaleX: .48 },
      { z: 0, y: 0, rotationY: 0, rotationX: 0, scaleX: 1, duration: .69, stagger: .07, ease: "power2.inOut" }, 0)
    .fromTo(rule, { scaleX: .04, transformOrigin: narrow ? "0% 50%" : "50% 50%" },
      { scaleX: 1, duration: .73, ease: "power2.inOut" }, .21);

  for (const [i, row] of [...section.querySelectorAll(".project-entry")].entries()) {
    const art = row.querySelector<HTMLElement>(".project-art");
    const mask = art?.querySelector(".project-art-mask");
    const depth = art?.querySelector(".project-art-depth");
    const edge = art?.querySelector(".project-art-edge");
    if (!art || !mask || !depth || !edge) continue;
    const direction = i % 2 === 0 ? 1 : -1;
    const closedMask = narrow
      ? "polygon(0% 93%, 100% 72%, 100% 100%, 0% 100%)"
      : direction > 0
        ? "polygon(0% 0%, 18% 0%, 8% 100%, 0% 100%)"
        : "polygon(88% 0%, 100% 0%, 100% 100%, 78% 100%)";
    const open = gsap.timeline({ scrollTrigger: {
      id: `tucs-project-plate-${i}`, trigger: art, start: "top 96%",
      end: "center 55%", scrub: .28, invalidateOnRefresh: true,
    } });
    open
      .fromTo(mask, { clipPath: closedMask }, {
        clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 1, ease: "power2.inOut",
      }, 0)
      .fromTo(depth, {
        transformPerspective: desktop ? 930 : 620, z: narrow ? -112 : -158,
        xPercent: narrow ? 0 : direction * 12, yPercent: narrow ? 11 : 0,
        rotationX: narrow ? 21 : 4, rotationY: narrow ? 0 : direction * -19, scale: 1.39,
      }, { z: 0, xPercent: 0, yPercent: 0, rotationX: 0, rotationY: 0, scale: 1, duration: 1, ease: "power2.inOut" }, 0)
      .fromTo(edge, { x: () => narrow ? 0 : art.clientWidth * (direction > 0 ? .16 : .86),
        y: () => narrow ? art.clientHeight * .79 : 0, rotation: narrow ? -8 : direction * 6, scale: .84, opacity: .9 }, {
        x: () => narrow ? 0 : direction > 0 ? art.clientWidth - 1 : 0, y: 0,
        rotation: 0, scale: 1, opacity: 0, duration: 1, ease: "power2.inOut",
      }, 0);
  }

  if (lab) {
    gsap.fromTo(signal.querySelectorAll("i"), { scaleX: 1, x: 0, y: 0, rotation: 0 }, {
      scaleX: i => .36 - i * .08, y: i => (narrow ? 5 : 8) + i * 3, rotation: narrow ? -10 : -14,
      x: () => gsap.utils.clamp(narrow ? -22 : -65, narrow ? 0 : 16,
        (lab.getBoundingClientRect().left + lab.clientWidth / 2 - signal.getBoundingClientRect().right) * .28),
      ease: "power2.inOut", scrollTrigger: {
        id: "tucs-project-index-exit", trigger: exit, start: "top 94%", end: "bottom 48%",
        scrub: .25, invalidateOnRefresh: true,
      },
    });
  } else {
    gsap.set(signal, { visibility: "hidden" });
  }

  // Animated strips never contain controls. SplitText keeps the semantic title via aria:auto.
  const split = SplitText.create(heading, {
    type: "lines", mask: "lines", autoSplit: true, aria: "auto",
    onSplit: ({ lines }) => gsap.fromTo(lines, {
      yPercent: 105, rotationX: -24, transformPerspective: 680, transformOrigin: "50% 100%",
    }, {
      yPercent: 0, rotationX: 0, ease: "power2.out", stagger: .09,
      scrollTrigger: { id: "tucs-project-index-title", trigger: heading, start: "top 98%", end: "top 59%", scrub: .23 },
    }),
  });
  return () => {
    split.revert();
    delete section.dataset.projectMotion;
  };
}
