import { test } from "node:test";
import assert from "node:assert/strict";
import { localCmsEnabled } from "../../src/lib/firebase/local-cms.ts";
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
