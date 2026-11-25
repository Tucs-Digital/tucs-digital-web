import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";

export function faqScene(section: HTMLElement, desktop: boolean) {
  const heading = section.querySelector<HTMLElement>(".section-heading h2");
  const rows = [...section.querySelectorAll<HTMLDetailsElement>(".questions details")];
  const bridge = section.querySelector<HTMLElement>(".faq-bridge");
  if (!heading || !rows.length || !bridge) return;
  section.dataset.faqScene = "";
  const text = SplitText.create(heading, { type: "words", mask: "words", aria: "auto" });
  const cleanup = () => { text.revert(); delete section.dataset.faqScene; };
  try {
    gsap.from(text.words, {
      yPercent: desktop ? 112 : 62, rotation: desktop ? 6 : 0,
      transformOrigin: "left bottom", duration: .74, stagger: .12, ease: "power3.out",
      scrollTrigger: { id: "tucs-faq-title", trigger: section, start: "top 88%", end: "top 36%", scrub: true },
    });
    rows.forEach((row, i) => {
      const rule = row.querySelector(".faq-rule");
      const label = row.querySelector(".faq-question");
      const tl = gsap.timeline({ scrollTrigger: {
        id: `tucs-faq-row-${i}`, trigger: row, start: "top 96%", end: "top 64%", scrub: true,
      } });
      tl.from(rule, { scaleX: 0, duration: .8, ease: "power2.inOut" }, 0)
        .from(label, {
          clipPath: "inset(0 0 88% 0)", yPercent: desktop ? 38 : 18,
          duration: .7, ease: "power2.out",
        }, .22);
    });
    const [fold, sheet, glow] = bridge.children;
    gsap.timeline({ scrollTrigger: {
      id: "tucs-faq-bridge", trigger: bridge, start: "top 89%", end: "bottom 44%", scrub: true,
    } }).from(fold, { scaleX: 0, duration: .46, ease: "power2.inOut" }, 0)
      .from(sheet, { clipPath: "polygon(100% 0, 100% 0, 100% 100%, 100% 100%)", scaleY: .12,
        duration: .76, ease: "power2.inOut" }, .22)
      .from(glow, { scaleY: .04, opacity: 0, duration: .66 }, .4);
    return cleanup;
  } catch (error) {
    cleanup();
    throw error;
  }
}
