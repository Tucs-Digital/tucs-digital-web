import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function contactFinale(section: HTMLElement, desktop: boolean) {
  const title = section.querySelector<HTMLElement>("h2");
  const form = section.querySelector("form");
  const scenery = section.querySelector(".finale-scenery");
  const footer = section.closest(".site-frame")?.querySelector<HTMLElement>(".site-footer");
  if (!title || !form || !scenery || !footer) return;
  const find = (part: string) => scenery.querySelector(`.finale-${part}`);
  const [aperture, world, release] = ["aperture", "world", "release"].map(find);
  const fold = scenery.querySelector(".finale-fold i");
  const faqLine = section.previousElementSibling?.querySelector(".faq-bridge i:first-child");
  section.dataset.finale = "";
  const text = SplitText.create(title, { type: "words", mask: "words", aria: "auto" });
  const engage = () => { section.dataset.briefEngaged = ""; };
  const reset = () => { if (!form.contains(document.activeElement)) delete section.dataset.briefEngaged; };
  const measure = () => {
    section.style.setProperty("--finale-footer-height", `${footer.offsetHeight}px`);
    const box = section.getBoundingClientRect();
    const line = faqLine?.getBoundingClientRect();
    section.style.setProperty("--finale-seed", `${line ? line.top - box.top : 0}px`);
  };
  const resize = new ResizeObserver(measure);
  const cleanup = () => {
    resize.disconnect();
    form.removeEventListener("focusin", engage);
    text.revert();
    section.style.removeProperty("--finale-footer-height");
    section.style.removeProperty("--finale-seed");
    delete section.dataset.finale;
    delete section.dataset.briefEngaged;
  };
  try {
    measure();
    resize.observe(footer);
    resize.observe(section);
    form.addEventListener("focusin", engage);
    gsap.set(fold, { scaleX: .32, scaleY: .002, rotationX: 52, z: -130, opacity: 0 });
    const entrance = gsap.timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: {
      id: "tucs-contact", trigger: section, scrub: true, start: "top 92%", end: "top 10%",
      onLeaveBack: reset, onRefresh: measure,
    } });
    entrance.to(fold, { scaleX: 1, scaleY: .018, z: 0, opacity: 1, duration: .22 }, 0)
      .to(fold, { scaleY: 1, rotationX: 12, z: 60,
        clipPath: "polygon(0 0, 100% 0, 100% 90%, 0 72%)", duration: .49 }, .18)
      .to(fold, { scaleY: .55, yPercent: -64, z: -220, rotationX: -39, opacity: 0, duration: .63 }, .59)
      .from(aperture, { clipPath: "polygon(0 0, 100% 0, 100% 1%, 0 1%)", duration: .94 }, .05)
      .fromTo(world, {
        transformPerspective: 970, yPercent: -36, z: -400, rotationX: 49, rotationY: -16, scale: .72,
      }, { yPercent: 0, z: 0, rotationX: 0, rotationY: 0, scale: 1, duration: 1.15 }, 0)
      .from(text.words, {
        yPercent: 117, rotation: 8, scale: .86, transformOrigin: "left bottom",
        duration: .68, stagger: .12, ease: "power3.out",
      }, .22)
      .from(form, {
        y: desktop ? 73 : 35, z: desktop ? -260 : -90, rotationX: desktop ? 21 : 10, rotationY: desktop ? -12 : 0,
        scale: desktop ? .87 : .96, transformPerspective: 1000, transformOrigin: "center top", duration: .70,
      }, .37);

    const outro = gsap.timeline({ defaults: { ease: "sine.inOut" }, scrollTrigger: {
      id: "tucs-footer-reveal", trigger: section, scrub: true,
      start: () => {
        const bottom = section.getBoundingClientRect().bottom + scrollY;
        return Math.max(entrance.scrollTrigger?.end ?? 0, bottom - innerHeight * .91);
      },
      end: () => ScrollTrigger.maxScroll(window),
    } }).to(world, { z: -480, yPercent: -42, rotationX: 49, rotationY: -24, scale: .86, duration: 1 }, 0)
      .to(aperture, { clipPath: "polygon(0 0, 100% 0, 100% 71%, 0 94%)", duration: 1 }, 0)
      .to(release, { clipPath: "polygon(0 0, 100% 0, 100% 0, 0 0)", duration: .88 }, .08);
    const traces = footer.querySelectorAll(".footer-signal i");
    if (traces.length) outro.fromTo(traces, { scaleX: 0 }, { scaleX: 1, duration: .66, stagger: .11, ease: "power2.out" }, .21);
    return cleanup;
  } catch (error) {
    cleanup();
    throw error;
  }
}
