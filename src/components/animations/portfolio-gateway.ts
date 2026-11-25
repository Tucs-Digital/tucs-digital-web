import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function portfolioGateway(section: HTMLElement, desktop: boolean, narrow: boolean) {
  const gate = section.querySelector<HTMLElement>(".portfolio-gateway");
  if (!gate) return;
  const track = gate.querySelector<HTMLElement>(".gateway-works");
  const works = Array.from(track?.querySelectorAll<HTMLElement>(".gateway-work") ?? []);
  const ingress = gate.querySelector(".gateway-ingress");
  const egress = gate.querySelector(".gateway-egress");
  const recess = gate.querySelector(".gateway-recess");
  const camera = gate.querySelector(".gateway-camera");
  const near = gate.querySelector(".gateway-folio-near");
  const far = gate.querySelector(".gateway-folio-far");
  const reveal = gate.querySelector(".gateway-reveal");
  const scenery = gate.querySelector(".gateway-scenery");
  if (!ingress || !egress || !recess || !camera || !near || !far || !scenery) return;
  const hasPricing = section.previousElementSibling?.matches(".section-pricing");
  const lab = section.nextElementSibling?.matches(".section-technology")
    ? section.nextElementSibling.querySelector<HTMLElement>(".tech-bench") : null;
  section.dataset.gatewayReady = "";
  const closedCamera = {
    transformPerspective: narrow ? 680 : 990, z: narrow ? -190 : -280, scale: .89,
    rotationX: narrow ? 22 : 13, rotationY: narrow ? -10 : 20,
  };
  const closedRecess = narrow ? "inset(47% 8% 46% 8%)" : "inset(8% 46% 8% 44%)";
  const closedNear = { xPercent: narrow ? 0 : 14, yPercent: narrow ? 20 : 6, z: 32, rotationX: 0, rotationY: 0 };
  const closedFar = { xPercent: narrow ? 0 : -19, yPercent: narrow ? -19 : -5, z: 5, rotationX: 0, rotationY: 0 };
  // Establish the closed pose before the first trigger and when reversing past it.
  gsap.set(camera, closedCamera);
  gsap.set(recess, { clipPath: closedRecess });
  gsap.set(near, closedNear);
  gsap.set(far, closedFar);
  gsap.set([ingress, egress], { opacity: 0 });
  const closedCopy = { clipPath: "inset(0% 0% 100% 0%)", y: narrow ? 18 : 24 };
  if (reveal) gsap.set(reveal, closedCopy);
  const entrance = gsap.timeline({ scrollTrigger: {
    id: "tucs-gateway-in", trigger: gate, start: "top 108%", end: "top 39%", scrub: .24,
  } });
  entrance
    .fromTo(camera, closedCamera,
      { z: 34, scale: 1.09, rotationX: 0, rotationY: 0, duration: .86, ease: "power2.inOut" }, 0)
    .fromTo(recess, { clipPath: closedRecess },
      { clipPath: "inset(0% 0% 0% 0%)", duration: .74, ease: "power2.inOut" }, .03)
    .fromTo(near, closedNear,
      {
        xPercent: narrow ? 0 : -51, yPercent: narrow ? -43 : 7, z: 82,
        rotationX: narrow ? -56 : 11, rotationY: narrow ? 0 : 49, duration: .74, ease: "power2.inOut",
        transformOrigin: narrow ? "50% 4%" : "7% 50%",
      }, .12)
    .fromTo(far, closedFar,
      {
        xPercent: narrow ? 0 : 44, yPercent: narrow ? 41 : -8, z: -52,
        rotationX: narrow ? 43 : -9, rotationY: narrow ? 0 : -47, duration: .71, ease: "power2.inOut",
        transformOrigin: narrow ? "50% 96%" : "93% 50%",
      }, .18);
  if (hasPricing) {
    entrance.fromTo(ingress, {
      yPercent: narrow ? -152 : -206, scaleX: .78, scaleY: 1.35, rotationX: 0, opacity: 0,
    }, { yPercent: -37, scaleX: 1.12, scaleY: .26, opacity: .28, duration: .72, ease: "power2.inOut" }, 0);
  }
  if (reveal) {
    entrance.fromTo(reveal, closedCopy,
      { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: .44, ease: "power2.out" }, .46);
  }
  if (works.length) {
    const faces = works.map(work => work.querySelector(".gateway-work-face"));
    entrance.fromTo(faces, {
      transformPerspective: 800, z: -95, rotationX: narrow ? 22 : -11,
    }, { z: 0, rotationX: 0, duration: .55, ease: "power2.out" }, .35);
  }
  // The recess closes into a projected seam pointing at the lab, not a second overlay on its content.
  const exit = gsap.timeline({ scrollTrigger: {
    id: "tucs-gateway-out", trigger: gate, start: "bottom 75%", end: "bottom 22%",
    scrub: .26, invalidateOnRefresh: true,
  } });
  exit.fromTo(scenery, { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" }, {
    clipPath: "polygon(0% 0%, 100% 0%, 80% 96%, 20% 96%)", duration: .72, ease: "power2.inOut",
  }, 0);
  if (lab) {
    exit.fromTo(egress, { transformPerspective: 640, yPercent: -28, z: -100, scaleX: .78, scaleY: .06, opacity: 0 }, {
      x: () => narrow ? 0 : (lab.getBoundingClientRect().left + lab.offsetWidth / 2 -
        (gate.getBoundingClientRect().left + gate.offsetWidth / 2)) * .4,
      yPercent: 127, z: 0, scaleX: narrow ? .73 : 1.15, scaleY: .96, rotationX: -30, opacity: .87,
      duration: .87, ease: "power2.inOut",
    }, 0);
  }

  // FLIP owns the tiles' 2D packing on desktop. The nested faces own optical depth.
  let active = true;
  let packing: gsap.Context | undefined;
  let observer: ResizeObserver | undefined;
  let frame = 0;
  if (desktop && track && works.length > 1) {
    void import("gsap/Flip").then(({ Flip }) => {
      if (!active) return;
      gsap.registerPlugin(Flip);
      let width = 0;
      const rebuild = () => {
        if (!active || track.clientWidth === width) return;
        width = track.clientWidth;
        packing?.revert();
        packing = gsap.context(() => {
          section.dataset.gatewayBento = "";
          track.dataset.gatewayPacking = "";
          const packed = Flip.getState(works);
          delete track.dataset.gatewayPacking;
          const flip = Flip.from(packed, { duration: 1, scale: true, ease: "none", paused: true });
          ScrollTrigger.create({
            id: "tucs-gateway-bento", trigger: track, start: "top 93%", end: "top 36%",
            scrub: .24, animation: flip,
          });
          return () => { delete section.dataset.gatewayBento; };
        }, section);
        ScrollTrigger.refresh();
      };
      rebuild();
      observer = new ResizeObserver(() => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(rebuild);
      });
      observer.observe(track);
    }).catch(() => {
      // The editorial grid and its links remain usable if the optional plugin cannot load.
    });
  }
  return () => {
    active = false;
    cancelAnimationFrame(frame);
    observer?.disconnect();
    packing?.revert();
    delete section.dataset.gatewayReady;
  };
}
