import "server-only";
import { Firestore } from "firebase-admin/firestore";

export const localProject = "demo-tucs-local";
export const localHost = "127.0.0.1:8086";

export function localCmsEnabled() {
  if (!process.env.NEXT_PUBLIC_TUCS_LOCAL_CMS) return false;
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
