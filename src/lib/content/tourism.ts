export const servicesHeading = {
  label: "Servicios",
  title: "Qué podemos hacer",
  accent: "por tu negocio",
  text: "Desarrollamos plataformas para agencias de viajes, sitios web, tiendas online y sistemas de gestión. También te acompañamos con diseño, marketing y publicidad.",
} as const;

export const tourism = {
  serviceId: "turismo",
  heading: "Tu agencia de viajes, con su propia plataforma",
  offerLabel: "Oferta de Viajes y Turismo",
  plansTitle: "Planes para agencias de viajes",
  plansIntro: "Elegí cómo querés atender y vender online. Los tres planes incluyen web adaptable a celulares y panel autoadministrable, con pago único y sin costos mensuales, según la oferta publicada.",
  plansIntroPartial: "Compará las modalidades disponibles y revisá qué incluye cada plan para tu agencia.",
} as const;

export const tourismOfferDefaults = {
  planSlugs: ["turismo-start", "turismo-medium", "turismo-pro"],
  sharedTerm: "Pago único y sin costos mensuales, según la oferta publicada",
} as const;

// The home keeps its own copy and offer behavior independently of an individual ficha.
export function tourismOfferIntro(plans: readonly PublishedPlan[]) {
  const ids = new Set<string>(tourismOfferDefaults.planSlugs);
  return plans.length === ids.size && plans.every(plan =>
    plan.serviceSlug === tourism.serviceId && ids.has(plan.id) && plan.inclusions.includes(tourismOfferDefaults.sharedTerm))
    ? tourism.plansIntro : tourism.plansIntroPartial;
}
import type { PublishedPlan } from "./plans";
