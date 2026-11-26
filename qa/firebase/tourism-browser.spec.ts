import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { FieldValue, Firestore } from "firebase-admin/firestore";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { servicePageDefaults } from "../../src/lib/content/service-page";
import { chooseTheme } from "../../tests/header-controls";

test("ecosistema Turismo: menú de publicados, ficha, comparativa y consultas", async ({ page, browser, baseURL }) => {
  const projectId = "demo-tucs-projects", host = "127.0.0.1:8177";
  expect(process.env.FIRESTORE_EMULATOR_HOST).toBe(host);
  expect(process.env.FIREBASE_AUTH_EMULATOR_HOST).toBe("127.0.0.1:9177");
  expect(process.env.GCLOUD_PROJECT).toBe(projectId);
  const db = new Firestore({ projectId, host, ssl: false });
  const stamp = { createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() };
  const summary = "Publicá destinos, paquetes y excursiones desde tu propio panel. Incorporá buscador, disponibilidad, reservas y cobros online según el plan que elijas.";
  const longDescription = "Mostrá tus destinos, paquetes y excursiones en una web con la identidad de tu agencia. Desde el panel podés actualizar textos, imágenes y propuestas sin depender de un desarrollador. Según el plan, tus viajeros pueden consultar por WhatsApp, buscar salidas por fecha y destino o completar la compra online.";
  const fields = { summary, priceMode: "quote", amountMinor: null, currency: null, featured: true, ...stamp };
  const terms = "Pago único y sin costos mensuales, según la oferta publicada";
  const ids = ["turismo-start", "turismo-medium", "turismo-pro"];
  const plans = ids.map((id, order) => [db.doc(`plans/${id}`), {
    serviceSlug: "turismo", title: ["Start", "Medium", "Pro"][order], sortOrder: order + 1,
    summary: ["Mostrá tus viajes y recibí consultas.", "Ayudá a tus viajeros a encontrar la salida indicada.", "Vendé y cobrá desde tu web."][order],
    status: "published", priceMode: "fixed", amountMinor: [39_000_000, 55_000_000, 85_000_000][order], currency: "ARS",
    featured: true, inclusions: ["Web adaptable y panel autoadministrable", terms], exclusions: [], ...stamp,
  }] as const);
  const unrelated = db.doc("plans/qa-otro-catalogo");
  const brochure = {
    highlights: [
      { title: "Gestión simple", text: "Ejemplo editorial de gestión." },
      { title: "Más consultas", text: "Ejemplo editorial de consultas." },
      { title: "Imagen profesional", text: "Ejemplo editorial de presentación." },
    ],
    presentation: { eyebrow: "02 — Presentación", title: "Una web pensada para agencias de viajes", body: longDescription },
    benefits: { eyebrow: "03 — Beneficios y funcionalidades", title: "Todo lo que tu agencia necesita", cards: [
      { icon: "layers", title: "Gestión autónoma", text: "Ejemplo de gestión." },
      { icon: "search", title: "Búsqueda de salidas", text: "Ejemplo de búsqueda." },
      { icon: "calendar", title: "Consultas y reservas", text: "Ejemplo de consulta." },
    ] },
    faqEyebrow: "05 — Preguntas frecuentes", faqIntro: "Preguntas de la ficha de prueba.",
    recommendedPlan: "turismo-medium", recommendedLabel: "Recomendado",
    closing: { title: "Hablemos de tu proyecto", text: "Contanos qué necesitás.", action: { label: "Solicitar presupuesto", href: "/#brief" } },
  };
  const refs = [
    [db.doc("services/turismo"), { ...fields, name: "Plataformas web para turismo", longDescription, status: "published", sortOrder: 1,
      page: { ...servicePageDefaults("turismo"), brochure },
      faq: [{ question: "¿Puedo actualizar los contenidos?", answer: "Respuesta de prueba del editor." }],
    }],
    [db.doc("services/qa-otra-ficha"), { ...fields, name: "QA · Otro servicio publicado", status: "published", sortOrder: 2 }],
    [db.doc("services/qa-ficha-privada"), { ...fields, name: "QA · Ficha privada", status: "draft", sortOrder: 0 }],
    [unrelated, { ...plans[0][1], title: "QA · Otro plan", serviceSlug: "qa-otra-ficha", sortOrder: 0 }],
    ...plans,
  ] as const;
  let inserted = false;
  const evidence = process.env.TUCS_TOURISM_EVIDENCE;
  try {
    const batch = db.batch();
    for (const [ref, data] of refs) batch.create(ref, data);
    await batch.commit();
    inserted = true;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator("#servicios-title")).toHaveText("Qué podemos hacer por tu negocio");
    await expect(page.locator("#planes-title")).toHaveText("Planes para agencias de viajes");
    await expect(page.locator("#planes [data-plan-id]")).toHaveCount(3);
    await expect(page.locator("#planes [data-plan-id] h3")).toHaveText(["Start", "Medium", "Pro"]);

    const nav = page.getByRole("navigation", { name: "Principal" });
    await nav.getByRole("button", { name: "Servicios", exact: true }).click();
    const menu = nav.getByRole("list", { name: "Servicios publicados" });
    await expect(menu.getByText("QA · Ficha privada")).toHaveCount(0);
    await menu.getByRole("link", { name: "Plataformas web para turismo" }).click();
    await expect(page).toHaveURL("/servicios/turismo");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tu agencia de viajes, con su propia plataforma");
    await expect(page.locator(".service-hero-copy").getByText(longDescription)).toBeVisible();
    await expect(page.locator(".service-highlights li")).toHaveCount(3);
    await expect(page.locator(".service-benefits li")).toHaveCount(3);
    await expect(page.locator(".service-plan[data-recommended]")).toContainText("Medium");
    await expect(page.locator(".service-closing").getByRole("link")).toHaveAttribute("href", "/#brief");
    await expect(page.locator(".service-hero-cover")).toHaveCSS("clip-path", "none");
    await expect(page.getByRole("link", { name: "Consultar por mi agencia" })).toHaveAttribute("href", "/#brief");
    await expect(page.getByRole("region", { name: "Más servicios" }).getByRole("link", { name: "QA · Otro servicio publicado" })).toBeVisible();
    if (evidence) {
      await mkdir(evidence, { recursive: true });
      await chooseTheme(page, "light");
      await page.screenshot({ path: resolve(evidence, "turismo_ficha_escritorio.png"), fullPage: true });
    }
    await page.getByRole("link", { name: "Comparar planes" }).click();
    await expect(page).toHaveURL("/servicios/turismo#planes-del-servicio");
    const offer = page.getByRole("region", { name: "Planes para agencias de viajes" });
    await expect(offer.locator(".service-plan-price")).toHaveText(["ARS 390.000,00", "ARS 550.000,00", "ARS 850.000,00"]);
    await expect(offer.getByText(/Los tres planes incluyen/)).toBeVisible();
    await offer.getByRole("link", { name: "Consultar por este plan: Start" }).click();
    await expect(page).toHaveURL("/?plan=turismo-start#brief");
    await expect(page.getByText("Plan de referencia: Start · Plataformas web para turismo")).toBeVisible();

    const phone = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    try {
      const mobile = await phone.newPage();
      await mobile.goto("/servicios/turismo");
      await mobile.getByRole("button", { name: "Abrir menú" }).click();
      const mobileNav = mobile.getByRole("navigation", { name: "Principal" });
      const toggle = mobileNav.getByRole("button", { name: "Servicios", exact: true });
      await toggle.click();
      await expect(mobileNav.getByRole("list", { name: "Servicios publicados" })).toBeVisible();
      await mobile.keyboard.press("Escape");
      await expect(mobileNav).toBeVisible();
      await expect(mobileNav.getByRole("list", { name: "Servicios publicados" })).toBeHidden();
      await toggle.click();
      expect(await mobile.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
      expect((await new AxeBuilder({ page: mobile }).include(".site-header, .service-landing")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
      if (evidence) {
        await mobile.goto("/servicios/turismo");
        await chooseTheme(mobile, "light");
        await expect(mobile.locator(".service-hero-cover")).toHaveCSS("clip-path", "none");
        await mobile.screenshot({ path: resolve(evidence, "turismo_ficha_movil.png"), fullPage: true });
      }
    } finally { await phone.close(); }

    await db.doc("plans/turismo-pro").update({ status: "archived", updatedAt: FieldValue.serverTimestamp() });
    await page.goto("/servicios/turismo");
    await expect(page.getByRole("region", { name: "Planes para agencias de viajes" }).locator(".service-plan")).toHaveCount(2);
    await expect(page.getByText(/Los tres planes incluyen/)).toHaveCount(0);
  } finally {
    try {
      if (inserted) {
        const batch = db.batch();
        for (const [ref] of refs) batch.delete(ref);
        await batch.commit();
      }
    } finally { await db.terminate(); }
  }
});
