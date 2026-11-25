import "server-only";
import { getAdminFirestore } from "../firebase/admin";
import { editorialMode } from "./profile";

export { editorialMode } from "./profile";

export function editorialEnabled() {
  return editorialMode() !== "off";
}

export function getEditorialStore() {
  if (!editorialEnabled()) throw new Error("El CMS editorial no está habilitado.");
  return getAdminFirestore();
}
