import assert from "node:assert/strict";
import test from "node:test";
import { editorialText } from "../../src/lib/content/service-rich-text.ts";
import { orderedServiceSections, servicePage, servicePageDefaults, servicePlansIntro } from "../../src/lib/content/service-page.ts";
import { serviceImage } from "../../src/lib/content/service-media.ts";

test("el formato editorial conserva texto anterior, admite marcas acotadas y rechaza HTML o URL no permitidos", () => {
  const field = editorialText(20);
  const doc = marks => ({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Texto", marks }] }] });
  assert.equal(field.parse("Texto anterior"), "Texto anterior");
  assert.deepEqual(field.parse(doc([{ type: "bold" }, { type: "link", attrs: { href: "https://example.org/" } }])),
    doc([{ type: "bold" }, { type: "link", attrs: { href: "https://example.org/" } }]));
  assert.equal(field.safeParse(doc([{ type: "link", attrs: { href: "javascript:alert(1)" } }])).success, false);
  assert.equal(field.safeParse(doc([{ type: "link", attrs: { href: "https://example.org/", target: "_blank" } }])).success, false);
  assert.equal(field.safeParse({ type: "doc", content: [{ type: "iframe", attrs: { src: "https://example.org/" } }] }).success, false);
  assert.equal(editorialText(4).safeParse(doc([{ type: "bold" }])).success, false);
});

test("los controles por ficha preservan la oferta parcial, las rutas válidas y el texto alternativo opcional", () => {
  const page = servicePage.parse(servicePageDefaults("turismo"));
  for (const href of ["//example.org/", "/\\example.org/", "javascript:alert(1)"]) {
    assert.equal(servicePage.safeParse({ ...page, hero: { ...page.hero, contact: { label: "Consultar", href } } }).success, false);
  }
  assert.equal(servicePage.safeParse({ ...page, order: ["detail", "detail", "plans", "faq", "related"] }).success, false);
  const offer = page.plans.completeOffer;
  const full = offer.planSlugs.map(id => ({ id, inclusions: [offer.sharedTerm] }));
  assert.equal(servicePlansIntro(page.plans, full), offer.intro);
  assert.equal(servicePlansIntro(page.plans, full.slice(0, 2)), page.plans.intro);
  assert.equal(servicePlansIntro(page.plans, [{ ...full[0], inclusions: [] }, ...full.slice(1)]), page.plans.intro);
  const id = "12345678-1234-4123-8abc-123456789012";
  assert.equal(serviceImage.parse({ id }).alt, "");
  assert.equal(serviceImage.parse({ id, alt: "Descripción anterior" }).alt, "Descripción anterior");
});

test("los bloques nuevos son opcionales y validan contenido editorial, iconos y destinos", () => {
  const base = servicePageDefaults("turismo");
  assert.equal(servicePage.parse(base).brochure, undefined);
  const brochure = {
    highlights: [{ title: "Gestión simple", text: "Descripción de prueba." }],
    presentation: { eyebrow: "", title: "Presentación", body: "Texto editorial." },
    benefits: { eyebrow: "", title: "Beneficios", cards: [{ icon: "search", title: "Búsqueda", text: "Descripción." }] },
    recommendedPlan: "turismo-medium",
    closing: { title: "Contacto", text: "Consultá por tu proyecto.", action: { label: "Consultar", href: "/#brief" } },
  };
  assert.deepEqual(servicePage.parse({ ...base, brochure }).brochure, brochure);
  assert.equal(servicePage.safeParse({ ...base, brochure: { ...brochure, highlights: Array(4).fill(brochure.highlights[0]) } }).success, false);
  assert.equal(servicePage.safeParse({ ...base, brochure: { benefits: { ...brochure.benefits, cards: [{ ...brochure.benefits.cards[0], icon: "svg" }] } } }).success, false);
  assert.equal(servicePage.safeParse({ ...base, brochure: { closing: { ...brochure.closing,
    action: { ...brochure.closing.action, href: "//example.org/" } } } }).success, false);
});

test("proceso y galería conservan compatibilidad con fichas de cinco secciones e imágenes sin pie", () => {
  const order = ["detail", "gallery", "plans", "faq", "related"];
  const process = { eyebrow: "", title: "Cómo trabajamos", steps: [{ title: "Diseñamos", text: "Revisamos las pantallas." }] };
  const brochure = { process, galleryEyebrow: "Galería", galleryIntro: "Concepto ilustrativo" };
  const earlierPage = servicePage.parse({ ...servicePageDefaults(), order, brochure });
  assert.deepEqual(orderedServiceSections(earlierPage.order), ["detail", "gallery", "process", "plans", "faq", "related"]);
  assert.deepEqual(earlierPage.brochure, brochure);
  const explicitOrder = ["process", ...order];
  assert.deepEqual(orderedServiceSections(servicePage.parse({ ...earlierPage, order: explicitOrder }).order), explicitOrder);
  assert.equal(servicePage.safeParse({ ...earlierPage, brochure: { process: { ...process, steps: [] } } }).success, false);
  assert.equal(servicePage.safeParse({ ...earlierPage, order: ["process", ...order.slice(1)] }).success, false);

  const id = "12345678-1234-4123-8abc-123456789012";
  const image = { id, alt: "Dos dispositivos", label: "Maqueta", caption: "Diseño de escritorio y móvil", dimensions: { width: 1600, height: 900 } };
  assert.deepEqual(serviceImage.parse(image), image);
  assert.equal(serviceImage.safeParse({ ...image, dimensions: { width: 1600 } }).success, false);
});

test("las fichas pueden citar ejemplos públicos y proponer modalidades sin crear planes", () => {
  const page = servicePageDefaults("web");
  const options = [{ title: "Landing", text: "Una página para presentar un servicio." }];
  const galleryIntro = { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Ejemplo",
    marks: [{ type: "link", attrs: { href: "https://example.org/" } }] }] }] };
  const fields = { ...page, plans: { ...page.plans, options }, brochure: { galleryIntro } };
  assert.deepEqual(servicePage.parse(fields), fields);
  assert.equal(servicePage.safeParse({ ...fields, plans: { ...fields.plans, options: Array(5).fill(options[0]) } }).success, false);
  assert.equal(servicePage.parse({ ...page, brochure: { galleryIntro: "" } }).brochure.galleryIntro, "");
});
