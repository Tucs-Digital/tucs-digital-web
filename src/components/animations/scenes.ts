import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const headerHeight = () => document.querySelector("header")?.offsetHeight ?? 0;
const pinStart = () => `top ${headerHeight()}px`;
const fits = (el: HTMLElement) => el.offsetHeight <= innerHeight - headerHeight() + 3;
const entry = (el: Element) => ({
  trigger: el, start: "clamp(top 94%)", end: "clamp(center 64%)", scrub: true, invalidateOnRefresh: true,
});

export function heroScene(hero: HTMLElement, desktop: boolean) {
  const title = hero.querySelector("h1")!;
  const art = hero.querySelector(".hero-stage")!;
  const split = SplitText.create(title, { type: "words", tag: "span", wordsClass: "hero-word", aria: "auto" });
  const intro = gsap.timeline({ defaults: { ease: "power3.out" } })
    .from(split.words, { yPercent: desktop ? 60 : 30, rotationX: -35, opacity: .2, duration: .62, stagger: .065 })
    .from(hero.querySelector(".hero-description"), { y: 14, opacity: .6, duration: .45 }, .25)
    .from(hero.querySelectorAll(".hero-actions a"), { y: 12, scale: .96, duration: .4, stagger: .08 }, .38);
  const float = gsap.to(art.querySelector("img"), {
    y: desktop ? -9 : -3, rotationZ: -.7, yoyo: true, repeat: 1, duration: 2.1, ease: "sine.inOut",
  });
  ScrollTrigger.create({ trigger: hero, onToggle: ({ isActive }) => float.paused(!isActive) });
  gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: {
    id: "tucs-hero", trigger: hero, start: "top top", end: "bottom top", scrub: true,
  } }).to(art, { yPercent: desktop ? 18 : 7, xPercent: desktop ? -9 : -3, rotationY: desktop ? -12 : 0, scale: desktop ? .83 : .94 }, 0)
    .to(hero.querySelector(".hero-copy"), { yPercent: desktop ? -16 : -6, scale: .98, transformOrigin: "left center" }, 0)
    .to(hero.querySelector(".stage-orbit"), { scale: 1.2, rotation: -17 }, 0);
  // Back/forward navigation and anchor landings should never replay a hidden intro.
  const finishIntro = () => intro.progress(1);
  if (hero.getBoundingClientRect().bottom < headerHeight() || document.activeElement?.closest(".hero-actions")) finishIntro();
  hero.addEventListener("focusin", finishIntro);
  return () => { hero.removeEventListener("focusin", finishIntro); split.revert(); };
}

export function stairsScene(section: HTMLElement, desktop: boolean) {
  const panels = section.querySelectorAll(".stair-curtain i");
  if (!panels.length) return;
  const pin = desktop && fits(section);
  if (pin) section.dataset.stairPin = "";
  // The cover only changes when all five pieces of the panorama meet.
  const rise = .62, stagger = .095, joined = rise + stagger * (panels.length - 1);
  const tl = gsap.timeline({ scrollTrigger: {
    id: "tucs-stairs", trigger: section, pin, start: pin ? pinStart : "top 82%",
    end: pin ? () => `+=${Math.round(Math.min(innerHeight * .52, 470))}` : "bottom 60%", scrub: true, invalidateOnRefresh: true,
  } }).fromTo(panels, { yPercent: 101, y: 0 }, {
    yPercent: 0, stagger, duration: rise, ease: "power1.inOut",
  }).to(panels, { yPercent: -101, stagger: .08, duration: .7, ease: "power1.inOut" }, joined)
    .from(section.querySelector(".plate-front"), { rotation: -12, scale: .955, duration: .74 }, joined + .14);
  if (pin) {
    tl.to(section.querySelector(".stair-cover .shell"), { yPercent: -12, scale: .98, transformOrigin: "left", duration: joined, ease: "sine.inOut" }, 0)
      .set(section.querySelector(".stair-cover"), { autoAlpha: 0 }, joined)
      .from(section.querySelector(".section-heading"), { y: 16, duration: .78, ease: "power2.out" }, joined);
  }
}

