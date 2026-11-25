import { ScrollTrigger } from "gsap/ScrollTrigger";
import { homeMotionPolicy } from "./home-motion-policy";

export const sceneTriggerIds = {
  studio: "tucs-stairs",
  services: "tucs-services",
  technology: "tucs-technology",
  process: "tucs-process",
  benefits: "tucs-decision",
} as const;

export function flowBox(section: HTMLElement) {
  const parent = section.parentElement;
  return section.closest<HTMLElement>(".scene-rail") ??
    (parent?.classList.contains("pin-spacer") ? parent : section);
}

export function sceneNeighbor(section: HTMLElement, direction: "nextElementSibling" | "previousElementSibling") {
  const sibling = flowBox(section)[direction];
  return sibling?.matches("section[data-motion]") ? sibling : sibling?.querySelector("section[data-motion]");
}

const nativeDistances = {
  technology: homeMotionPolicy.compactTravel.technology,
  process: homeMotionPolicy.compactTravel.process,
  benefits: homeMotionPolicy.compactTravel.decision,
};
type NativeKind = keyof typeof nativeDistances;

export function stageDistance(kind: NativeKind, height: number) {
  return Math.round(nativeDistances[kind](height));
}

export function mountNativeStage(section: HTMLElement) {
  const rail = flowBox(section);
  rail.setAttribute("data-native-stage", "");
  return () => {
    rail.removeAttribute("data-native-stage");
    rail.style.removeProperty("--scene-travel");
    rail.style.removeProperty("--scene-top");
  };
}

export function syncNativeStages(root: HTMLElement, height: number) {
  const top = document.querySelector("header")?.offsetHeight ?? 0;
  for (const rail of root.querySelectorAll<HTMLElement>(".scene-rail[data-native-stage]")) {
    const distance = nativeDistances[rail.dataset.sceneRail as NativeKind];
    if (!distance) continue;
    rail.style.setProperty("--scene-travel", `${Math.round(distance(height))}px`);
    rail.style.setProperty("--scene-top", `${top}px`);
  }
}

export function compactViewport(root: HTMLElement) {
  const probe = document.createElement("div");
  probe.setAttribute("aria-hidden", "true");
  // Same stable height unit as the stages. Toolbar/keyboard changes in the
  // visual viewport must not shorten a pin or rebuild the timeline mid-gesture.
  probe.style.cssText = "position:fixed;inset:0 auto auto 0;width:0;height:100svh;visibility:hidden;pointer-events:none;font-size:medium";
  root.append(probe);
  return probe;
}

export function measureUnpinned<T>(sections: HTMLElement[], measure: () => T) {
  // ScrollTrigger locks the pin's previous dimensions and padding inline.
  // Uncap the stages together so responsive fit reads can share one layout.
  const properties = ["width", "max-width", "height", "max-height", "padding-top", "padding-right", "padding-bottom", "padding-left"];
  const pinned = sections.filter(section => section.parentElement?.classList.contains("pin-spacer"))
    .map(section => ({ section, style: section.getAttribute("style") }));
  for (const { section } of pinned) properties.forEach(property => section.style.removeProperty(property));
  try {
    return measure();
  } finally {
    for (const { section, style } of pinned) {
      if (style === null) section.removeAttribute("style");
      else section.setAttribute("style", style);
    }
  }
}

export function readSceneRanges() {
  return Object.values(sceneTriggerIds).flatMap(id => {
    const trigger = ScrollTrigger.getById(id);
    const target = trigger?.trigger;
    const section = target?.closest<HTMLElement>("section[data-motion]") ?? target?.querySelector<HTMLElement>("section[data-motion]");
    const pinned = Boolean(trigger?.pin || target?.hasAttribute("data-native-stage"));
    return trigger && section ? [{ id, section, start: trigger.start, end: trigger.end, pinned }] : [];
  });
}

type SceneRange = ReturnType<typeof readSceneRanges>[number];

export function preserveReadingPosition(sections: HTMLElement[], ranges: SceneRange[]) {
  const y = window.scrollY;
  const header = document.querySelector("header")?.offsetHeight ?? 0;
  const max = ScrollTrigger.maxScroll(window);
  if (y < 1 || y >= max - 1) return () => y < 1 ? 0 : ScrollTrigger.maxScroll(window);

  const active = ranges.find(t => y >= t.start && y <= t.end && t.end > t.start);
  const section = active?.section ??
    sections.findLast(el => flowBox(el).getBoundingClientRect().top <= header) ?? sections[0];
  if (!section) return () => y;
  const offset = flowBox(section).getBoundingClientRect().top;
  const fraction = active ? (y - active.start) / (active.end - active.start) : 0;
  return () => {
    const trigger = active && ScrollTrigger.getById(active.id);
    if (trigger) return trigger.start + fraction * (trigger.end - trigger.start);
    return window.scrollY + flowBox(section).getBoundingClientRect().top - offset;
  };
}

export function restoreScroll(top: number) {
  const target = Math.round(Math.max(0, Math.min(top, ScrollTrigger.maxScroll(window))));
  if (Math.abs(window.scrollY - target) >= .5) {
    window.scrollTo({ top: target, behavior: "instant" });
  }
  ScrollTrigger.update();
}
