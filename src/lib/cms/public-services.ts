import "server-only";
import { FieldPath, type DocumentSnapshot } from "firebase-admin/firestore";
import { connection } from "next/server";
import { validSlug } from "./catalogs";
import { currentService } from "./services";
import { localCmsEnabled } from "@/lib/firebase/local-cms";
import { getLocalEditorialStore } from "@/lib/firebase/local-editorial-store";
import { serviceDefaults } from "@/lib/content/service-defaults";
import type { PublishedService, ServiceFeed } from "@/lib/content/services";
import { priceLabel } from "@/lib/content/prices";

export const serviceBaseline: readonly PublishedService[] = serviceDefaults.map(item => ({ ...item, price: "A cotizar", briefArea: item.id }));
const fields = ["name", "summary", "sortOrder", "priceMode", "amountMinor", "currency", "icon", "featured", "longDescription", "features",
  "audience", "scope", "exclusions", "faq", "briefArea", "status"];

function published(row: DocumentSnapshot, featuredOnly = false): PublishedService | null {
  if (!row.exists || row.get("status") !== "published") return null;
  const data = currentService(row);
  if (!data || !validSlug(row.id)) throw new Error("Invalid service projection");
  if (featuredOnly && data.featured === false) return null;
  return { id: row.id, title: data.name, text: data.summary, featured: data.featured,
    icon: data.icon ?? serviceDefaults.find(item => item.id === row.id)?.icon ?? "strategy",
    longDescription: data.longDescription, features: data.features, price: priceLabel(data),
    audience: data.audience, scope: data.scope, exclusions: data.exclusions, faq: data.faq,
    briefArea: data.briefArea === null ? undefined : data.briefArea ?? serviceDefaults.find(item => item.id === row.id)?.id };
}

async function withDeadline<T>(read: Promise<T>) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([read, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("Firestore deadline")), 3500);
    })]);
  } finally { clearTimeout(timer); }
}

export async function readPublishedServices(featuredOnly: boolean): Promise<ServiceFeed> {
  // Perfil sin CMS: presentación histórica sin conexión. Con el perfil local
  // activo, no se sustituyen vacíos/retirados ni fallos con contenido anterior.
  if (!localCmsEnabled()) return { state: "ready", services: serviceBaseline };
  await connection();
  try {
    const rows = await withDeadline(getLocalEditorialStore().collection("services")
      .where("status", "==", "published").orderBy("sortOrder").orderBy(FieldPath.documentId()).select(...fields).get());
    return { state: "ready", services: rows.docs.flatMap(row => {
      const item = published(row, featuredOnly);
      return item ? [item] : [];
    }) };
  } catch {
    console.warn("[cms/services] Catálogo publicado no disponible.");
    return { state: "unavailable", services: [] };
  }
}

export async function readPublishedService(slug: string): Promise<PublishedService | "unavailable" | null> {
  if (!validSlug(slug)) return null;
  if (!localCmsEnabled()) return serviceBaseline.find(item => item.id === slug) ?? null;
  await connection();
  try {
    const store = getLocalEditorialStore();
    const [row] = await withDeadline(store.getAll(store.collection("services").doc(slug), { fieldMask: fields }));
    return published(row);
  } catch {
    console.warn("[cms/services] Ficha pública no disponible.");
    return "unavailable";
  }
}
