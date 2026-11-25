import { z } from "zod";
import { slugPattern } from "./catalogs.ts";
import { projectCovers } from "../content/project-covers.ts";
import { serviceDefaults, type BriefArea } from "../content/service-defaults.ts";
import { serviceMedia } from "../content/service-media.ts";
import { editorialText } from "../content/service-rich-text.ts";
import { servicePage } from "../content/service-page.ts";

const text = (max: number) => z.string().trim().min(1, "Completá este campo.").max(max, `Máximo ${max} caracteres.`);
const integer = z.number({ error: "Ingresá un número." }).int("Usá un número entero.").nonnegative("El valor mínimo es cero.");
const slug = z.string().max(100).regex(slugPattern, "Usá minúsculas, números y guiones entre palabras.");
const bullets = z.array(text(180)).max(8);
const common = {
  summary: text(2000), status: z.enum(["draft", "published", "archived"]), sortOrder: integer,
};
export const projectContent = z.strictObject({
  title: text(160), summary: common.summary, featured: z.boolean(), sortOrder: common.sortOrder,
  category: text(56).optional(),
  cover: z.strictObject({ id: z.enum(projectCoversToKeys()), alt: text(180) }).optional(),
  website: z.strictObject({
    url: z.string().trim().max(400).pipe(z.url({ protocol: /^https$/, hostname: z.regexes.domain }))
      .refine(url => { const parsed = new URL(url); return !parsed.username && !parsed.password; }, "No incluyas credenciales en el enlace."),
    approved: z.literal(true),
  }).optional(),
});
function projectCoversToKeys() {
  return Object.keys(projectCovers) as (keyof typeof projectCovers)[];
}
export const projectFields = projectContent.extend({ status: common.status });
export const serviceIcons = { web: "Desarrollo web", cart: "Comercio", layers: "Sistemas", bolt: "Automatización", strategy: "Consultoría" } as const;
const serviceBase = {
  name: text(160), summary: common.summary, sortOrder: common.sortOrder,
  icon: z.enum(serviceIconsToKeys()).optional(), featured: z.boolean().optional(),
  longDescription: editorialText(4000).optional(), features: bullets.optional(),
  audience: text(500).optional(), scope: editorialText(1600).optional(), exclusions: bullets.optional(),
  faq: z.array(z.strictObject({ question: text(150), answer: editorialText(750) })).max(6).optional(),
  briefArea: z.union([z.enum(serviceDefaults.map(x => x.id) as [BriefArea, ...BriefArea[]]), z.null()]).optional(),
  media: serviceMedia.optional(),
  page: servicePage.optional(),
};
function serviceIconsToKeys() { return Object.keys(serviceIcons) as (keyof typeof serviceIcons)[]; }
const quote = { priceMode: z.literal("quote"), amountMinor: z.null(), currency: z.null() };
const priced = { priceMode: z.enum(["fixed", "from"]), amountMinor: integer,
  currency: z.string().regex(/^[A-Z]{3}$/, "Ingresá tres letras mayúsculas, por ejemplo ARS."),
};
export const serviceContent = z.discriminatedUnion("priceMode", [
  z.strictObject({ ...serviceBase, ...quote }), z.strictObject({ ...serviceBase, ...priced }),
]);
export const serviceFields = z.discriminatedUnion("priceMode", [
  z.strictObject({ ...serviceBase, ...quote, status: common.status }), z.strictObject({ ...serviceBase, ...priced, status: common.status }),
]);

const planBase = {
  title: text(100), serviceSlug: slug, summary: text(2000), sortOrder: common.sortOrder,
  featured: z.boolean(), inclusions: bullets, exclusions: bullets,
};
const currencies = new Set(Intl.supportedValuesOf("currency"));
const planPriced = { ...priced, currency: priced.currency.refine(value => currencies.has(value), "Ingresá una moneda ISO vigente.") };
export const planContent = z.discriminatedUnion("priceMode", [
  z.strictObject({ ...planBase, ...quote }), z.strictObject({ ...planBase, ...planPriced }),
]);
export const planFields = z.discriminatedUnion("priceMode", [
  z.strictObject({ ...planBase, ...quote, status: common.status }),
  z.strictObject({ ...planBase, ...planPriced, status: common.status }),
]);

const version = z.string().regex(/^\d{1,12}:\d{1,9}\/(?:-|\d{1,12}:\d{1,9})$/);
function publicationChange<T extends z.ZodType>(fields: T) {
  return z.discriminatedUnion("action", [
    z.strictObject({ slug, action: z.literal("save"), version: version.nullable(), fields }),
    z.strictObject({ slug, action: z.enum(["publish", "archive"]), version }),
  ]);
}
export const projectChange = publicationChange(projectContent);
export const serviceChange = publicationChange(serviceContent);
export const planChange = publicationChange(planContent);
export type ProjectContent = z.output<typeof projectContent>;
export type ServiceContent = z.output<typeof serviceContent>;
export type PlanContent = z.output<typeof planContent>;
