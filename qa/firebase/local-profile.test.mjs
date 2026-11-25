import { test } from "node:test";
import assert from "node:assert/strict";
import { localCmsEnabled, qaCmsEnabled, qaProject, qaAuthHost, qaFirestoreHost } from "../../src/lib/firebase/local-cms.ts";
import { getLocalEditorialStore } from "../../src/lib/firebase/local-editorial-store.ts";
import { checkAddress, previousEmail } from "../../scripts/firebase-ops/admin-email-flow.mjs";

test("el perfil híbrido sólo admite desarrollo y Auth real; nunca se degrada a producción", () => {
  process.env.NEXT_PUBLIC_TUCS_LOCAL_CMS = "1";
  process.env.FIREBASE_PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = "tucs-app";
  delete process.env.FIREBASE_AUTH_EMULATOR_HOST;
  delete process.env.FIRESTORE_EMULATOR_HOST;
  delete process.env.VERCEL;
  process.env.NODE_ENV = "development";
  assert.equal(localCmsEnabled(), true);
  const local = getLocalEditorialStore();
  assert.equal(local, getLocalEditorialStore());
  process.env.NODE_ENV = "production";
  assert.throws(localCmsEnabled);
  assert.throws(getLocalEditorialStore);
  delete process.env.NEXT_PUBLIC_TUCS_LOCAL_CMS;
  assert.throws(getLocalEditorialStore, /perfil local/);
  process.env.NEXT_PUBLIC_TUCS_LOCAL_CMS = "1";
  process.env.NODE_ENV = "development";
  process.env.VERCEL = "1";
  assert.throws(localCmsEnabled);
  delete process.env.VERCEL;
  process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
  assert.throws(localCmsEnabled);
});

test("cambio futuro: dirección ocupada, IAM desconocido o falta de verificación impiden avanzar", async () => {
  const uid = "local-fixture", email = "new@example.test";
  const user = { uid, email: previousEmail, emailVerified: false, providerData: [{ providerId: "password" }] };
  const auth = { getUser: async () => user, getUserByEmail: async () => ({ uid: "other" }) };
  await assert.rejects(checkAddress(auth, uid, email), /ocupada/);
  auth.getUserByEmail = async () => { throw Error("IAM"); };
  await assert.rejects(checkAddress(auth, uid, email), /IAM/);
  auth.getUserByEmail = async () => { throw Object.assign(Error(), { code: "auth/user-not-found" }); };
  assert.equal(await checkAddress(auth, uid, email), email);
  user.email = email;
  auth.getUserByEmail = async () => user;
  await assert.rejects(checkAddress(auth, uid, email, true), /no confirma/);
  user.emailVerified = true;
  assert.equal(await checkAddress(auth, uid, email, true), email);
});

test("QA requiere ambos emuladores de loopback y rechaza IAM, proyecto real y producción", () => {
  const names = ["NEXT_PUBLIC_TUCS_LOCAL_CMS", "NODE_ENV", "VERCEL", "FIREBASE_PROJECT_ID",
    "NEXT_PUBLIC_FIREBASE_PROJECT_ID", "FIREBASE_AUTH_EMULATOR_HOST", "FIRESTORE_EMULATOR_HOST",
    "FIREBASE_CLIENT_EMAIL", "FIREBASE_PRIVATE_KEY"];
  const before = names.map(name => process.env[name]);
  try {
    Object.assign(process.env, {
      NEXT_PUBLIC_TUCS_LOCAL_CMS: "qa", NODE_ENV: "development", FIREBASE_PROJECT_ID: qaProject,
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: qaProject, FIREBASE_AUTH_EMULATOR_HOST: qaAuthHost, FIRESTORE_EMULATOR_HOST: qaFirestoreHost,
      FIREBASE_CLIENT_EMAIL: "", FIREBASE_PRIVATE_KEY: "",
    });
    delete process.env.VERCEL;
    assert.equal(qaCmsEnabled(), true);
    assert.equal(localCmsEnabled(), true);
    for (const [name, value] of [
      ["FIREBASE_CLIENT_EMAIL", "fixture@example.invalid"], ["FIREBASE_PRIVATE_KEY", "not-a-key"],
      ["FIREBASE_PROJECT_ID", "tucs-app"], ["FIREBASE_AUTH_EMULATOR_HOST", "127.0.0.1:9099"],
      ["FIRESTORE_EMULATOR_HOST", "127.0.0.1:8086"], ["NODE_ENV", "production"], ["VERCEL", "1"],
    ]) {
      const valid = process.env[name];
      process.env[name] = value;
      assert.throws(localCmsEnabled, /QA/);
      if (valid === undefined) delete process.env[name];
      else process.env[name] = valid;
    }
  } finally {
    names.forEach((name, i) => {
      if (before[i] === undefined) delete process.env[name];
      else process.env[name] = before[i];
    });
  }
});
