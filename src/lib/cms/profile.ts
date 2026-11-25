import "server-only";
import { localCmsEnabled } from "../firebase/local-cms.ts";

export function editorialMode() {
  const local = localCmsEnabled();
  const mode = process.env.TUCS_CMS_MODE;
  if (!mode) return local ? "emulator" : "off";
  if (mode !== "production") throw new Error("TUCS_CMS_MODE no es válido.");
  // Nunca activar el perfil real en Preview, desarrollo o contra emuladores.
  if (local || process.env.NODE_ENV !== "production" ||
    ((process.env.VERCEL || process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production") ||
    process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST) {
    throw new Error("El CMS de producción requiere un runtime de producción sin emuladores.");
  }
  return "production";
}
