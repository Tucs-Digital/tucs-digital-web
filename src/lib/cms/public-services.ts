import "server-only";
import { FieldPath, type DocumentSnapshot } from "firebase-admin/firestore";
import { connection } from "next/server";
import { cache } from "react";
import { validSlug } from "./catalogs";
import { currentService } from "./services";
import type { ServiceContent } from "./schema";
import { editorialEnabled, getEditorialStore } from "./editorial";
import { serviceDefaults } from "@/lib/content/service-defaults";
import type { PublishedService, ServiceFeed } from "@/lib/content/services";
import { priceLabel } from "@/lib/content/prices";

export const serviceBaseline: readonly PublishedService[] = serviceDefaults.map(item => ({ ...item, price: "A cotizar", briefArea: item.id }));
const fields = ["name", "summary", "sortOrder", "priceMode", "amountMinor", "currency", "icon", "featured", "longDescription", "features",
  "audience", "scope", "exclusions", "faq", "briefArea", "status", "media"];

function published(row: DocumentSnapshot, featuredOnly = false): PublishedService | null {
  if (!row.exists || row.get("status") !== "published") return null;
  const data = currentService(row);
  if (!data || !validSlug(row.id)) throw new Error("Invalid service projection");
  if (featuredOnly && data.featured === false) return null;
  return serviceView(row.id, data);
}

export function serviceView(id: string, data: ServiceContent): PublishedService {
  return { id, title: data.name, text: data.summary, featured: data.featured, page: data.page,
    media: data.media,
    icon: data.icon ?? serviceDefaults.find(item => item.id === id)?.icon ?? "strategy",
    longDescription: data.longDescription, features: data.features, price: priceLabel(data),
    audience: data.audience, scope: data.scope, exclusions: data.exclusions, faq: data.faq,
    briefArea: data.briefArea === null ? undefined : data.briefArea ?? serviceDefaults.find(item => item.id === id)?.id };
}

async function withDeadline<T>(read: Promise<T>) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([read, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("Firestore deadline")), 3500);
    })]);
  } finally { clearTimeout(timer); }
}

export const readPublishedServices = cache(async function (featuredOnly: boolean): Promise<ServiceFeed> {
  // El modo editorial nunca sustituye vacíos, archivados o fallos con la base estática.
  if (!editorialEnabled()) return { state: "ready", services: serviceBaseline };
  await connection();
  try {
    const rows = await withDeadline(getEditorialStore().collection("services")
      .where("status", "==", "published").orderBy("sortOrder").orderBy(FieldPath.documentId()).select(...fields).get());
    return { state: "ready", services: rows.docs.flatMap(row => {
      const item = published(row, featuredOnly);
      return item ? [item] : [];
    }) };
  } catch {
    console.warn("[cms/services] Catálogo publicado no disponible.");
    return { state: "unavailable", services: [] };
  }
});

export async function readPublishedService(slug: string): Promise<PublishedService | "unavailable" | null> {
  if (!validSlug(slug)) return null;
  await connection();
  if (!editorialEnabled()) return serviceBaseline.find(item => item.id === slug) ?? null;
  try {
    const store = getEditorialStore();
    const [row] = await withDeadline(store.getAll(store.collection("services").doc(slug), { fieldMask: [...fields, "page"] }));
    return published(row);
  } catch {
    console.warn("[cms/services] Ficha pública no disponible.");
    return "unavailable";
  }
}