export function servicesScene(section: HTMLElement, desktop: boolean) {
  const cards = Array.from(section.querySelectorAll<HTMLElement>(".feature-card"));
  if (!cards.length) return;
  if (desktop && cards.length > 1) section.dataset.stack = "pinned";
  if (!section.hasAttribute("data-stack") || !fits(section)) {
    delete section.dataset.stack;
    for (const [i, card] of cards.entries()) gsap.from(card, {
      x: i % 2 ? 8 : -8, y: 24, rotationX: 8, scale: .975, ease: "none", scrollTrigger: entry(card),
    });
    return;
  }
  const marks = [...section.querySelectorAll(".stack-marks i")];
  const titles = [...section.querySelectorAll(".stack-titles > span")];
  const handoffs = [0];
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
    last = current;
  };
  mark(0);
  const tl = gsap.timeline({ scrollTrigger: {
    id: "tucs-services", trigger: section, start: pinStart, pin: true, scrub: true, invalidateOnRefresh: true,
    end: () => `+=${(cards.length - 1) * Math.min(innerHeight * .36, 315)}`,
    // Refresh temporarily seeks to zero and restores with callbacks suppressed.
    // Sync the caption from the measured position even when there is no next wheel event.
    onRefresh: self => mark(self.progress * (self.animation?.duration() ?? 0)),
  } });
  cards.forEach((card, i) => {
    if (i) {
      const at = (i - 1) + .08;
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
    }
  });
  tl.eventCallback("onUpdate", () => mark(tl.time()));
  return () => [...marks, ...titles].forEach(el => el.classList.remove("past", "current"));
}

export function pricingScene(section: HTMLElement, desktop: boolean) {
  const cards = section.querySelectorAll(".plan-card");
  if (!cards.length) return;
  gsap.from(cards, {
    transformPerspective: 1000, rotationY: (i) => desktop ? (i - (cards.length - 1) / 2) * 9 : 0,
    y: (i) => 22 + i * 8, scale: .975, stagger: .14, ease: "power2.out", scrollTrigger: entry(section),
  });
}

export function portfolioScene(section: HTMLElement, desktop: boolean) {
  const windowEl = section.querySelector<HTMLElement>(".work-window");
  const track = windowEl?.querySelector<HTMLElement>(".work-grid");
  if (!desktop || !windowEl || !track || track.children.length < 2) return;
  const travel = () => Math.max(0, track.scrollWidth - windowEl.clientWidth);
  if (travel() < 2) return;
  section.dataset.gallery = "";
  if (!fits(section)) { delete section.dataset.gallery; return; }
  gsap.to(track, { x: () => -travel(), ease: "none", scrollTrigger: {
    id: "tucs-gallery", trigger: section, pin: true, start: pinStart, end: () => `+=${travel()}`,
    scrub: true, invalidateOnRefresh: true,
  } });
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

export function contactScene(section: HTMLElement) {
  const form = section.querySelector("form");
  if (!form) return;
  const tl = gsap.timeline({ defaults: { ease: "power2.out" }, scrollTrigger: {
    id: "tucs-contact", ...entry(section),
  } }).from(section.querySelector(".section-heading"), { y: 35, scale: .97, transformOrigin: "left bottom" }, 0)
    .from(form, { y: 42, rotationX: 6, transformOrigin: "center bottom" }, .12)
    .from(form.querySelectorAll("label,select,textarea,button"), { y: 8, stagger: .06 }, .21);
  // A direct anchor or keyboard focus wins over the reveal.
  const settle = () => { tl.scrollTrigger?.kill(false); tl.progress(1); };
  form.addEventListener("focusin", settle, { once: true });
  return () => form.removeEventListener("focusin", settle);
}
