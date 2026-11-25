import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";

/** The stage measures input; transforms only touch their own nested layers. */
export function heroScene(hero: HTMLElement, desktop: boolean) {
  const lines = gsap.utils.toArray<HTMLElement>(".hero-line", hero);
  const copy = hero.querySelector(".hero-copy");
  const inputPlane = hero.querySelector<HTMLElement>(".hero-inner");
  const stage = hero.querySelector<HTMLElement>(".hero-stage");
  const travel = stage?.querySelector(".hero-art-scroll");
  const arrival = stage?.querySelector(".hero-art-entry");
  const ambient = stage?.querySelector(".hero-art-float");
  const angle = stage?.querySelector(".hero-art-tilt");
  const reflection = stage?.querySelector(".hero-art-reflection");
  const beam = reflection?.querySelector("i");
  const orbit = stage?.querySelector(".stage-orbit");
  const edge = hero.querySelector(".hero-handoff");
  if (!lines.length || !copy || !inputPlane || !stage || !travel || !arrival || !ambient || !angle || !reflection || !beam || !orbit || !edge) return;

  // Mask the authored rows, not measured browser line boxes. The explicit h1
  // name is stable during splitting, reflow, and without JavaScript.
  const splits = lines.map(line => SplitText.create(line, { type: "words", tag: "span", wordsClass: "hero-word", aria: "hidden" }));
  const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
  splits.forEach(({ words }, i) => {
    const accent = lines[i].classList.contains("hero-line-accent");
    const launch = lines[i].classList.contains("hero-line-launch");
    intro.fromTo(words, {
      yPercent: accent ? 118 : 102, rotationX: desktop ? -63 : -49, z: accent ? -105 : -62, opacity: .36,
    }, {
      yPercent: 0, rotationX: 0, z: 0, opacity: 1, stagger: .07, duration: accent ? .65 : .54,
    }, i === 0 ? .02 : i * .13 + (accent ? .11 : 0));
    if (launch) intro.addLabel("launch", i * .13 + .06 + Math.max(0, words.length - 1) * .07);
  });
  const launch = intro.labels.launch ?? .24;
  intro.fromTo(arrival, { xPercent: desktop ? 9 : 3, yPercent: 14, z: -138,
    rotationX: desktop ? 13 : 12, rotationY: desktop ? 15 : 9, scale: desktop ? .91 : .88, opacity: .72 },
  { xPercent: 0, yPercent: 0, z: 0, rotationX: 0, rotationY: 0, scale: 1, opacity: 1, duration: .9 }, launch)
    .fromTo(beam, { xPercent: 91 }, { xPercent: -86, duration: .76, ease: "power2.inOut" }, launch + .1)
    .fromTo(reflection, { opacity: .78 }, { opacity: 0, duration: .55, ease: "power2.in" }, launch + .33)
    .from(hero.querySelector(".hero-description"), { y: 12, opacity: .65, duration: .36 }, .43)
    .from(hero.querySelectorAll(".hero-actions a"), { y: 8, opacity: .8, duration: .32, stagger: .055 }, .47);

  const float = gsap.to(ambient, {
    y: desktop ? -8 : -4, rotationZ: desktop ? -.8 : -.55,
    ease: "sine.inOut", duration: 1.7, repeat: 1, yoyo: true, paused: true,
  });
  let inView = hero.getBoundingClientRect().bottom > 0;
  const syncAmbient = () => float.paused(!inView || document.hidden);
  syncAmbient();

  let bounds: DOMRect | null = null;
  gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: {
    id: "tucs-hero", trigger: hero, start: "top top", end: "bottom top", scrub: true,
    onUpdate: () => { bounds = null; },
  } }).to(travel, {
    xPercent: desktop ? -6 : -2, yPercent: desktop ? 22 : 13, z: desktop ? -156 : -112,
    rotationX: desktop ? 8 : 11, rotationY: desktop ? -13 : -14, scale: desktop ? .9 : .94,
  }, 0)
    .to(copy, { yPercent: desktop ? -11 : -5, transformOrigin: "left center" }, 0)
    .to(orbit, { scale: desktop ? 1.2 : 1.12, rotation: -37 }, 0)
    .fromTo(edge, { scaleX: .26, opacity: .24 }, { scaleX: 1, opacity: .86, duration: .28, ease: "power2.in" }, .22);

  const xTilt = gsap.quickTo(angle, "rotationX", { duration: .45, ease: "power3.out" });
  const yTilt = gsap.quickTo(angle, "rotationY", { duration: .45, ease: "power3.out" });
  const settle = () => { xTilt(0); yTilt(0); };
  const clamp = gsap.utils.clamp(-1, 1);
  const point = (event: PointerEvent) => {
    if (!desktop || event.pointerType !== "mouse" || event.buttons !== 0) return;
    // The untransformed grid includes the art and the controls. Moving across
    // the copy/CTA boundary never resets the tilt or moves the hitboxes.
    bounds ??= inputPlane.getBoundingClientRect();
    xTilt(-9 * clamp(2 * (event.clientY - bounds.top) / bounds.height - 1));
    yTilt(14 * clamp(2 * (event.clientX - bounds.left) / bounds.width - 1));
  };
  const enter = () => { bounds = null; };
  const leave = () => { bounds = null; settle(); };
  let finger: number | null = null;
  const press = (event: PointerEvent) => {
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    finger = event.pointerId;
    xTilt(4.5);
    yTilt(-4);
  };
  const release = (event: PointerEvent) => {
    if (event.pointerId !== finger) return;
    finger = null;
    settle();
  };
  const observation = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncAmbient();
    if (!inView) { finger = null; settle(); }
  });
  observation.observe(hero);

  // Focus and direct landings must not wait for the intro.
  const finishIntro = () => { intro.progress(1).pause(); };
  const focus = (event: FocusEvent) => {
    finishIntro();
    if (event.target instanceof HTMLElement && event.target.matches(":focus-visible")) leave();
  };
  if (location.hash && location.hash !== `#${hero.id}` ||
    hero.getBoundingClientRect().bottom < (document.querySelector("header")?.offsetHeight ?? 0) ||
    copy.contains(document.activeElement)) finishIntro();
  hero.addEventListener("focusin", focus);
  inputPlane.addEventListener("pointerenter", enter);
  inputPlane.addEventListener("pointermove", point, { passive: true });
  inputPlane.addEventListener("pointerleave", leave);
  stage.addEventListener("pointerdown", press, { passive: true });
  stage.addEventListener("pointerup", release, { passive: true });
  stage.addEventListener("pointercancel", release, { passive: true });
  document.addEventListener("visibilitychange", syncAmbient);

  return () => {
    observation.disconnect();
    document.removeEventListener("visibilitychange", syncAmbient);
    inputPlane.removeEventListener("pointerenter", enter);
    inputPlane.removeEventListener("pointermove", point);
    inputPlane.removeEventListener("pointerleave", leave);
    stage.removeEventListener("pointerdown", press);
    stage.removeEventListener("pointerup", release);
    stage.removeEventListener("pointercancel", release);
    hero.removeEventListener("focusin", focus);
    splits.forEach(split => split.revert());
  };
}
