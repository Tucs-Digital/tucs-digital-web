import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, serverTimestamp, setDoc, setLogLevel, updateDoc, where } from "firebase/firestore";
import { initializeApp, deleteApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { BootstrapRefused, createFirstAdmin } from "../../scripts/firebase-ops/first-admin.mjs";

const projectId = "demo-tucs-local";
let env;
let operator, visitor, unknown, disabled;
const stamp = () => ({ createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
const project = status => ({ ...stamp(), status, title: "Fixture", summary: "Test local", featured: false, sortOrder: 0 });
const service = status => ({ ...stamp(), status, name: "Fixture", summary: "Test local", sortOrder: 0, priceMode: "quote", amountMinor: null, currency: null });
const settings = status => ({ ...stamp(), status, name: "Fixture", description: "Test local" });

before(async () => {
  assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:8086", "Sólo emulador loopback.");
  assert.equal(process.env.GCLOUD_PROJECT, projectId, "Sólo proyecto demo.");
  setLogLevel("silent");
  env = await initializeTestEnvironment({ projectId, firestore: {
    host: "127.0.0.1", port: 8086, rules: await readFile(new URL("../../firestore.rules", import.meta.url), "utf8"),
  } });
  // Identidades simuladas del motor de reglas; no se crean cuentas de Firebase Auth.
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    await Promise.all([
      setDoc(doc(db, "users/operator"), { role: "admin", active: true }),
      setDoc(doc(db, "users/disabled"), { role: "admin", active: false }),
      setDoc(doc(db, "projects/released"), project("published")),
      setDoc(doc(db, "projects/internal"), project("draft")),
      setDoc(doc(db, "services/released"), service("published")),
      setDoc(doc(db, "services/internal"), service("archived")),
      setDoc(doc(db, "siteSettings/global"), settings("published")),
    ]);
  });
  operator = env.authenticatedContext("operator").firestore();
  visitor = env.unauthenticatedContext().firestore();
  unknown = env.authenticatedContext("unknown", { admin: true, role: "admin" }).firestore();
  disabled = env.authenticatedContext("disabled").firestore();
});
after(async () => env?.cleanup());

test("alta local create-only: el plan es offline y una membresía inactiva nunca se reactiva", async () => {
  const uid = "local-operator-fixture";
  const envCli = { ...process.env };
  delete envCli.FIRESTORE_EMULATOR_HOST; // Como una terminal del titular, fuera de emulators:exec.
  const run = (...args) => promisify(execFile)(process.execPath, [
    "--conditions=react-server", "--experimental-strip-types", "scripts/firebase-ops/local-membership.mjs",
    "--project", projectId, "--uid", uid, ...args,
  ], { env: envCli });
  await env.withSecurityRulesDisabled(async context => {
    const ref = doc(context.firestore(), "users", uid);
    await run();
    assert.equal((await getDoc(ref)).exists(), false);
    await run("--apply");
    const member = (await getDoc(ref)).data();
    assert.deepEqual(Object.keys(member).sort(), ["active", "createdAt", "role"]);
    assert.equal(member.role, "admin");
    assert.equal(member.active, true);
    assert.ok(member.createdAt.toMillis() > 0);
    await updateDoc(ref, { active: false });
    await assert.rejects(run("--apply"), /ya existe/);
    assert.equal((await getDoc(ref)).get("active"), false);
  });
});

test("lecturas públicas: sólo documentos publicados y consultas restringidas por estado", async () => {
  for (const name of ["projects", "services"]) {
    await assertSucceeds(getDoc(doc(visitor, name, "released")));
    await assertFails(getDoc(doc(visitor, name, "internal")));
    await assertFails(getDocs(collection(visitor, name)));
    const result = await assertSucceeds(getDocs(query(collection(visitor, name), where("status", "==", "published"), orderBy("sortOrder"))));
    assert.deepEqual(result.docs.map(d => d.id), ["released"]);
  }
  await assertSucceeds(getDoc(doc(visitor, "siteSettings/global")));
  await assertFails(getDocs(collection(visitor, "siteSettings")));
});

test("cuentas sin registro activo no tienen acceso editorial, ni por claims", async () => {
  for (const db of [visitor, unknown, disabled]) {
    await assertFails(setDoc(doc(db, "projects/blocked"), project("draft")));
    await assertFails(updateDoc(doc(db, "services/released"), { status: "draft", updatedAt: serverTimestamp() }));
    await assertFails(deleteDoc(doc(db, "projects/released")));
    await assertFails(getDoc(doc(db, "projects/internal")));
    await assertFails(setDoc(doc(db, "siteSettings/global"), settings("published")));
  }
});

test("no hay lectura/escritura del registro de roles ni vías alternativas por subcolecciones", async () => {
  for (const db of [visitor, unknown, disabled, operator]) {
    await assertFails(getDoc(doc(db, "users/operator")));
    await assertFails(setDoc(doc(db, "users/unknown"), { role: "admin", active: true }));
    await assertFails(updateDoc(doc(db, "users/disabled"), { active: true }));
    await assertFails(deleteDoc(doc(db, "users/operator")));
    await assertFails(setDoc(doc(db, "projects/released/private/note"), { status: "published" }));
    await assertFails(getDoc(doc(db, "leads/private")));
  }
});

test("administrador activo: crear, leer borrador, publicar, archivar y borrar", async () => {
  for (const [name, data] of [["projects", project("draft")], ["services", service("draft")]]) {
    const ref = doc(operator, name, "round-trip");
    const pub = doc(visitor, name, "round-trip");
    await assertSucceeds(setDoc(ref, data));
    await assertSucceeds(getDoc(ref));
    await assertFails(getDoc(pub));
    await assertSucceeds(updateDoc(ref, { status: "published", updatedAt: serverTimestamp() }));
    await assertSucceeds(getDoc(pub));
    await assertSucceeds(updateDoc(ref, { status: "archived", updatedAt: serverTimestamp() }));
    await assertFails(getDoc(pub));
    await assertSucceeds(deleteDoc(ref));
  }
});

test("esquema público: sin campos privados, estado desconocido, importes inválidos ni cambio de createdAt", async () => {
  await assertFails(setDoc(doc(operator, "projects/invalid"), { ...project("published"), draftContent: "privado" }));
  await assertFails(setDoc(doc(operator, "projects/invalid"), project("review")));
  await assertFails(setDoc(doc(operator, "services/invalid"), { ...service("draft"), priceMode: "fixed", amountMinor: -1, currency: "USD" }));
  await assertFails(updateDoc(doc(operator, "projects/released"), { createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
  await assertFails(setDoc(doc(operator, "siteSettings/private"), settings("published")));
  await assertFails(updateDoc(doc(operator, "siteSettings/global"), { internal: "privado", updatedAt: serverTimestamp() }));
  await assertSucceeds(updateDoc(doc(operator, "siteSettings/global"), { status: "draft", updatedAt: serverTimestamp() }));
  await assertFails(getDoc(doc(visitor, "siteSettings/global")));
});

test("desactivar la membresía retira el acceso sin esperar a que cambie el JWT", async () => {
  const uid = "membership-fixture";
  const simulateIamChange = active => env.withSecurityRulesDisabled(context =>
    setDoc(doc(context.firestore(), "users", uid), { role: "admin", active }));
  const db = env.authenticatedContext(uid).firestore();
  await simulateIamChange(true);
  await assertSucceeds(getDoc(doc(db, "projects/internal")));
  await simulateIamChange(false);
  await assertFails(getDoc(doc(db, "projects/internal")));
  await assertFails(setDoc(doc(db, "projects/not-created"), project("draft")));
});

test("primer admin: Auth elegible, creación atómica y bloqueo permanente de otra alta o reactivación", async () => {
  // Base nombrada y efímera en el mismo emulador demo, sin cuentas reales de Auth.
  const app = initializeApp({ projectId }, "bootstrap-test");
  const db = getFirestore(app, "bootstrap-test");
  const operator = "local-operator";
  const auth = { getUser: async uid => ({
    uid, email: "fixture@example.invalid", emailVerified: true, disabled: false, providerData: [{ providerId: "password" }],
  }) };
  try {
    for (const overrides of [{ disabled: true }, { emailVerified: false }, { providerData: [] }, { uid: "mismatch" }]) {
      await assert.rejects(createFirstAdmin({ getUser: async uid => ({ ...await auth.getUser(uid), ...overrides }) }, db, operator), BootstrapRefused);
    }
    await assert.rejects(createFirstAdmin(auth, db, "../unexpected"), BootstrapRefused);
    const ref = db.doc(`users/${operator}`);
    await ref.create({ active: false, role: "editor" });
    await assert.rejects(createFirstAdmin(auth, db, operator), BootstrapRefused);
    await ref.delete(); // Sólo fixture en bootstrap-test.
    await db.doc("users/already-admin").create({ active: true, role: "admin" });
    await assert.rejects(createFirstAdmin(auth, db, operator), BootstrapRefused);
    await db.doc("users/already-admin").delete();
    assert.equal((await db.doc("_ops/firstAdmin").get()).exists, false);
    const result = await Promise.allSettled([operator, "local-other"].map(uid => createFirstAdmin(auth, db, uid)));
    assert.equal(result.filter(r => r.status === "fulfilled").length, 1);
    const winner = (await db.doc("_ops/firstAdmin").get()).get("uid");
    const members = await db.collection("users").get();
    assert.equal(members.size, 1);
    assert.equal(members.docs[0].id, winner);
    assert.equal(members.docs[0].get("active"), true);
    await members.docs[0].ref.update({ active: false });
    await assert.rejects(createFirstAdmin(auth, db, winner), BootstrapRefused);
    assert.equal((await members.docs[0].ref.get()).get("active"), false);
  } finally {
    await deleteApp(app);
  }
});
