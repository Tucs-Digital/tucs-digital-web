import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { processScene, servicesScene, servicesStackFits, stairsFit, stairsScene } from "./scenes";
import { heroScene } from "./hero-cinema";
import { pricingAssembly } from "./pricing-assembly";
import { technologyFits, technologyScene } from "./technology-scene";
import { processChamber, processFits } from "./process-chamber";
import { decisionFits, decisionScene } from "./decision-scene";
import { faqScene } from "./faq-scene";
import { contactFinale } from "./contact-finale";
import { studioArchitecture } from "./studio-architecture";
import { homeMotionPolicy } from "./home-motion-policy";
import { compactViewport, flowBox, measureUnpinned, preserveReadingPosition, readSceneRanges, restoreScroll, syncNativeStages } from "./home-geometry";
import { projectIndexScene } from "./project-index";
import { scrollReturnEase, scrollReturnEvent, type ScrollReturn } from "./scroll-return";

gsap.registerPlugin(ScrollTrigger, SplitText);
// One clock. Lenis uses milliseconds; GSAP's ticker supplies seconds.
gsap.ticker.lagSmoothing(0);

type Layout = { width: number; height: number; desktop: boolean; narrow: boolean; stairRoom: boolean };
type Scene = { context: gsap.Context; triggers: ScrollTrigger[] };
type ReturnPosition = { url: string; scene: string; progress: number };

