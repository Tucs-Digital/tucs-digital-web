import { FieldValue } from "firebase-admin/firestore";
import { localHost, localProject, openLocalStore } from "../../src/lib/firebase/local-cms.ts";
import { validateUid } from "./first-admin.mjs";
import { options, OperatorError, reportFailure } from "./target.mjs";

async function run() {
  const { project, uid, apply } = options({ uid: { type: "string" }, apply: { type: "boolean" } });
  if (project !== localProject) throw new OperatorError("Sólo se admite demo-tucs-local.");
  validateUid(uid);
  console.info(`Plan: ${localProject}/(default) en ${localHost}; crear sólo users/${uid} con role: admin, active: true, createdAt: serverTimestamp().`);
  if (!apply) return console.info("Plan offline. No se contactó Firebase.");
  const db = openLocalStore();
  try {
    await db.collection("users").doc(uid).create({ role: "admin", active: true, createdAt: FieldValue.serverTimestamp() });
    console.info("Membresía creada sólo en el emulador local.");
  } catch (error) {
    if (error.code === 6) throw new OperatorError("La membresía ya existe; no se sobrescribió.");
    throw error;
  } finally {
    await db.terminate();
  }
}

run().catch(reportFailure);
