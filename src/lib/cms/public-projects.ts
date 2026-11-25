import "server-only";
import { FieldPath, type DocumentSnapshot } from "firebase-admin/firestore";
import { connection } from "next/server";
import { validSlug } from "./catalogs";
import { legacyProject } from "./projects";
import { localCmsEnabled } from "@/lib/firebase/local-cms";
import { getLocalEditorialStore } from "@/lib/firebase/local-editorial-store";
import type { ProjectFeed, PublishedProject } from "@/lib/content/projects";
import { projectCovers } from "@/lib/content/project-covers";

const publicFields = ["status", "title", "summary", "featured", "sortOrder", "category", "cover", "website"];

function published(row: DocumentSnapshot): PublishedProject | null {
  if (!row.exists || row.get("status") !== "published") return null;
  const data = legacyProject(row);
  if (!data || !validSlug(row.id)) throw new Error("Invalid public project");
  return {
    slug: row.id, title: data.title, summary: data.summary, category: data.category,
    cover: data.cover ? { src: projectCovers[data.cover.id].src, alt: data.cover.alt } : undefined,
    website: data.website?.url,
  };
}

async function withinDeadline<T>(read: Promise<T>) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([read, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("Firestore deadline")), 3500);
    })]);
  } finally { clearTimeout(timer); }
}

export async function readPublishedProjects(featuredOnly: boolean): Promise<ProjectFeed> {
  // La entrega local no habilita lector remoto ni hace conexiones durante el build.
  if (!localCmsEnabled()) return { state: "ready", projects: [] };
  await connection();
  try {
    let query = getLocalEditorialStore().collection("projects").where("status", "==", "published");
    if (featuredOnly) query = query.where("featured", "==", true);
    const rows = await withinDeadline(query.orderBy("sortOrder").orderBy(FieldPath.documentId()).select(...publicFields).get());
    return { state: "ready", projects: rows.docs.flatMap(row => {
      const dto = published(row);
      return dto ? [dto] : [];
    }) };
  } catch {
    // No devolver payloads, detalles del SDK ni contenido anterior tras retirar una ficha.
    console.warn("[cms/projects] Archivo publicado no disponible.");
    return { state: "unavailable", projects: [] };
  }
}

export async function readPublishedProject(slug: string): Promise<PublishedProject | "unavailable" | null> {
  if (!validSlug(slug) || !localCmsEnabled()) return null;
  await connection();
  try {
    const store = getLocalEditorialStore();
    const [row] = await withinDeadline(store.getAll(store.collection("projects").doc(slug), { fieldMask: publicFields }));
    return published(row);
  } catch {
    console.warn("[cms/projects] Ficha pública no disponible.");
    return "unavailable";
  }
}
