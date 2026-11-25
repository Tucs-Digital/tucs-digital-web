import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { Firestore } from "firebase-admin/firestore";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { collection, doc, getDoc, getDocs, orderBy, query, updateDoc, where, setLogLevel } from "firebase/firestore";
import { editorialDraft, editorialVersion } from "../../src/lib/cms/store.ts";
import { saveService as saveLocalService } from "../../src/lib/cms/services.ts";
import { savePlan as saveLocalPlan } from "../../src/lib/cms/plans.ts";
import { parsePriceInput, priceLabel } from "../../src/lib/content/prices.ts";
import { countByStatus } from "../../src/lib/cms/overview.ts";
import { projectDraft, projectVersion, saveProject as saveLocalProject } from "../../src/lib/cms/projects.ts";

const host = "127.0.0.1:8156", projectId = "demo-tucs-editorial";
let db;
before(async () => {
  assert.equal(process.env.FIRESTORE_EMULATOR_HOST, host);
  assert.equal(process.env.GCLOUD_PROJECT, projectId);
  db = new Firestore({ projectId, host, ssl: false });
  await db.doc("users/editor").create({ role: "admin", active: true });
});
after(async () => db?.terminate());
const base = { summary: "Prueba aislada", sortOrder: 4 };

const fields = { title: "Ficha QA", summary: "Sólo emulador.", sortOrder: 4, featured: true };
const change = (slug, action, version, payload) => saveLocalProject(db, "editor", {
  slug, action, version, ...(payload ? { fields: payload } : {}),
});
async function snapshot(slug) {
  const ref = db.doc(`projects/${slug}`);
  const [projection, draft] = await db.getAll(ref, projectDraft(ref));
  return { projection, draft, version: projectVersion(projection, draft) };
}

test("proyectos: borrador privado, promoción explícita, orden publicado y retirada", async () => {
  const slug = "flujo";
  await change(slug, "save", null, fields);
  await assert.rejects(change(slug, "save", null, fields), { status: 409 });
  const first = await snapshot(slug);
  assert.equal(first.projection.get("status"), "draft");
  assert.equal(first.projection.get("title"), undefined);
  await change(slug, "publish", first.version);
  const published = await snapshot(slug);
  assert.equal(published.projection.get("title"), fields.title);
  assert.equal(published.draft.exists, false);
  assert.ok(first.projection.get("createdAt").isEqual(published.projection.get("createdAt")));
  assert.deepEqual(await countByStatus(db, "projects"), { draft: 0, published: 1, archived: 0, total: 1 });
  await change(slug, "save", published.version, { ...fields, title: "Cambio privado", featured: false, sortOrder: 0 });
  await assert.rejects(change(slug, "publish", published.version), { status: 409 });
  const edited = await snapshot(slug);
  assert.ok(edited.projection.updateTime.isEqual(published.projection.updateTime));
  assert.equal(edited.draft.get("title"), "Cambio privado");
  assert.equal(edited.projection.get("featured"), true);
  assert.equal(edited.projection.get("sortOrder"), 4);
  await change(slug, "publish", edited.version);
  const republished = await snapshot(slug);
  assert.equal(republished.projection.get("title"), "Cambio privado");
  assert.equal(republished.projection.get("sortOrder"), 0);
  assert.equal(republished.projection.get("featured"), false);
  await change(slug, "archive", republished.version);
  assert.equal((await snapshot(slug)).projection.get("status"), "archived");
});

test("servicios: validar antes de escribir y publicar el precio sólo en la promoción", async () => {
  const save = (slug, fields, version = null) => saveLocalService(db, "editor", { slug, action: "save", version, fields });
  const fixed = { ...base, name: "Servicio de prueba", priceMode: "fixed", amountMinor: 1250, currency: "ARS",
    features: ["Beneficio editorial"], featured: true, icon: "web" };
  for (const bad of [{ ...fixed, amountMinor: -1 }, { ...fixed, priceMode: "quote" }, { ...fixed, currency: "ar" },
    { ...fixed, status: "bad" }, { ...fixed, sortOrder: 2.1 }, { ...fixed, icon: "desconocido" }, { ...fixed, privateNote: "extra" }]) {
    await assert.rejects(save("prueba", bad), { status: 422 });
  }
  await assert.rejects(save("../prueba", fixed), { status: 422 });
  const ref = db.doc("services/prueba");
  const draft = editorialDraft(ref);
  const version = async () => editorialVersion(...await db.getAll(ref, draft));
  const publish = async () => saveLocalService(db, "editor", { slug: "prueba", action: "publish", version: await version() });
  assert.equal((await ref.get()).exists, false);
  await save("prueba", fixed);
  assert.equal((await ref.get()).get("name"), undefined);
  await publish();
  const next = { ...fixed, priceMode: "from", sortOrder: 0 };
  await save("prueba", next, await version());
  assert.equal((await ref.get()).get("priceMode"), "fixed");
  await publish();
  assert.equal((await ref.get()).get("priceMode"), "from");
  await save("prueba", { ...next, priceMode: "quote", amountMinor: null, currency: null }, await version());
  await publish();
  const result = await ref.get();
  assert.equal(result.get("currency"), null);
  assert.equal(result.get("amountMinor"), null);
  assert.deepEqual(result.get("features"), fixed.features);
});

