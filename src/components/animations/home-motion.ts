import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { contactScene, heroScene, portfolioScene, pricingScene, processScene, servicesScene, stairsScene } from "./scenes";
import { technologyScene } from "./technology-scene";
import { processChamber } from "./process-chamber";

gsap.registerPlugin(ScrollTrigger, SplitText);
// One clock. Lenis uses milliseconds; GSAP's ticker supplies seconds.
gsap.ticker.lagSmoothing(0);

export function mountHomeMotion(root: HTMLElement) {
  const media = gsap.matchMedia(root);
  const destroy: (() => void)[] = [];
  const anchor = document.getElementById(location.hash.slice(1));
  // On Back, Next can restore the static document before its pin spacers exist.
  // Save the active scene on the outgoing entry, not a shared "last home" offset.
  const saved = history.state?.tucsMotionReturn;
  let returnTo = saved?.url === location.href && typeof saved.scene === "string" &&
    Number.isFinite(saved.progress) && saved.progress >= 0 && saved.progress <= 1 ? saved : null;
  if (returnTo) {
    const state = { ...history.state };
    delete state.tucsMotionReturn;
    history.replaceState(state, "");
  }
  const bookmarkPin = (event: MouseEvent) => {
    if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
    if (!link || link.origin !== location.origin || link.pathname === location.pathname || link.target === "_blank") return;
    const active = ScrollTrigger.getAll().find(t => t.pin && t.isActive && t.trigger && root.contains(t.trigger));
    if (active?.vars.id) history.replaceState({ ...history.state, tucsMotionReturn: {
      url: location.href, scene: active.vars.id, progress: active.progress,
    } }, "");
  };
  // Pin spacing is measured after hydration. Preserve native fragment navigation
  // on the first measurement, unless the visitor already started moving elsewhere.
  let landing = anchor && root.contains(anchor) ? anchor : null;
  const cancelLanding = () => { landing = null; returnTo = null; };
  let frame = 0;
  let alive = true;
  const refresh = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (!alive) return;
      ScrollTrigger.refresh();
      if (landing) {
        landing.scrollIntoView({ block: "start", behavior: "instant" });
        landing = null;
      } else if (returnTo) {
        const trigger = ScrollTrigger.getById(returnTo.scene);
        if (trigger?.pin) {
          window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * returnTo.progress, behavior: "instant" });
          ScrollTrigger.update();
        }
      }
      returnTo = null;
    });
  };
  function cleanup() {
    alive = false;
    cancelAnimationFrame(frame);
    root.removeEventListener("toggle", refresh, true);
    document.removeEventListener("click", bookmarkPin, true);
    window.removeEventListener("wheel", cancelLanding);
    window.removeEventListener("pointerdown", cancelLanding);
    window.removeEventListener("keydown", cancelLanding);
    media.revert();
    while (destroy.length) destroy.pop()?.();
  }
  try {
    media.add({
      all: "all", desktop: "(min-width: 64rem) and (min-height: 38rem) and (hover: hover) and (pointer: fine)",
      narrow: "(max-width: 43rem)",
    }, (context) => {
      const desktop = Boolean(context.conditions?.desktop);
      root.dataset.cinema = desktop ? "desktop" : "compact";
      // Register cleanup before setup so partial initialization also rolls back.
      const local: (() => void)[] = [];
      const reset = () => {
        while (local.length) local.pop()?.();
        root.querySelectorAll("[data-stack],[data-gallery],[data-stair-pin]").forEach(el => {
          el.removeAttribute("data-stack"); el.removeAttribute("data-gallery"); el.removeAttribute("data-stair-pin");
        });
        delete root.dataset.cinema;
      };
      destroy.push(reset);
      if (desktop) {
        const lenis = new Lenis({
          autoRaf: false, smoothWheel: true, syncTouch: false, lerp: .13,
          // La portada conserva el recorrido original de escritorio sin depender del SO.
          respectReducedMotion: false,
          anchors: { immediate: true, offset: -(document.querySelector("header")?.offsetHeight ?? 0) - 12 },
          stopInertiaOnNavigate: true, prevent: el => el.matches("textarea,select,[data-lenis-prevent]"),
        });
        const tick = (time: number) => lenis.raf(time * 1000);
        const updateSize = () => lenis.resize();
        const off = lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        ScrollTrigger.addEventListener("refresh", updateSize);
        local.push(() => {
          ScrollTrigger.removeEventListener("refresh", updateSize);
          gsap.ticker.remove(tick); off(); lenis.destroy();
        });
      }
      // DOM order matters: downstream triggers must measure after upstream pin spacers.
      for (const section of root.querySelectorAll<HTMLElement>("section[data-motion]")) {
        gsap.context(() => {
          switch (section.dataset.motion) {
            case "hero": return heroScene(section, desktop);
            case "studio": return stairsScene(section, desktop);
            case "services": return servicesScene(section, desktop);
            case "pricing": return pricingScene(section, desktop);
            case "projects": return portfolioScene(section, desktop);
            case "technology": return technologyScene(section, desktop);
            case "process": return processChamber(section, desktop) ??
              processScene(section, Boolean(context.conditions?.narrow));
            case "contact": return contactScene(section);
          }
        }, section);
      }
      refresh();
      return () => { reset(); destroy.splice(destroy.indexOf(reset), 1); };
    });
    // Native FAQ expansion and late font metrics change downstream trigger positions.
    root.addEventListener("toggle", refresh, true);
    document.addEventListener("click", bookmarkPin, true);
    if (landing || returnTo) {
      window.addEventListener("wheel", cancelLanding, { passive: true, once: true });
      window.addEventListener("pointerdown", cancelLanding, { once: true });
      window.addEventListener("keydown", cancelLanding, { once: true });
    }
    void document.fonts.ready.then(() => { if (alive) refresh(); });
    return cleanup;
  } catch (error) {
    cleanup();
    throw error;
  }
}
