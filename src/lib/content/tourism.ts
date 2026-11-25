import type { PublishedPlan } from "./plans";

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

const offerIds = new Set(["turismo-start", "turismo-medium", "turismo-pro"]);
const offerTerms = "Pago único y sin costos mensuales, según la oferta publicada";

export function tourismOfferIntro(plans: readonly PublishedPlan[]) {
  // La bajada de la oferta completa no describe una selección parcial u otros planes.
  return plans.length === offerIds.size && plans.every(plan =>
    plan.serviceSlug === tourism.serviceId && offerIds.has(plan.id) && plan.inclusions.includes(offerTerms))
    ? tourism.plansIntro : tourism.plansIntroPartial;
}
