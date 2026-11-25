import "server-only";
import { Firestore } from "firebase-admin/firestore";

export const localProject = "demo-tucs-local";
export const localHost = "127.0.0.1:8086";

// QA is a separate, fully emulated profile: no IAM, no real Auth, no shared data.
export const qaProject = "demo-tucs-projects";
export const qaFirestoreHost = "127.0.0.1:8177";
export const qaAuthHost = "127.0.0.1:9177";
export const qaAppPort = 3277;

export function qaCmsEnabled() {
  if (process.env.NEXT_PUBLIC_TUCS_LOCAL_CMS !== "qa") return false;
  if (process.env.NODE_ENV !== "development" || process.env.VERCEL ||
    process.env.FIREBASE_PROJECT_ID !== qaProject || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID !== qaProject ||
    process.env.FIREBASE_CLIENT_EMAIL || process.env.FIREBASE_PRIVATE_KEY ||
    process.env.FIRESTORE_EMULATOR_HOST !== qaFirestoreHost || process.env.FIREBASE_AUTH_EMULATOR_HOST !== qaAuthHost) {
    throw new Error("El perfil QA sólo admite los emuladores aislados y no permite credenciales reales.");
  }
  return true;
}

export function localCmsEnabled() {
  if (!process.env.NEXT_PUBLIC_TUCS_LOCAL_CMS) return false;
  if (qaCmsEnabled()) return true;
  if (process.env.NEXT_PUBLIC_TUCS_LOCAL_CMS !== "1" || process.env.NODE_ENV !== "development" ||
      process.env.VERCEL || process.env.FIREBASE_PROJECT_ID !== "tucs-app" ||
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID !== "tucs-app" ||
      process.env.FIREBASE_AUTH_EMULATOR_HOST || process.env.FIRESTORE_EMULATOR_HOST) {
    throw new Error("El perfil CMS local requiere next dev, Auth real de tucs-app y el emulador en loopback.");
  }
  return true;
}

export function openLocalStore() {
  // El SDK da prioridad a FIRESTORE_EMULATOR_HOST sobre settings.host.
  if (process.env.FIRESTORE_EMULATOR_HOST && process.env.FIRESTORE_EMULATOR_HOST !== localHost) {
    throw new Error("Destino de emulador inesperado.");
  }
  // Canal local sin TLS: el SDK usa la credencial del emulador; no pasar cert().
  return new Firestore({ projectId: localProject, host: localHost, ssl: false });
}

export function openQaStore() {
  if (!qaCmsEnabled()) throw new Error("El almacén QA requiere el perfil aislado.");
  return new Firestore({ projectId: qaProject, host: qaFirestoreHost, ssl: false });
}
