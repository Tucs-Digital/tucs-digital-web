import { test } from "node:test";
import assert from "node:assert/strict";
import { editorialMode } from "../../src/lib/cms/profile.ts";

test("el CMS real es opt-in, sólo en producción y sin emuladores", () => {
  const names = ["NODE_ENV", "TUCS_CMS_MODE", "VERCEL", "VERCEL_ENV", "NEXT_PUBLIC_TUCS_LOCAL_CMS",
    "FIRESTORE_EMULATOR_HOST", "FIREBASE_AUTH_EMULATOR_HOST", "FIREBASE_PROJECT_ID", "NEXT_PUBLIC_FIREBASE_PROJECT_ID"];
  const before = names.map(name => process.env[name]);
  const set = env => {
    for (const name of names) delete process.env[name];
    Object.assign(process.env, env);
  };
  const production = { NODE_ENV: "production", VERCEL: "1", VERCEL_ENV: "production" };
  const enabled = { ...production, TUCS_CMS_MODE: "production" };
  try {
    set(production);
    assert.equal(editorialMode(), "off");
    set(enabled);
    assert.equal(editorialMode(), "production");
    set({ NODE_ENV: "production", TUCS_CMS_MODE: "production" });
    assert.equal(editorialMode(), "production");
    for (const env of [
      { ...enabled, NODE_ENV: "development" },
      { ...enabled, VERCEL_ENV: "preview" },
      { NODE_ENV: "production", TUCS_CMS_MODE: "production", VERCEL: "1" },
      { ...enabled, FIRESTORE_EMULATOR_HOST: "127.0.0.1:8086" },
      { ...enabled, FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9177" },
      { ...enabled, NEXT_PUBLIC_TUCS_LOCAL_CMS: "1" },
      { ...production, TUCS_CMS_MODE: "other" },
    ]) {
      set(env);
      assert.throws(editorialMode);
    }
    const local = { NODE_ENV: "development", NEXT_PUBLIC_TUCS_LOCAL_CMS: "1",
      FIREBASE_PROJECT_ID: "tucs-app", NEXT_PUBLIC_FIREBASE_PROJECT_ID: "tucs-app" };
    set(local);
    assert.equal(editorialMode(), "emulator");
    set({ ...local, TUCS_CMS_MODE: "production" });
    assert.throws(editorialMode);
  } finally {
    names.forEach((name, i) => {
      if (before[i] === undefined) delete process.env[name];
      else process.env[name] = before[i];
    });
  }
});
