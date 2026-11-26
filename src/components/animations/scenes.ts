import { gsap } from "gsap";
import { flowBox, mountNativeStage, restoreScroll } from "./home-geometry";
import { homeMotionPolicy } from "./home-motion-policy";

const headerHeight = () => document.querySelector("header")?.offsetHeight ?? 0;
const pinStart = () => `top ${headerHeight()}px`;
const fits = (el: HTMLElement, height: number) => el.offsetHeight <= height - headerHeight() + 3;
const entry = (el: Element) => ({
  trigger: el, start: "clamp(top 94%)", end: "clamp(center 64%)", scrub: true, invalidateOnRefresh: true,
});

export const stairsFit = fits;

export function stairsScene(section: HTMLElement, { desktop, stairRoom, height }: { desktop: boolean; stairRoom: boolean; height: () => number }) {
  const panels = section.querySelectorAll(".stair-curtain i");
  if (!panels.length) return;
  const pin = (desktop || stairRoom) && fits(section, height());
  if (pin) section.dataset.stairPin = "";
  // The cover only changes when all five pieces of the panorama meet.
  const rise = .62, stagger = .095, joined = rise + stagger * (panels.length - 1);
  const tl = gsap.timeline({ scrollTrigger: {
    id: "tucs-stairs", trigger: section, pin, start: pin ? pinStart : desktop ? "top 82%" : "top 96%",
    end: pin ? () => `+=${Math.round(desktop ? Math.min(height() * .52, 470) : homeMotionPolicy.compactTravel.stairs(height()))}` : desktop ? "bottom 60%" : "bottom 38%",
    // Keep the touch stage in its containing block when the pin engages/releases.
    ...(!desktop && pin && { pinType: "transform" as const }),
    scrub: true, invalidateOnRefresh: true,
  } }).fromTo(panels, { yPercent: 101, y: 0 }, {
    yPercent: 0, stagger, duration: rise, ease: "power1.inOut",
  }).to(panels, { yPercent: -101, stagger: .08, duration: .7, ease: "power1.inOut" }, joined)
    .from(section.querySelector(".studio-sculpture-drift"), { rotation: -12, scale: .955, duration: .74 }, joined + .14);
  if (pin || !desktop) {
    tl.to(section.querySelector(".stair-cover .shell"), { yPercent: -12, scale: .98, transformOrigin: "left", duration: joined, ease: "sine.inOut" }, 0)
      .set(section.querySelector(".stair-cover"), { autoAlpha: 0 }, joined)
      .from(section.querySelector(".section-heading"), { y: 16, duration: .78, ease: "power2.out" }, joined);
  }
}