test("planes: publicación valida su servicio, la moneda y la revisión; no cambia el precio directo", async () => {
  const slug = "integracion-c2";
  const ref = db.doc(`plans/${slug}`);
  const service = db.doc("services/prueba");
  const version = async () => editorialVersion(...await db.getAll(ref, editorialDraft(ref)));
  const plan = { ...base, title: "Plan QA", serviceSlug: "prueba", featured: true, inclusions: ["QA"], exclusions: [],
    priceMode: "from", currency: "ARS", amountMinor: 123456 };
  const publish = async () => saveLocalPlan(db, "editor", { slug, action: "publish", version: await version() });
  const save = (fields, ver = null) => saveLocalPlan(db, "editor", { slug, action: "save", version: ver, fields });
  for (const bad of [{ ...plan, serviceSlug: "../prueba" }, { ...plan, currency: "ZZZ" }, { ...plan, amountMinor: 0.5 },
    { ...plan, amountMinor: Number.MAX_SAFE_INTEGER + 1 }, { ...plan, priceMode: "quote" }, { ...plan, extra: true }]) {
    await assert.rejects(save(bad), { status: 422 });
  }
  await save({ ...plan, serviceSlug: "no-publicado" });
  await assert.rejects(publish(), { status: 409, message: "Publicá primero el servicio vinculado." });
  assert.equal((await ref.get()).get("title"), undefined);
  await save(plan, await version());
  await publish();
  assert.equal((await ref.get()).get("amountMinor"), 123456);
  const revision = await version();
  await save({ ...plan, priceMode: "quote", currency: null, amountMinor: null }, revision);
  await assert.rejects(saveLocalPlan(db, "editor", { slug, action: "publish", version: revision }), { status: 409 });
  assert.equal((await ref.get()).get("currency"), "ARS");
  await publish();
  assert.equal((await ref.get()).get("currency"), null);
  assert.equal((await service.get()).get("priceMode"), "quote");
});

test("importes: se conservan decimales según moneda y no se redondean unidades menores", () => {
  assert.equal(parsePriceInput("1250,50", "ARS"), 125050);
  assert.equal(parsePriceInput("1250.50", "ARS"), 125050);
  assert.equal(parsePriceInput("1,250", "JPY"), null);
  assert.equal(parsePriceInput("1.234", "KWD"), 1234);
  assert.equal(parsePriceInput("1e9", "ARS"), null);
  assert.equal(parsePriceInput("90071992547409.91", "ARS"), Number.MAX_SAFE_INTEGER);
  assert.match(priceLabel({ priceMode: "fixed", currency: "ARS", amountMinor: Number.MAX_SAFE_INTEGER }), /,91$/);
});

test("una membresía revocada no puede crear contenido ni elegir otra colección", async () => {
  await db.doc("users/inactivo").create({ role: "admin", active: false });
  await assert.rejects(saveLocalService(db, "inactivo", { slug: "denegado", version: null, action: "save",
    fields: { ...base, name: "Prueba", priceMode: "quote", amountMinor: null, currency: null } }), { status: 403 });
  assert.equal((await db.doc("projects/denegado").get()).exists, false);
  await assert.rejects(saveLocalProject(db, "inactivo", { slug: "denegado", version: null, action: "save", fields }), { status: 403 });
  const plan = db.doc("plans/integracion-c2");
  await assert.rejects(saveLocalPlan(db, "inactivo", { slug: plan.id, action: "archive",
    version: editorialVersion(...await db.getAll(plan, editorialDraft(plan))) }), { status: 403 });
});

