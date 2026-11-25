import assert from "node:assert/strict";
import test from "node:test";
import { editorialText } from "../../src/lib/content/service-rich-text.ts";
import { servicePage, servicePageDefaults, servicePlansIntro } from "../../src/lib/content/service-page.ts";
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
