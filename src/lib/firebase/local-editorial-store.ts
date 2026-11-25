import "server-only";
import { localCmsEnabled, openLocalStore, openQaStore, qaCmsEnabled } from "./local-cms.ts";

let store: ReturnType<typeof openLocalStore> | undefined;

// Punto de entrada propio para el catálogo: nunca importar el adaptador IAM
// ni resolver una base real. Validar el perfil incluso si el cliente ya existe.
export function getLocalEditorialStore() {
  if (!localCmsEnabled()) throw new Error("La edición requiere el perfil local.");
  return store ??= qaCmsEnabled() ? openQaStore() : openLocalStore();
}
