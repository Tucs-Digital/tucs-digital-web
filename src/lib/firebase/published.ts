import "client-only";
import { collection, doc, orderBy, query, where } from "firebase/firestore";
import { getClientFirestore } from "./client";
import { collections } from "./collections";

// Construir una referencia no lee la base. Las reglas siguen siendo la autoridad.
export function publishedProjects(featuredOnly = false) {
  return query(collection(getClientFirestore(), collections.projects), where("status", "==", "published"),
    ...(featuredOnly ? [where("featured", "==", true)] : []), orderBy("sortOrder"));
}

export function publishedServices() {
  return query(collection(getClientFirestore(), collections.services), where("status", "==", "published"), orderBy("sortOrder"));
}

export function publicSettingsRef() {
  return doc(getClientFirestore(), collections.settings, "global");
}
