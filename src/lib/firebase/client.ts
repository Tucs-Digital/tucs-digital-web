import "client-only";
import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFirebaseWebConfig } from "./public-config";

function getClientApp() {
  if (typeof window === "undefined") throw new Error("El SDK web de TUCS requiere un navegador.");
  const name = "tucs-web";
  return getApps().find(app => app.name === name) ?? initializeApp(getFirebaseWebConfig(), name);
}

export const getClientAuth = () => getAuth(getClientApp());
export const getClientFirestore = () => {
  // Auth del navegador es real. En este perfil el contenido del CMS pasa por
  // el servidor y su base emulada; no entregar un cliente de la base real.
  if (process.env.NEXT_PUBLIC_TUCS_LOCAL_CMS) throw new Error("Usar el adaptador de servidor del CMS local.");
  return getFirestore(getClientApp());
};
