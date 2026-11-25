"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { scrollReturnEase, scrollReturnEvent, type ScrollReturn } from "../animations/scroll-return";

gsap.registerPlugin(ScrollToPlugin);

export function FooterMotion() {
  const pathname = usePathname();
  useEffect(() => {
    const footer = document.querySelector<HTMLElement>(".site-footer");
    const link = footer?.querySelector<HTMLAnchorElement>(".footer-return");
    const arrow = link?.querySelector(".footer-return-arrow");
    const ring = link?.querySelector(".footer-return-ring");
    const arrival = document.querySelector(".header-return-trace");
    const content = document.getElementById("contenido");
    if (!footer || !link || !arrow || !ring || !arrival || !content) return;

    const context = gsap.context(() => {}, footer);
    const listeners: (() => void)[] = [];
    let returning: gsap.core.Tween | undefined;
    let requestId = 0;

    function responsiveLink(node: HTMLElement, paint: (active: boolean) => void) {
      let mouseInside = false;
      const update = () => context.add(() => { paint(mouseInside || node.matches(":focus-visible")); });
      const enter = (event: PointerEvent) => { if (event.pointerType === "mouse") { mouseInside = true; update(); } };
      const leave = () => { mouseInside = false; update(); };
      node.addEventListener("pointerenter", enter);
      node.addEventListener("pointerleave", leave);
      node.addEventListener("focus", update);
      node.addEventListener("blur", update);
      listeners.push(() => {
        node.removeEventListener("pointerenter", enter);
        node.removeEventListener("pointerleave", leave);
        node.removeEventListener("focus", update);
        node.removeEventListener("blur", update);
      });
    }
    footer.querySelectorAll<HTMLElement>(".footer-contacts a").forEach(node =>
      responsiveLink(node, active => {
        gsap.to(node, { "--footer-link-accent": active ? 1 : 0, duration: .26, ease: "power2.out", overwrite: "auto" });
      }));
    responsiveLink(link, active => {
      gsap.to(ring, { strokeDashoffset: active ? 0 : 1, duration: .4, ease: "power2.out", overwrite: "auto" });
      gsap.to(arrow, { y: active ? -3 : 0, duration: .29, ease: "power2.out", overwrite: "auto" });
    });

    const go = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      // Lenis handles this explicit action through the scroll controller below, not its automatic anchors.
      event.stopPropagation();
      returning?.kill();
      const id = ++requestId;
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      const finish = () => {
        if (id !== requestId || scrollY > 2) return;
        if (document.activeElement === link || document.activeElement === document.body) content.focus({ preventScroll: true });
        context.add(() => {
          gsap.fromTo(arrival, { scaleX: .05, opacity: .9 }, { scaleX: 1, opacity: 0, duration: .65,
            ease: "power3.out", overwrite: true, clearProps: "transform,opacity" });
        });
      };
      context.add(() => {
        gsap.fromTo(arrow, { y: 2 }, { y: -7, duration: .31, ease: "back.out(2)", overwrite: "auto" });
        gsap.to(ring, { strokeDashoffset: 0, duration: .28, ease: "power2.out", overwrite: "auto" });
      });
      const duration = gsap.utils.clamp(.48, 1.15, .38 + scrollY / 6600);
      if (scrollY <= 2) { finish(); return; }
      const unclaimed = window.dispatchEvent(new CustomEvent<ScrollReturn>(scrollReturnEvent, {
        cancelable: true, detail: { duration, onComplete: finish },
      }));
      if (unclaimed) returning = gsap.to(window, {
        scrollTo: { y: 0, autoKill: true }, duration, ease: scrollReturnEase, onComplete: finish,
      });
    };
    link.addEventListener("click", go);
    footer.dataset.footerMotion = "";
    return () => {
      ++requestId;
      returning?.kill();
      listeners.forEach(cleanup => cleanup());
      link.removeEventListener("click", go);
      delete footer.dataset.footerMotion;
      context.revert();
    };
  }, [pathname]);
  return null;
}
