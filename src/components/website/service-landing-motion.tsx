"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function ServiceLandingMotion() {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = marker.current?.closest<HTMLElement>(".service-landing");
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const entrance = root.querySelector(".service-landing-hero");
    let intro: gsap.core.Timeline | undefined;
    const context = gsap.context(() => {
      const cover = root.querySelector(".service-hero-cover");
      if (entrance && !location.hash && entrance.getBoundingClientRect().bottom > 0) {
        intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro.from(".service-hero-title", { y: 21, opacity: .52, duration: .65 }, 0)
          .from(".service-hero-copy", { y: 17, opacity: .64, duration: .56 }, .13)
          .from(".service-intro-actions .action", { y: 9, stagger: .08, duration: .4 }, .23);
        if (cover) intro.fromTo(cover, { clipPath: "inset(0 0 72% 0 round 1rem)" },
          { clipPath: "inset(0 0 0% 0 round 1rem)", clearProps: "clipPath", duration: .72 }, .15);
      }
      for (const block of root.querySelectorAll<HTMLElement>(".service-brochure-block, .service-gallery, .service-plans, .service-faq, .service-related, .service-highlights, .service-closing")) {
        const targets = block.querySelectorAll(".service-benefits li, .service-plan, .service-highlights > li, .service-related li, .service-gallery li, .service-presentation-copy");
        gsap.from(targets.length ? targets : [block], {
          y: 14, rotateX: targets.length ? -4 : 0, transformPerspective: 850,
          stagger: .07, ease: "none",
          scrollTrigger: { trigger: block, start: "clamp(top 98%)", end: "clamp(top 73%)", scrub: true },
        });
      }
    }, root);
    const finishIntro = () => { intro?.progress(1).pause(); };
    entrance?.addEventListener("focusin", finishIntro);
    return () => {
      entrance?.removeEventListener("focusin", finishIntro);
      context.revert();
    };
  }, []);
  return <span ref={marker} hidden />;
}
