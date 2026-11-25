import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { Firestore } from "firebase-admin/firestore";
import sharp from "sharp";

test("Imágenes de Servicios: el administrador sube una portada y galería privadas y decide cuándo aparecen", async ({ page, browser, request, baseURL }) => {
  const projectId = "demo-tucs-projects", host = "127.0.0.1:8177", auth = "http://127.0.0.1:9177";
  expect(process.env.FIRESTORE_EMULATOR_HOST).toBe(host);
  expect(process.env.FIREBASE_AUTH_EMULATOR_HOST).toBe(new URL(auth).host);
  expect(process.env.GCLOUD_PROJECT).toBe(projectId);
  const email = `media-${randomUUID()}@example.invalid`, password = `demo-${randomUUID()}`;
  const signUp = await fetch(`${auth}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
  });
  expect(signUp.ok).toBe(true);
  const { localId } = await signUp.json();
  const store = new Firestore({ projectId, host, ssl: false });
  const slug = `qa-media-${randomUUID().slice(0, 8)}`;
  const uploadUrl = `/api/admin/media/servicios/${slug}`;
  const title = "QA · Imágenes del servicio";
  const summary = "Validación de portada y galería contra un almacén S3 simulado; estos medios no son contenido comercial.";
  const origin = new URL(baseURL!).origin;
  const draft = store.doc(`services/${slug}/editorial/draft`);
  const entry = store.doc(`services/${slug}`);
  const member = store.doc(`users/${localId}`);
  const imageIds: string[] = [];
  const context = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 } });
  const visitor = await context.newPage();
  const coverAlt = "Ilustración de prueba en violeta", firstAlt = "Ilustración de prueba en azul", secondAlt = "Ilustración de prueba en verde";
  // Rasgos y colores identificables para comprobar el orden, sin imágenes comerciales.
  async function sample(color: string) {
    const shape = Buffer.from(`<svg width="640" height="480"><circle cx="320" cy="240" r="148" fill="#f7f4ff"/><path d="M220 288l65-120 105 160z" fill="${color}"/></svg>`);
    return sharp({ create: { width: 640, height: 480, channels: 3, background: color } }).composite([{ input: shape }]).png().toBuffer();
  }
  const [cover, first, second] = await Promise.all(["#663ab5", "#304dbc", "#21784c"].map(sample));
  const submit = async (name: string) => {
    const response = page.waitForResponse(res => res.url() === `${origin}/api/admin/catalog/servicios` && res.request().method() === "POST");
    await page.getByRole("button", { name, exact: true }).click();
    expect((await response).status()).toBe(204);
  };
  const sendImage = async (target: "Archivo de portada" | "Archivo para galería", data: Buffer) => {
    const response = page.waitForResponse(res => res.url() === origin + uploadUrl && res.request().method() === "POST");
    await page.getByLabel(target, { exact: true }).setInputFiles({ name: "qa.png", mimeType: "image/png", buffer: data });
    const result = await response;
    expect(result.status(), result.status() === 201 ? undefined : await result.text()).toBe(201);
    const { id } = await result.json();
    imageIds.push(id);
    await expect(page.getByText(/Imagen subida/)).toBeVisible();
    return id;
  };
  const delivery = (id: string) => `/media/servicios/${slug}/${id}`;
  try {
    await member.create({ role: "admin", active: true });
    expect((await request.post(uploadUrl, { headers: { Origin: origin, "Content-Type": "image/png" }, data: cover })).status()).toBe(401);
    expect((await request.post(uploadUrl, { headers: { Origin: "https://example.invalid" }, data: cover })).status()).toBe(403);
    await page.setViewportSize({ width: 1440, height: 1050 });
    await page.goto("/admin/login");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Ingresar al panel" }).click();
    await page.getByRole("navigation", { name: "Navegación administrativa" }).getByRole("link", { name: "Servicios" }).click();
    await page.getByRole("link", { name: "Nuevo servicio" }).click();
    await expect(page.getByText("Guardá la ficha como borrador para habilitar las subidas.")).toBeVisible();
    await page.getByLabel("Nombre del servicio").fill(title);
    await page.getByLabel("Slug", { exact: false }).fill(slug);
    await page.getByLabel("Resumen", { exact: true }).fill(summary);
    await submit("Guardar borrador");
    await expect(page).toHaveURL(`/admin/servicios/editar/${slug}`);
    const headers = { Origin: origin, "Content-Type": "image/png" };
    expect((await page.request.post(uploadUrl, { headers, data: Buffer.from("<svg/>") })).status()).toBe(415);
    expect((await page.request.post(uploadUrl, { headers, data: Buffer.alloc(3 * 1024 * 1024 + 1) })).status()).toBe(413);
    const coverId = await sendImage("Archivo de portada", cover);
    await page.getByLabel("Texto alternativo de la portada").fill(coverAlt);
    await sendImage("Archivo para galería", first);
    await page.getByLabel("Texto alternativo de la imagen 1").fill(firstAlt);
    const secondId = await sendImage("Archivo para galería", second);
    await page.getByLabel("Texto alternativo de la imagen 2").fill(secondAlt);
    await page.getByRole("button", { name: "Subir imagen 2 de posición" }).click();
    const preview = `${uploadUrl}/${coverId}`;
    expect((await request.get(preview)).status()).toBe(401);
    const privateImage = await page.request.get(preview);
    expect(privateImage.status()).toBe(200);
    expect(privateImage.headers()["cache-control"]).toBe("private, no-store");
    expect(privateImage.headers()["content-type"]).toBe("image/webp");
    expect(await sharp(await privateImage.body()).metadata()).toMatchObject({ width: 640, height: 480, format: "webp" });
    expect((await request.get(delivery(coverId))).status()).toBe(404);
    const forged = await page.request.post("/api/admin/catalog/servicios", { headers: { Origin: origin },
      data: { slug: `${slug}-otra`, version: null, action: "save", fields: { name: title, summary, sortOrder: 1,
        priceMode: "quote", amountMinor: null, currency: null, media: { cover: { id: coverId, alt: coverAlt }, gallery: [] } } } });
    expect(forged.status()).toBe(422);
    await submit("Guardar borrador");
    await expect(page.getByRole("button", { name: "Publicar", exact: true })).toBeEnabled();
    const evidence = process.env.TUCS_MEDIA_EVIDENCE;
    if (evidence) {
      await mkdir(evidence, { recursive: true });
      await page.getByRole("heading", { name: "Imágenes del servicio" }).evaluate(el => el.scrollIntoView({ block: "start" }));
      await page.screenshot({ path: resolve(evidence, "servicio_media_editor.png"), caret: "initial" });
    }
    expect((await request.get(delivery(coverId))).status()).toBe(404);
    await submit("Publicar");
    await expect(page.getByText("Versión pública:")).toBeVisible();
    expect((await request.get(delivery(coverId))).status()).toBe(200);
    expect((await request.get(`/media/servicios/web/${coverId}`)).status()).toBe(404);
    await visitor.goto(`/servicios/${slug}`);
    await expect(visitor.getByRole("img", { name: coverAlt })).toBeVisible();
    const gallery = visitor.getByRole("region", { name: "Galería" });
    await expect(gallery.getByRole("img").first()).toHaveAttribute("alt", secondAlt);
    await expect(gallery.getByRole("img").last()).toHaveAttribute("alt", firstAlt);
    await gallery.scrollIntoViewIfNeeded();
    await expect.poll(() => gallery.getByRole("img").first().evaluate(img => (img as HTMLImageElement).naturalWidth)).toBe(640);
    await expect.poll(() => gallery.getByRole("img").last().evaluate(img => (img as HTMLImageElement).naturalWidth)).toBe(640);
    expect((await new AxeBuilder({ page: visitor }).include(".service-landing")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
    if (evidence) {
      await visitor.evaluate(() => window.scrollTo(0, 0));
      await visitor.screenshot({ path: resolve(evidence, "servicio_portada_y_galeria.png"), fullPage: true, caret: "initial" });
    }
    await visitor.setViewportSize({ width: 390, height: 844 });
    await expect(visitor.getByRole("img", { name: coverAlt })).toBeVisible();
    expect(await visitor.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    await page.getByRole("button", { name: "Quitar imagen 1" }).click();
    await submit("Guardar borrador");
    await expect(page.getByRole("button", { name: "Republicar" })).toBeEnabled();
    expect((await request.get(delivery(secondId))).status()).toBe(200);
    await submit("Republicar");
    await expect(page.getByText("Cambios sin publicar")).toHaveCount(0);
    expect((await request.get(delivery(secondId))).status()).toBe(404);
    await page.getByRole("button", { name: "Archivar", exact: true }).click();
    await submit("Confirmar archivo");
    await expect(page.getByText("Archivado", { exact: true })).toBeVisible();
    expect((await request.get(delivery(coverId))).status()).toBe(404);
    expect((await page.request.get(preview)).status()).toBe(200);
  } finally {
    try {
      const cleanup = store.batch();
      for (const ref of [member, draft, entry, ...imageIds.map(id => store.doc(`media/${id}`))]) cleanup.delete(ref);
      await cleanup.commit();
    } finally {
      await store.terminate();
      await context.close();
    }
  }
});
