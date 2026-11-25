import "client-only";
import { getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFirebaseWebConfig } from "./public-config";

function getClientApp() {
  if (typeof window === "undefined") throw new Error("El SDK web de TUCS requiere un navegador.");
  const name = "tucs-web";
  return getApps().find(app => app.name === name) ?? initializeApp(getFirebaseWebConfig(), name);
}

let qaAuth: Auth | undefined;
export const getClientAuth = () => {
  if (process.env.NEXT_PUBLIC_TUCS_LOCAL_CMS !== "qa") return getAuth(getClientApp());
  if (process.env.NODE_ENV !== "development" || !/^(127\.0\.0\.1|localhost):3277$/.test(window.location.host) ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID !== "demo-tucs-projects") throw new Error("Destino QA inválido.");
  if (!qaAuth) {
    qaAuth = getAuth(getClientApp());
    if (!qaAuth.emulatorConfig) connectAuthEmulator(qaAuth, "http://127.0.0.1:9177", { disableWarnings: true });
  }
  return qaAuth;
};
export const getClientFirestore = () => {
  // Auth del navegador es real. En este perfil el contenido del CMS pasa por
  // el servidor y su base emulada; no entregar un cliente de la base real.
  if (process.env.NEXT_PUBLIC_TUCS_LOCAL_CMS) throw new Error("Usar el adaptador de servidor del CMS local.");
  return getFirestore(getClientApp());
};