export function mountHomeMotion(root: HTMLElement) {
  const desktopMedia = matchMedia(homeMotionPolicy.media.desktop);
  const narrowMedia = matchMedia(homeMotionPolicy.media.narrow);
  const probe = compactViewport(root);
  const minStairHeight = parseFloat(getComputedStyle(probe).fontSize) * homeMotionPolicy.stairRoomRem;
  const readLayout = (): Layout => {
    const desktop = desktopMedia.matches;
    const height = desktop ? innerHeight : probe.offsetHeight || innerHeight;
    return { width: innerWidth, height, desktop, narrow: narrowMedia.matches, stairRoom: height >= minStairHeight };
  };
  let layout = readLayout();
  const height = () => layout.height;
  const sections = [...root.querySelectorAll<HTMLElement>("section[data-motion]")];
  const scenes = new Map<HTMLElement, Scene>();
  let ranges: ReturnType<typeof readSceneRanges> = [];
  let stopLenis: (() => void) | undefined;

  const mountScene = (section: HTMLElement) => {
    const { desktop, narrow, stairRoom } = layout;
    const before = new Set(ScrollTrigger.getAll());
    const context = gsap.context(() => {}, section);
    try {
      context.add(() => {
        switch (section.dataset.motion) {
          case "hero": return heroScene(section, desktop);
          case "studio": {
            stairsScene(section, { desktop, stairRoom, height });
            const stop = studioArchitecture(section, narrow, height);
            return () => { stop?.(); delete section.dataset.stairPin; };
          }
          case "services": return servicesScene(section, desktop, height);
          case "pricing": return pricingAssembly(section, desktop, narrow);
          case "projects": return projectIndexScene(section, desktop, narrow);
          case "technology": return technologyScene(section, desktop, height);
          case "process": return processChamber(section, desktop, height) ?? processScene(section, narrow);
          case "benefits": return decisionScene(section, desktop, narrow, height);
          case "faq": return faqScene(section, desktop);
          case "contact": return contactFinale(section, desktop);
        }
      });
    } catch (error) {
      context.revert();
      throw error;
    }
    scenes.set(section, { context, triggers: ScrollTrigger.getAll().filter(t => !before.has(t)) });
  };

  const syncInputMode = () => {
    stopLenis?.();
    stopLenis = undefined;
    root.dataset.cinema = layout.desktop ? "desktop" : "compact";
    if (!layout.desktop) return;
    const lenis = new Lenis({
      autoRaf: false, smoothWheel: true, syncTouch: false, lerp: .13,
      ...homeMotionPolicy.lenis,
      anchors: { immediate: true, offset: -(document.querySelector("header")?.offsetHeight ?? 0) - 12 },
      stopInertiaOnNavigate: true, prevent: el => el.matches("textarea,select,[data-lenis-prevent]"),
    });
    const tick = (time: number) => lenis.raf(time * 1000);
    const updateSize = () => lenis.resize();
    const off = lenis.on("scroll", ScrollTrigger.update);
    const returnToTop = (event: Event) => {
      const { duration, onComplete } = (event as CustomEvent<ScrollReturn>).detail;
      event.preventDefault();
      lenis.scrollTo(0, { duration, easing: gsap.parseEase(scrollReturnEase), onComplete });
    };
    gsap.ticker.add(tick);
    ScrollTrigger.addEventListener("refresh", updateSize);
    window.addEventListener(scrollReturnEvent, returnToTop);
    stopLenis = () => {
      window.removeEventListener(scrollReturnEvent, returnToTop);
      ScrollTrigger.removeEventListener("refresh", updateSize);
      gsap.ticker.remove(tick); off(); lenis.destroy();
    };
  };

  const needsRebuild = (section: HTMLElement, fonts: boolean) => {
    const pinned = section.parentElement?.classList.contains("pin-spacer") || flowBox(section).hasAttribute("data-native-stage");
    const h = height();
    switch (section.dataset.motion) {
      case "studio": return (layout.stairRoom && stairsFit(section, h)) !== pinned;
      case "services": return section.hasAttribute("data-stack") && (!servicesStackFits(section, h) || flowBox(section).hasAttribute("data-services-windowed"));
      case "technology": return section.hasAttribute("data-tech") && (fonts || technologyFits(section, h) !== pinned);
      case "process": return section.hasAttribute("data-process") && processFits(section, h) !== pinned;
      case "benefits": return section.hasAttribute("data-decision") && decisionFits(section, h, layout.narrow) !== pinned;
      default: return false;
    }
  };

  // Next may return to the static document before the homepage has pin spacers.
  const anchor = document.getElementById(location.hash.slice(1));
  let landing = anchor && root.contains(anchor) ? anchor : null;
  const saved: ReturnPosition | undefined = history.state?.tucsMotionReturn;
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
    // Book the pose on screen; a focus/scroll-into-view from the link can move
    // native scrollY before the displayed timeline has followed it.
    const active = ranges.filter(t => t.pinned).map(t => ScrollTrigger.getById(t.id))
      .find(t => t?.isActive);
    if (active?.vars.id) history.replaceState({ ...history.state, tucsMotionReturn: {
      url: location.href, scene: active.vars.id, progress: active.progress,
    } }, "");
  };
  const cancelLanding = () => { landing = null; returnTo = null; };

  let frame = 0, quiet = 0, touches = 0, landingFrame = 0;
  let lastScroll = -Infinity;
  let alive = true, first = true, contentChanged = false, fontChanged = false;
  const refresh = () => {
    frame = 0;
    if (!alive) return;
    const next = readLayout();
    const modeChanged = next.desktop !== layout.desktop || next.narrow !== layout.narrow;
    const widthChanged = next.width !== layout.width;
    const geometryChanged = modeChanged || widthChanged || next.height !== layout.height;
    if (!first && !geometryChanged && !contentChanged && !fontChanged) return;
    if (!first && !layout.desktop && !widthChanged && !modeChanged &&
        (touches || performance.now() - lastScroll < homeMotionPolicy.resizeQuietMs)) {
      waitForQuiet();
      return;
    }

    const restore = !first && !layout.desktop && (geometryChanged || fontChanged)
      ? preserveReadingPosition(sections, ranges) : undefined;
    layout = next;
    const rebuild = first || modeChanged || (widthChanged && !next.desktop)
      ? sections : geometryChanged || fontChanged
        ? measureUnpinned(sections, () => sections.filter(section =>
          (!next.desktop || section.dataset.motion === "services") && needsRebuild(section, fontChanged))) : [];
    contentChanged = fontChanged = false;
    const resetInput = first || modeChanged;
    for (const section of rebuild.slice().reverse()) scenes.get(section)?.context.revert();
    if (resetInput) syncInputMode();
    for (const section of rebuild) mountScene(section);
    syncNativeStages(root, height());

    if (rebuild.length) {
      // Recreated triggers go to the tail of GSAP's list. Put them back in DOM
      // order, including the handoffs that read the preceding pin's range.
      const order = new Map(sections.flatMap(section => scenes.get(section)?.triggers ?? []).map((t, i) => [t, i]));
      ScrollTrigger.sort((a: ScrollTrigger, b: ScrollTrigger) => (order.get(a) ?? -1) - (order.get(b) ?? -1));
    }
    ScrollTrigger.refresh();
    // Keep the last geometry we committed. GSAP also measures internally on
    // orientation change, which must not overwrite the pose we read before it.
    ranges = readSceneRanges();
    if (first && (returnTo || landing)) {
      // Let Next finish restoring its native scroll offset before applying it
      // to the measured pin range on this entry.
      landingFrame = requestAnimationFrame(() => {
        const returning = returnTo && ScrollTrigger.getById(returnTo.scene);
        if (returnTo && returning) {
          restoreScroll(returning.start + (returning.end - returning.start) * returnTo.progress);
        } else if (landing) {
          const target = landing.matches("section[data-motion]") && flowBox(landing).hasAttribute("data-native-stage")
            ? flowBox(landing) : landing;
          target.scrollIntoView({ block: "start", behavior: "instant" });
          ScrollTrigger.update();
        }
        cancelLanding();
      });
    } else if (restore) {
      restoreScroll(restore());
    }
    first = false;
  };
  const queue = () => {
    if (alive && !frame) frame = requestAnimationFrame(() => {
      try {
        refresh();
      } catch (error) {
        cleanup();
        root.dataset.motionState = "unavailable";
        console.warn("TUCS: se mantiene la vista sin motion.", error);
      }
    });
  };
  function waitForQuiet() {
    window.clearTimeout(quiet);
    quiet = window.setTimeout(queue, homeMotionPolicy.resizeQuietMs);
  }
  function scheduleResize() {
    if (!alive) return;
    if (layout.desktop || innerWidth !== layout.width || desktopMedia.matches !== layout.desktop ||
        narrowMedia.matches !== layout.narrow) { queue(); return; }
    waitForQuiet();
  }
  const onFonts = () => { fontChanged = true; scheduleResize(); };
  const onContent = () => { contentChanged = true; queue(); };
  const onTouch = (event: TouchEvent) => { touches = event.touches.length; };
  const onScroll = () => { lastScroll = performance.now(); };
  const touchEvents = ["touchstart", "touchend", "touchcancel"] as const;
  const observer = new ResizeObserver(scheduleResize);

  function cleanup() {
    if (!alive) return;
    alive = false;
    window.clearTimeout(quiet);
    cancelAnimationFrame(frame);
    cancelAnimationFrame(landingFrame);
    observer.disconnect();
    probe.remove();
    desktopMedia.removeEventListener("change", scheduleResize);
    narrowMedia.removeEventListener("change", scheduleResize);
    window.removeEventListener("resize", scheduleResize);
    window.removeEventListener("load", onContent);
    document.fonts.removeEventListener("loadingdone", onFonts);
    root.removeEventListener("toggle", onContent, true);
    document.removeEventListener("click", bookmarkPin, true);
    document.removeEventListener("scroll", onScroll);
    window.removeEventListener("wheel", cancelLanding);
    window.removeEventListener("pointerdown", cancelLanding);
    window.removeEventListener("keydown", cancelLanding);
    touchEvents.forEach(event => window.removeEventListener(event, onTouch));
    [...scenes.values()].reverse().forEach(({ context }) => context.revert());
    stopLenis?.();
    delete root.dataset.cinema;
    ScrollTrigger.config({ autoRefreshEvents: "visibilitychange,DOMContentLoaded,load,resize" });
  }

  try {
    // This is the only ScrollTrigger surface on the site. Replace its generic
    // resize refresh while mounted so mobile geometry has exactly one owner.
    ScrollTrigger.config({ autoRefreshEvents: "none" });
    desktopMedia.addEventListener("change", scheduleResize);
    narrowMedia.addEventListener("change", scheduleResize);
    window.addEventListener("resize", scheduleResize, { passive: true });
    window.addEventListener("load", onContent, { once: true });
    document.fonts.addEventListener("loadingdone", onFonts);
    observer.observe(probe);
    root.addEventListener("toggle", onContent, true);
    document.addEventListener("click", bookmarkPin, true);
    document.addEventListener("scroll", onScroll, { passive: true });
    touchEvents.forEach(event => window.addEventListener(event, onTouch, { passive: true }));
    if (landing || returnTo) {
      window.addEventListener("wheel", cancelLanding, { passive: true, once: true });
      window.addEventListener("pointerdown", cancelLanding, { once: true });
      window.addEventListener("keydown", cancelLanding, { once: true });
    }
    refresh();
    return cleanup;
  } catch (error) {
    cleanup();
    throw error;
  }
}
