import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getFirebaseAdminConfig } from "./admin-config";
import { localCmsEnabled, qaCmsEnabled, qaProject } from "./local-cms";
import { getLocalEditorialStore } from "./local-editorial-store";

function getAdminApp() {
  const name = "tucs-server";
  const existing = getApps().find(app => app.name === name);
  if (existing) return existing;
  const config = getFirebaseAdminConfig();
  return initializeApp({ projectId: config.projectId, credential: cert(config) }, name);
}

export const getAdminAuth = () => {
  if (qaCmsEnabled()) {
    const name = "tucs-qa-auth";
    const app = getApps().find(app => app.name === name) ?? initializeApp({ projectId: qaProject }, name);
    return getAuth(app);
  }
  localCmsEnabled(); // Rechaza configuraciones locales inválidas también antes del login.
  return getAuth(getAdminApp());
};
export const getAdminFirestore = () => localCmsEnabled()
  ? getLocalEditorialStore()
  : getFirestore(getAdminApp());
