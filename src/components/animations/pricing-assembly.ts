import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function pricingAssembly(section: HTMLElement, desktop: boolean, narrow: boolean) {
  const frame = section.querySelector(".pricing-assembly");
  const bed = frame?.querySelector(".pricing-bed");
  const grid = frame?.querySelector(".plan-grid");
  const transfer = frame?.querySelector<HTMLElement>(".pricing-transfer");
  const cards = Array.from(frame?.querySelectorAll(".plan-card") ?? []);
  if (!frame || !bed || !grid || !transfer || !cards.length) return;
  // Match the layout breakpoint, not the height/pointer requirements for pins.
  const columns = !narrow;

  // Match the cinematic home regardless of the OS preference. Only decoration
  // moves; the reading plane and links remain in flow without a pin.
  const motion = gsap.context(() => {
    section.dataset.pricingAssembly = "";
    const stocks = frame.querySelectorAll(".plan-stock");
    const indices = frame.querySelectorAll(".plan-index .micro");
    const quotes = frame.querySelectorAll(".plan-heading .quote");
    const services = ScrollTrigger.getById("tucs-services");
    const previous = section.previousElementSibling;
    const offset = (i: number) => cards.length === 1 ? 0 : (i / (cards.length - 1) - .5) * 2;

    if (columns) {
      // Only the substrate and its plates move in depth; comparison copy stays on the reading plane.
      gsap.timeline({ scrollTrigger: {
        id: "tucs-pricing-assembly", trigger: section,
        start: desktop && services?.pin && services.trigger && previous?.contains(services.trigger)
          ? () => services.end - innerHeight * .04 : "top 98%",
        // Keep the docking visible after the plates enter the viewport and
        // let the playhead catch up smoothly after a fast wheel gesture.
        endTrigger: grid, end: "top 25%", scrub: .32,
      } })
        .fromTo(bed, { xPercent: 9, yPercent: -33, z: -400, rotationX: 48, rotationY: -13, scaleX: .53 },
          { xPercent: 0, yPercent: 0, z: 0, rotationX: 0, rotationY: 0, scaleX: 1, duration: .87, ease: "power2.inOut" }, 0)
        .fromTo(stocks, {
          xPercent: i => offset(i) * 39, yPercent: i => 31 - Math.abs(offset(i)) * 47, z: i => -145 - Math.abs(offset(i)) * 125,
          transformPerspective: 840, rotationX: i => 44 - Math.abs(offset(i)) * 54, rotationY: i => -offset(i) * 53, scaleX: .72,
        }, {
          xPercent: 0, yPercent: 0, z: 0, rotationX: 0, rotationY: 0, scaleX: 1, duration: .74, ease: "power2.inOut",
        }, .26)
        .fromTo(indices, { yPercent: 110 }, { yPercent: 0, duration: .25, ease: "power2.out" }, .58)
        .fromTo(quotes, { x: 12 }, { x: 0, duration: .35, ease: "power2.out" }, .65);
    } else {
      // In a single column, each plate connects to the same spine as it enters the viewport.
      cards.forEach((card, i) => {
        gsap.timeline({ scrollTrigger: {
          id: `tucs-pricing-plate-${i}`, trigger: card, start: "top 100%", end: "top 55%", scrub: .24,
        } })
          .fromTo(stocks[i], { transformPerspective: 650, xPercent: 22, z: -95, rotationY: -33, scaleX: .74 },
            { xPercent: 0, z: 0, rotationY: 0, scaleX: 1, duration: .8, ease: "power2.out" }, 0)
          .fromTo(indices[i], { yPercent: 110 }, { yPercent: 0, duration: .36, ease: "power2.out" }, .42)
          .fromTo(quotes[i], { x: 8 }, { x: 0, duration: .36 }, .37);
      });
    }

    const archive = section.nextElementSibling?.matches(".section-projects")
      ? section.nextElementSibling.querySelector(".archive-plate, .work-window") : null;
    if (archive) {
      gsap.fromTo(transfer, { opacity: 0, rotationX: 0, scaleX: 1, scaleY: 1, x: 0 }, {
        opacity: 1, rotationX: -55, scaleX: columns ? .36 : .82, scaleY: columns ? 19 : 5,
        x: () => columns ? archive.getBoundingClientRect().left + archive.clientWidth / 2 -
          (frame.getBoundingClientRect().left + frame.clientWidth / 2) : 0,
        ease: "power2.inOut", scrollTrigger: {
          id: "tucs-pricing-transfer", trigger: section, start: "bottom 90%", end: "bottom 48%",
          scrub: true, invalidateOnRefresh: true,
        },
      });
    }
    return () => { delete section.dataset.pricingAssembly; };
  }, section);
  return () => motion.revert();
}
