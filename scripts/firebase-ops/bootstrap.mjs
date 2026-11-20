import { cert, deleteApp, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getFirebaseAdminConfig } from "../../src/lib/firebase/admin-config.ts";
import { BootstrapRefused, createFirstAdmin, validateUid } from "./first-admin.mjs";
import { options, reportFailure, target } from "./target.mjs";

async function run() {
  const { project, uid, apply } = options({ uid: { type: "string" }, apply: { type: "boolean" } });
  target(project);
  validateUid(uid);
  console.info(`Plan: ${project}/(default), crear users/${uid} y _ops/firstAdmin; Auth sólo lectura.`);
  if (!apply) return console.info("Sólo plan local. No se contactó Firebase.");
  const app = initializeApp({ projectId: project, credential: cert(getFirebaseAdminConfig()) });
  try {
    await createFirstAdmin(getAuth(app), getFirestore(app), uid);
    console.info("Primer administrador aprovisionado.");
  } finally {
    await deleteApp(app);
  }
}

run().catch(error => {
  if (error instanceof BootstrapRefused) { console.error(error.message); process.exitCode = 1; }
  else reportFailure(error);
});