test("compatibilidad: los documentos anteriores no se reescriben al guardar y no se descartan campos desconocidos", async () => {
  const time = (await snapshot("flujo")).projection.get("createdAt");
  for (const status of ["draft", "published", "archived"]) {
    const slug = `heredado-${status}`;
    const ref = db.doc(`projects/${slug}`);
    await ref.create({ ...fields, status, createdAt: time, updatedAt: time });
    const old = await snapshot(slug);
    await change(slug, "save", old.version, { ...fields, title: "Migración en uso" });
    const revised = await snapshot(slug);
    assert.equal(revised.projection.get("title"), fields.title);
    assert.equal(revised.projection.get("status"), status);
    await change(slug, "publish", revised.version);
    assert.equal((await snapshot(slug)).projection.get("title"), "Migración en uso");
    assert.ok(time.isEqual((await snapshot(slug)).projection.get("createdAt")));
  }
  const ref = db.doc("projects/heredado-desconocido");
  await ref.create({ ...fields, status: "draft", createdAt: time, updatedAt: time, imported: true });
  const old = await snapshot(ref.id);
  await assert.rejects(change(ref.id, "save", old.version, fields), { status: 409 });
  assert.equal((await snapshot(ref.id)).projection.get("imported"), true);
});

test("reglas: público sólo publicados, sin lectura de borrador ni escritura web aunque sea admin", async () => {
  setLogLevel("silent");
  const env = await initializeTestEnvironment({ projectId, firestore: { host: "127.0.0.1", port: 8156 } });
  try {
    const slug = "proteccion";
    await change(slug, "save", null, fields);
    const visitor = env.unauthenticatedContext().firestore();
    const admin = env.authenticatedContext("editor").firestore();
    const publicRef = doc(visitor, `projects/${slug}`);
    const draftRef = doc(visitor, `projects/${slug}/editorial/draft`);
    await assertFails(getDoc(publicRef));
    await assertFails(getDoc(draftRef));
    await assertFails(getDoc(doc(admin, draftRef.path)));
    await assertFails(updateDoc(doc(admin, publicRef.path), { status: "published" }));
    await assertFails(getDoc(doc(admin, "services/prueba/editorial/draft")));
    await assertFails(updateDoc(doc(admin, "services/prueba"), { status: "archived" }));
    await assertFails(getDoc(doc(visitor, "plans/integracion-c2")));
    await assertFails(getDoc(doc(admin, "plans/integracion-c2")));
    await assertFails(getDoc(doc(admin, "plans/integracion-c2/editorial/draft")));
    await assertFails(updateDoc(doc(admin, "plans/integracion-c2"), { status: "archived" }));
    await assertFails(getDocs(collection(visitor, "projects")));
    await change(slug, "publish", (await snapshot(slug)).version);
    await assertSucceeds(getDoc(publicRef));
    const published = await assertSucceeds(getDocs(query(collection(visitor, "projects"),
      where("status", "==", "published"), where("featured", "==", true), orderBy("sortOrder"))));
    assert.ok(published.docs.some(row => row.id === slug));
    await change(slug, "archive", (await snapshot(slug)).version);
    await assertFails(getDoc(publicRef));
  } finally { await env.cleanup(); }
});

test("arte y enlace de proyecto: catálogo local, texto alternativo y confirmación obligatoria", async () => {
  const slug = "medios";
  for (const input of [
    { cover: { id: "https://example.org/portada", alt: "Exterior" } },
    { cover: { id: "norte", alt: " " } },
    { website: { url: "javascript:alert(1)", approved: true } },
    { website: { url: "https://user:secret@example.org/", approved: true } },
    { website: { url: "https://example.org/", approved: false } },
  ]) await assert.rejects(change(slug, "save", null, { ...fields, ...input }), { status: 422 });
  const media = { category: "Editorial", cover: { id: "norte", alt: "Ilustración" },
    website: { url: "https://example.org/", approved: true } };
  await change(slug, "save", null, { ...fields, ...media });
  const pending = await snapshot(slug);
  assert.equal(pending.projection.get("cover"), undefined);
  assert.deepEqual(pending.draft.get("cover"), media.cover);
  await change(slug, "publish", pending.version);
  assert.deepEqual((await snapshot(slug)).projection.get("website"), media.website);
});
