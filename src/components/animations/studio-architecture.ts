import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function studioArchitecture(section: HTMLElement, compact: boolean, height: () => number) {
  const stairs = ScrollTrigger.getById("tucs-stairs");
  const volume = section.querySelector(".studio-volume");
  const ambient = section.querySelector(".studio-ambient");
  const editorial = section.querySelector(".home-row > :first-child");
  const left = section.querySelector(".studio-body-left");
  const right = section.querySelector(".studio-body-right");
  const grazing = section.querySelectorAll(".studio-grazing-light");
  const copy = section.querySelectorAll(".section-heading > h2, .section-description, .editorial-note");
  if (!stairs || !volume || !ambient || !editorial || !left || !right || !copy.length) return;
  const pinned = Boolean(stairs.pin);
  section.dataset.studioArchitecture = "";
  const frameScenery = () => {
    const text = editorial.getBoundingClientRect(), box = section.getBoundingClientRect();
    section.style.setProperty("--studio-stage-top", `${compact ? text.bottom - box.top + 12 : 0}px`);
    section.style.setProperty("--studio-stage-left", `${compact ? 0 : text.right - box.left + 12}px`);
  };
  const cleanup = () => {
    delete section.dataset.studioArchitecture;
    section.style.removeProperty("--studio-stage-top");
    section.style.removeProperty("--studio-stage-left");
  };
  try {
    frameScenery();
    gsap.set(volume, { xPercent: compact ? 4 : 12, yPercent: -13, z: compact ? -120 : -360, rotationY: compact ? -12 : -29, rotationX: 10 });
    gsap.set([left, right], { autoAlpha: 0 });
    gsap.set(ambient, { opacity: 0 });
    gsap.set(grazing, { opacity: .15 });
    gsap.set(left, { xPercent: -8, yPercent: -17, z: 38, rotationY: -22, rotationZ: -9 });
    gsap.set(right, { xPercent: 9, yPercent: -8, z: -48, rotationY: 24, rotationZ: 12 });

    const tl = gsap.timeline({ scrollTrigger: {
      id: "tucs-studio-architecture", trigger: section, scrub: true,
      // Use the original pin's measured range; never insert a second spacer.
      start: pinned ? () => stairs.start + (stairs.end - stairs.start) * .60 : "top 80%",
       end: pinned ? () => stairs.end + Math.min(465, height() * .57) : "bottom 43%",
      onRefresh: frameScenery,
    } });
    tl.to([left, right], { autoAlpha: 1, stagger: .08, duration: .23 }, .03)
      .to(volume, { xPercent: 0, yPercent: compact ? -1 : -2, z: 0, rotationY: 0, rotationX: 0, duration: .86, ease: "power2.inOut" }, 0)
      .to(left, { xPercent: 0, yPercent: 0, z: 0, rotationY: 0, rotationZ: 0, duration: .79, ease: "power2.inOut" }, .04)
      .to(right, { xPercent: 0, yPercent: 0, z: 0, rotationY: 0, rotationZ: 0, duration: .72, ease: "power2.inOut" }, .14)
      .to(ambient, { opacity: 1, duration: .76 }, .06)
      .to(grazing, { opacity: 1, duration: .62, ease: "sine.inOut" }, .24)
      .fromTo(copy, {
        clipPath: "inset(0% 0% 100% 0%)", transformPerspective: 850, z: -105, y: 21,
      }, {
        clipPath: "inset(0% 0% 0% 0%)", z: 0, y: 0,
        duration: .58, stagger: .09, ease: "power2.out",
      }, .34)
      // Push into the base of the cut; the near cheek passes the camera first.
      .to(volume, { z: compact ? 285 : 555, yPercent: compact ? -14 : -24, duration: .63, ease: "power2.in" }, 1.11)
      .to(left, { xPercent: -26, z: compact ? 44 : 90, rotationY: -8, duration: .62, ease: "power2.in" }, 1.12)
      .to(right, { xPercent: 24, z: compact ? 15 : 30, rotationY: 9, duration: .62, ease: "power2.in" }, 1.12)
      .to(ambient, { opacity: 0, duration: .32 }, 1.42);
    return cleanup;
  } catch (error) {
    cleanup();
    throw error;
  }
}
