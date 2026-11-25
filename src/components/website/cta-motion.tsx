"use client";

import { useEffect } from "react";

/** Delegate to the public layout; route changes don't need to bind each CTA again. */
export function CtaMotion() {
  useEffect(() => {
    let active: { link: HTMLElement; body: HTMLElement; bounds: DOMRect } | null = null;
    let pressed: { link: HTMLElement; pointerId: number } | null = null;
    let frame = 0;
    let x = 0;
    let y = 0;
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (!active) return;
      active.body.style.removeProperty("--cta-x");
      active.body.style.removeProperty("--cta-y");
      active = null;
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" || event.buttons !== 0 || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLElement>(".site-frame [data-cta=magnetic]:not(:disabled)");
      if (!link || link.matches(":focus-visible")) { reset(); return; }
      if (active?.link !== link) {
        reset();
        const body = link.querySelector<HTMLElement>(":scope > [data-cta-body]");
        if (!body) return;
        active = { link, body, bounds: link.getBoundingClientRect() };
      }
      const bounds = active.bounds;
      const clamp = (n: number) => Math.max(-1, Math.min(1, n));
      x = clamp((event.clientX - bounds.left) / Math.max(1, bounds.width) * 2 - 1) * 8;
      y = clamp((event.clientY - bounds.top) / Math.max(1, bounds.height) * 2 - 1) * 4;
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        active?.body.style.setProperty("--cta-x", `${x.toFixed(2)}px`);
        active?.body.style.setProperty("--cta-y", `${y.toFixed(2)}px`);
      });
    }
    function leave(event: PointerEvent) {
      if (active && event.target instanceof Node && active.link.contains(event.target) &&
        !(event.relatedTarget instanceof Node && active.link.contains(event.relatedTarget))) reset();
    }
    function clearPress() {
      pressed?.link.removeAttribute("data-cta-pressed");
      pressed = null;
    }
    function press(event: PointerEvent) {
      reset();
      if (event.pointerType !== "touch" || !event.isPrimary || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLElement>(".site-frame [data-cta]:not(:disabled)");
      if (!link) return;
      clearPress();
      pressed = { link, pointerId: event.pointerId };
      link.setAttribute("data-cta-pressed", "");
    }
    function release(event: PointerEvent) {
      if (event.pointerId === pressed?.pointerId) clearPress();
    }
    function clear() { reset(); clearPress(); }
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", leave, { passive: true });
    document.addEventListener("pointerdown", press, { passive: true });
    document.addEventListener("pointerup", release, { passive: true });
    document.addEventListener("pointercancel", release, { passive: true });
    document.addEventListener("focusin", reset);
    document.addEventListener("visibilitychange", clear);
    window.addEventListener("scroll", clear, { passive: true });
    window.addEventListener("resize", clear);
    return () => {
      clear();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", leave);
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("pointerup", release);
      document.removeEventListener("pointercancel", release);
      document.removeEventListener("focusin", reset);
      document.removeEventListener("visibilitychange", clear);
      window.removeEventListener("scroll", clear);
      window.removeEventListener("resize", clear);
    };
  }, []);
  return null;
}
