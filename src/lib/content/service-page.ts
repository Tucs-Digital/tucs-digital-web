import { z } from "zod";
import { editorialText, validEditorialLink } from "./service-rich-text.ts";
import { tourism, tourismOfferDefaults } from "./tourism.ts";
import type { PublishedPlan } from "./plans";

const existingSections = ["detail", "gallery", "plans", "faq", "related"] as const;
export const serviceSections = ["detail", "gallery", "process", "plans", "faq", "related"] as const;
export const serviceSectionNames = { detail: "Detalle", gallery: "Galería", process: "Proceso", plans: "Planes y precio", faq: "Preguntas frecuentes", related: "Servicios relacionados" };
const section = z.enum(serviceSections);
export type ServiceSection = z.output<typeof section>;
const unique = (values: readonly string[]) => new Set(values).size === values.length;
const label = z.string().trim().min(1).max(120);
const optionalLabel = z.string().trim().max(120);
const slug = z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const destination = z.string().trim().max(400).refine(value =>
  validEditorialLink(value) || (!/[\s\\\u0000-\u001f]/.test(value) &&
    (/^\/(?!\/)/.test(value) || /^#[a-zA-Z0-9_-]+$/.test(value))),
  "Usá una ruta interna (por ejemplo /#brief), un ancla o un enlace HTTPS.");
const action = z.strictObject({ label: optionalLabel, href: destination });
export const brochureIcons = ["layers", "search", "calendar", "check", "bolt", "code"] as const;
const brochureBody = z.string().trim().min(1).max(600);
export const serviceBrochure = z.strictObject({
  highlights: z.array(z.strictObject({ title: label, text: brochureBody })).max(3).optional(),
  presentation: z.strictObject({ eyebrow: optionalLabel, title: label, body: editorialText(2400) }).optional(),
  benefits: z.strictObject({ eyebrow: optionalLabel, title: label, cards: z.array(z.strictObject({
    icon: z.enum(brochureIcons), title: label, text: brochureBody,
  })).min(1).max(6) }).optional(),
  galleryEyebrow: optionalLabel.optional(),
  galleryIntro: z.union([z.string().trim().max(1800), editorialText(1800)]).optional(),
  process: z.strictObject({ eyebrow: optionalLabel, title: label, steps: z.array(z.strictObject({
    title: label, text: brochureBody,
  })).min(1).max(6) }).optional(),
  faqEyebrow: optionalLabel.optional(),
  faqIntro: z.string().trim().max(600).optional(),
  recommendedPlan: slug.optional(),
  recommendedLabel: label.optional(),
  closing: z.strictObject({ title: label, text: brochureBody, action: action.extend({ label }) }).optional(),
});
export type ServiceBrochure = z.output<typeof serviceBrochure>;
export const pageSeo = z.strictObject({ title: z.string().trim().max(70), description: z.string().trim().max(160), noIndex: z.boolean() });
export const servicePage = z.strictObject({
  hero: z.strictObject({
    eyebrow: optionalLabel, title: z.string().trim().max(160), intro: editorialText(2400).optional(),
    useDescription: z.boolean(), useNameAsEyebrow: z.boolean(), accent: z.boolean(), iconStyle: z.enum(["service", "compass", "none"]),
    backLabel: optionalLabel, backHref: destination, contact: action, plansAction: action,
  }),
  order: z.array(section).max(serviceSections.length)
    .refine(unique, "No repitas secciones.")
    .refine(order => existingSections.every(key => order.includes(key)), "Incluí todas las secciones de la ficha."),
  hidden: z.array(section).max(serviceSections.length).refine(unique, "No repitas secciones."),
  headings: z.strictObject({
    detail: optionalLabel, audience: optionalLabel, scope: optionalLabel, benefits: optionalLabel,
    exclusions: optionalLabel, gallery: label, faq: label, related: label, relatedLink: optionalLabel, relatedHref: destination,
  }),
  plans: z.strictObject({
    title: label, eyebrow: optionalLabel, intro: z.string().trim().max(1200),
    included: optionalLabel, excluded: optionalLabel, contact: optionalLabel, contactHref: z.union([z.literal(""), destination]),
    options: z.array(z.strictObject({ title: label, text: brochureBody })).max(4).optional(),
    completeOffer: z.strictObject({
      intro: z.string().trim().min(1).max(1200), planSlugs: z.array(slug).min(1).max(12).refine(unique, "No repitas planes."),
      sharedTerm: z.string().trim().min(1).max(180),
    }).optional(),
  }),
  related: z.strictObject({ automatic: z.boolean(), ids: z.array(slug).max(3).refine(unique, "No repitas servicios.") }),
  seo: pageSeo,
  brochure: serviceBrochure.optional(),
});
export type ServicePageCopy = z.output<typeof servicePage>;

// Las fichas guardadas antes del bloque Proceso conservan el orden de las demás secciones.
export function orderedServiceSections(order: readonly ServiceSection[]): readonly ServiceSection[] {
  return order.includes("process") ? order : order.flatMap<ServiceSection>(key =>
    key === "plans" ? ["process", key] : [key]);
}

// Compatibility for existing records without an editorial page. The first save makes these values editable data.
export function servicePageDefaults(id?: string): ServicePageCopy {
  const isTourism = id === tourism.serviceId;
  return {
    hero: {
      eyebrow: isTourism ? "" : "Servicios · TUCS Digital", title: isTourism ? tourism.heading : "",
      useDescription: isTourism, useNameAsEyebrow: isTourism, accent: true, iconStyle: isTourism ? "compass" : "service",
      backLabel: "Volver a Servicios", backHref: "/servicios",
      contact: { label: isTourism ? "Consultar por mi agencia" : "Consultar por este servicio", href: "/#brief" },
      plansAction: { label: isTourism ? "Comparar planes" : "Ver planes y precios", href: "#planes-del-servicio" },
    },
    order: [...serviceSections], hidden: [],
    headings: { detail: "", audience: "Para quién es", scope: "Alcance del servicio", benefits: "Beneficios",
      exclusions: "Qué queda fuera", gallery: "Galería", faq: "Preguntas sobre este servicio", related: "Más servicios",
      relatedLink: "Ver todo el catálogo", relatedHref: "/servicios" },
    plans: {
      title: isTourism ? tourism.plansTitle : "Planes para este servicio",
      eyebrow: isTourism ? tourism.offerLabel : "Modalidades", intro: isTourism ? tourism.plansIntroPartial : "",
      included: "Qué incluye", excluded: "Qué no incluye", contact: "Consultar por este plan", contactHref: "",
      ...(isTourism ? { completeOffer: { intro: tourism.plansIntro, planSlugs: [...tourismOfferDefaults.planSlugs], sharedTerm: tourismOfferDefaults.sharedTerm } } : {}),
    },
    related: { automatic: true, ids: [] }, seo: { title: "", description: "", noIndex: false },
  };
}

export function servicePlansIntro(copy: ServicePageCopy["plans"], plans: readonly PublishedPlan[]) {
  const offer = copy.completeOffer;
  return offer && plans.length === offer.planSlugs.length && plans.every(plan =>
    offer.planSlugs.includes(plan.id) && plan.inclusions.includes(offer.sharedTerm)) ? offer.intro : copy.intro;
}
