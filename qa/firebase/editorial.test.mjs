import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { Firestore } from "firebase-admin/firestore";
import { saveLocalEntry, revision } from "../../src/lib/cms/store.ts";
import { countByStatus } from "../../src/lib/cms/overview.ts";

const host = "127.0.0.1:8156", projectId = "demo-tucs-editorial";
let db;
before(async () => {
  assert.equal(process.env.FIRESTORE_EMULATOR_HOST, host);
  assert.equal(process.env.GCLOUD_PROJECT, projectId);
  db = new Firestore({ projectId, host, ssl: false });
  await db.doc("users/editor").create({ role: "admin", active: true });
});
after(async () => db?.terminate());
const base = { summary: "Prueba aislada", status: "draft", sortOrder: 4 };
const save = (kind, slug, fields, version = null) => saveLocalEntry(db, "editor", kind, { slug, version, fields });

test("catálogo: publicación, orden, métricas, conflicto de edición y retorno a borrador", async () => {
  const fields = { ...base, title: "Proyecto de prueba", featured: false };
  await save("proyectos", "uno", fields);
  await assert.rejects(save("proyectos", "uno", fields), { status: 409 });
  const read = () => db.doc("projects/uno").get();
  const first = await read(), v = revision(first.updateTime);
  await save("proyectos", "dos", { ...fields, sortOrder: 2, status: "published" });
  await save("proyectos", "uno", { ...fields, sortOrder: 1, status: "published", featured: true }, v);
  assert.deepEqual((await db.collection("projects").where("status", "==", "published").orderBy("sortOrder").get()).docs.map(s => s.id), ["uno", "dos"]);
  assert.deepEqual(await countByStatus(db, "projects"), { draft: 0, published: 2, archived: 0, total: 2 });
  await assert.rejects(save("proyectos", "uno", fields, v), { status: 409 });
  const second = await read();
  assert.ok(first.get("createdAt").isEqual(second.get("createdAt")));
  await save("proyectos", "uno", fields, revision(second.updateTime));
  assert.equal((await countByStatus(db, "projects")).draft, 1);
});

test("servicios: validar antes de escribir, conservar o limpiar los campos monetarios según modalidad", async () => {
  const fixed = { ...base, name: "Servicio de prueba", priceMode: "fixed", amountMinor: 1250, currency: "ARS" };
  for (const bad of [{ ...fixed, amountMinor: -1 }, { ...fixed, priceMode: "quote" }, { ...fixed, currency: "ar" },
    { ...fixed, status: "bad" }, { ...fixed, sortOrder: 2.1 }, { ...fixed, privateNote: "extra" }]) {
    await assert.rejects(save("servicios", "prueba", bad), { status: 422 });
  }
  await assert.rejects(save("servicios", "../prueba", fixed), { status: 422 });
  const ref = db.doc("services/prueba");
  assert.equal((await ref.get()).exists, false);
  await save("servicios", "prueba", fixed);
  const next = { ...fixed, priceMode: "from", sortOrder: 0, status: "published" };
  await save("servicios", "prueba", next, revision((await ref.get()).updateTime));
  assert.equal((await ref.get()).get("priceMode"), "from");
  await save("servicios", "prueba", { ...next, priceMode: "quote", currency: null, amountMinor: null }, revision((await ref.get()).updateTime));
  const result = await ref.get();
  assert.equal(result.get("currency"), null);
  assert.equal(result.get("amountMinor"), null);
});

test("una membresía revocada no puede crear contenido ni elegir otra colección", async () => {
  await db.doc("users/inactivo").create({ role: "admin", active: false });
  const body = { slug: "denegado", version: null, fields: { ...base, title: "Prueba", featured: false } };
  await assert.rejects(saveLocalEntry(db, "inactivo", "proyectos", body), { status: 403 });
  await assert.rejects(saveLocalEntry(db, "editor", "users", body), { status: 403 });
  assert.equal((await db.doc("projects/denegado").get()).exists, false);
});

test("alta publicada con version null y orden cero: persiste ambos timestamps de servidor", async () => {
  const fields = { title: "Proyecto de diagnóstico", summary: "Sistema ERp", status: "published", sortOrder: 0, featured: true };
  const slug = "qa-publicado-orden-cero";
  await save("proyectos", slug, fields, null);
  const snap = await db.doc(`projects/${slug}`).get();
  const { createdAt, updatedAt, ...stored } = snap.data();
  assert.deepEqual(stored, fields);
  assert.ok(createdAt.isEqual(updatedAt));
  assert.ok(Number.isFinite(createdAt.toMillis()) && createdAt.toMillis() > 0);
});
