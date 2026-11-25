import { z } from "zod";
import { pageSeo } from "./service-page.ts";
import { servicesHeading } from "./tourism.ts";

export const serviceIndexSlug = "services-index";
export const serviceIndexContent = z.strictObject({
  title: z.string().trim().min(1, "Completá el título del catálogo.").max(160),
  summary: z.string().trim().min(1, "Completá la introducción del catálogo.").max(2000),
  sortOrder: z.literal(0),
  seo: pageSeo,
});
export const serviceIndexProjection = serviceIndexContent.extend({ status: z.enum(["draft", "published", "archived"]) });
const identity = { slug: z.literal(serviceIndexSlug) };
const version = z.string().regex(/^\d{1,12}:\d{1,9}\/(?:-|\d{1,12}:\d{1,9})$/);
export const serviceIndexChange = z.discriminatedUnion("action", [
  z.strictObject({ ...identity, action: z.literal("save"), version: version.nullable(), fields: serviceIndexContent }),
  z.strictObject({ ...identity, action: z.literal("publish"), version }),
]);
export type ServiceIndexCopy = z.output<typeof serviceIndexContent>;
export const serviceIndexDefaults: ServiceIndexCopy = {
  title: `${servicesHeading.title} ${servicesHeading.accent}`, summary: servicesHeading.text,
  sortOrder: 0, seo: { title: "Servicios", description: "", noIndex: false },
};
