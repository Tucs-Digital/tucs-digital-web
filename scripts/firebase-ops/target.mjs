import { parseArgs } from "node:util";
import { getFirebaseWebConfig } from "../../src/lib/firebase/public-config.ts";

export class OperatorError extends Error {}

export function options(extra = {}) {
  return parseArgs({ options: { project: { type: "string" }, ...extra }, strict: true }).values;
}

export function target(project) {
  const web = getFirebaseWebConfig();
  if (!project || project !== web.projectId || project !== process.env.FIREBASE_PROJECT_ID) {
    throw new OperatorError("--project debe coincidir exactamente con ambos project ID del entorno.");
  }
  if (process.env.FIREBASE_AUTH_EMULATOR_HOST || process.env.FIRESTORE_EMULATOR_HOST) {
    throw new OperatorError("Este procedimiento es para el proyecto aprobado, no para emuladores.");
  }
  return web;
}

export function reportFailure(error) {
  // Los errores crudos de HTTP/SDK pueden contener datos del usuario o cabeceras.
  console.error(error instanceof OperatorError ? error.message : "Operación detenida; verificar argumentos, identidad, IAM y conectividad.");
  process.exitCode = 1;
}