export function servicesScene(section: HTMLElement, desktop: boolean, height: () => number) {
  const cards = Array.from(section.querySelectorAll<HTMLElement>(".feature-card"));
  if (!cards.length) return;
  if (cards.length === 1) {
    for (const [i, card] of cards.entries()) {
      gsap.from(card, { x: i % 2 ? 8 : -8, y: 24, rotationX: 8, scale: .975, ease: "none", scrollTrigger: entry(card) });
    }
    return;
  }
  section.dataset.stack = "pinned";
  const marks = [...section.querySelectorAll(".stack-marks i")];
  const titles = [...section.querySelectorAll(".stack-titles > span")];
  const action = section.querySelector<HTMLAnchorElement>("[data-service-action]");
  const index = section.querySelector<HTMLElement>(".stack-index");
  const deck = section.querySelector<HTMLElement>(".feature-grid");
  const frameElement = section.closest<HTMLElement>(".services-window");
  const rail = flowBox(section);
  const distance = () => desktop ? Math.min(height() * .36, 315) : homeMotionPolicy.compactTravel.serviceCard(height());
  // On a short viewport only the reading window is sticky: the stage inside
  // keeps its original layout and travels enough to expose the full content.
  const passage = !fits(section, height()) && frameElement && index && deck && rail !== section
    ? servicesPassage(section, index, deck, height(), distance()) : null;
  let releaseRail: (() => void) | undefined;
  if (passage) {
    releaseRail = mountNativeStage(section);
    rail.dataset.servicesWindowed = "";
    rail.style.setProperty("--scene-top", `${headerHeight()}px`);
    rail.style.setProperty("--services-window-height", `${passage.height}px`);
    rail.style.setProperty("--scene-travel", `${passage.distance(cards.length)}px`);
  }
  const targets = cards.map(card => card.querySelector<HTMLAnchorElement>(".service-card-cta"));
  const syncAction = (index: number) => {
    const target = targets[index];
    if (!action || !target) return;
    const href = target.getAttribute("href");
    const label = target.getAttribute("aria-label");
    if (href && label) { action.setAttribute("href", href); action.setAttribute("aria-label", label); }
  };
  const handoffs = [0];
  const reading = [passage?.lead ?? 0];
  let last = -1;
  const mark = (time: number) => {
    // Use the incoming card's actual handoff time, also when seeking backwards.
    const current = handoffs.findLastIndex(start => time >= start);
    if (current === last) return;
    marks.forEach((el, i) => {
      el.classList.toggle("past", i < current);
      el.classList.toggle("current", i === current);
    });
    titles.forEach((el, i) => el.classList.toggle("current", i === current));
    syncAction(current);
    last = current;
  };
  mark(0);
  const tl = gsap.timeline({ scrollTrigger: {
    id: "tucs-services", trigger: passage ? rail : section, start: pinStart, pin: !passage, scrub: true, invalidateOnRefresh: true,
    ...(!desktop && !passage && { pinType: "transform" as const }),
    end: () => `+=${passage ? passage.distance(cards.length) : (cards.length - 1) * distance()}`,
    // Refresh temporarily seeks to zero and restores with callbacks suppressed.
    // Sync the caption from the measured position even when there is no next wheel event.
    onRefresh: self => mark(self.progress * (self.animation?.duration() ?? 0)),
  } });
  let cursor = 0;
  if (passage) {
    tl.to(section, { y: -passage.front, duration: passage.lead, ease: "none" }, 0);
    cursor = passage.lead;
    if (passage.read) tl.to(section, { y: -passage.back, duration: passage.read, ease: "none" }, cursor);
    cursor += passage.read;
  }
  cards.forEach((card, i) => {
    if (i) {
      const at = cursor + .08;
      handoffs.push(at + .46);
      // La tarjeta entrante es opaca. Una tarjeta invisible no debe interceptar el puntero.
      gsap.set(card, { opacity: 0, pointerEvents: "none" });
      tl.set(card, { opacity: 1, pointerEvents: "auto" }, at).fromTo(card, {
        xPercent: 5, yPercent: 120, z: -52, rotationX: 8, rotationY: -3, rotationZ: 2, scale: .96,
      }, { xPercent: 0, yPercent: 0, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, scale: 1, duration: .78, ease: "power2.inOut" }, at);
      tl.to(cards.slice(0, i), {
        x: n => Math.min(i - n, 3) * 11, y: n => -Math.min(i - n, 3) * 18,
        z: n => -Math.min(i - n, 3) * 15, scale: n => 1 - Math.min(i - n, 3) * .025,
        rotationX: -3, rotationZ: n => Math.min(i - n, 3) * -.9, duration: .74, ease: "power2.inOut",
      }, at);
      if (passage?.read) tl.to(section, { y: -passage.front, duration: .78, ease: "power2.inOut" }, at);
      cursor += 1;
      reading.push(cursor);
      if (passage?.read) {
        tl.to(section, { y: -passage.back, duration: passage.read, ease: "none" }, cursor);
        cursor += passage.read;
      }
    }
  });
  if (passage) {
    tl.to(section, { y: -passage.overflow, duration: passage.exit, ease: "none" }, cursor);
  }
  tl.eventCallback("onUpdate", () => mark(tl.time()));
  const revealFocus = (event: FocusEvent) => {
    const target = event.target;
    if (!passage || !frameElement || !tl.scrollTrigger || !(target instanceof HTMLElement) || !target.matches(":focus-visible")) return;
    const frame = frameElement.getBoundingClientRect(), box = target.getBoundingClientRect();
    if (box.top >= Math.max(frame.top, headerHeight()) && box.bottom <= Math.min(frame.bottom, innerHeight)) return;
    const { start, end } = tl.scrollTrigger;
    restoreScroll(start + (end - start) * (reading[Math.max(last, 0)] / tl.duration()));
  };
  if (passage) index?.addEventListener("focusin", revealFocus);
  return () => {
    delete section.dataset.stack;
    if (passage) {
      index?.removeEventListener("focusin", revealFocus);
      delete rail.dataset.servicesWindowed;
      rail.style.removeProperty("--services-window-height");
      releaseRail?.();
    }
    [...marks, ...titles].forEach(el => el.classList.remove("past", "current"));
    syncAction(0);
  };
}

export const servicesStackFits = fits;

function servicesPassage(section: HTMLElement, index: HTMLElement, deck: HTMLElement, viewport: number, step: number) {
  const height = Math.max(1, viewport - headerHeight());
  const overflow = Math.max(0, section.offsetHeight - height);
  const top = section.getBoundingClientRect().top;
  const indexBox = index.getBoundingClientRect(), deckBox = deck.getBoundingClientRect();
  const deckEnd = deckBox.bottom - parseFloat(getComputedStyle(deck).paddingBottom);
  const back = gsap.utils.clamp(0, overflow, Math.max(indexBox.bottom, deckEnd) - top - height + 10);
  const front = gsap.utils.clamp(0, back, Math.min(indexBox.top, deckBox.top) - top - 10);
  const lead = Math.max(.04, front / step);
  const read = (back - front) / step;
  const exit = Math.max(.04, (overflow - back) / step);
  return { height, overflow, front, back, lead, read, exit,
    distance: (cards: number) => Math.round(step * (cards - 1 + lead + cards * read + exit)) };
}

export function processScene(section: HTMLElement, narrow: boolean) {
  const steps = Array.from(section.querySelectorAll(".process-track li"));
  if (!steps.length) return;
  const axis = narrow ? "scaleY" : "scaleX";
  let previous = -1;
  const sequence = gsap.timeline({ scrollTrigger: {
    id: "tucs-process", trigger: section, start: "clamp(top 76%)", end: "clamp(bottom 42%)", scrub: true,
    onUpdate: ({ progress }) => {
      const index = Math.min(steps.length - 1, Math.floor(progress * steps.length));
      if (index === previous) return;
      steps.forEach((step, i) => step.classList.toggle("step-lit", i <= index));
      previous = index;
    },
  } });
  sequence.fromTo(section.querySelector(".process-rail i"), { [axis]: 0 }, { [axis]: 1, duration: 1, ease: "none" }, 0)
    .from(steps.map(step => step.querySelector("svg")), { y: 6, scale: .84, stagger: { amount: .78 }, duration: .22 }, 0);
  return () => steps.forEach(step => step.classList.remove("step-lit"));
}
