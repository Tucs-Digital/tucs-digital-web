import "server-only";
import { FieldPath, type Firestore } from "firebase-admin/firestore";
import { projectCovers } from "../content/project-covers.ts";
import type { PublicationStatus } from "../firebase/collections";
import { catalogs, validSlug, type Catalog } from "./catalogs.ts";
import { legacyProject } from "./projects.ts";

export type StatusCounts = Record<PublicationStatus | "total", number>;

export async function countByStatus(db: Firestore, collection: typeof catalogs[Catalog]["collection"]): Promise<StatusCounts> {
  const count = async (status: PublicationStatus) => (await db.collection(collection).where("status", "==", status).count().get()).data().count;
  const [draft, published, archived] = await Promise.all([count("draft"), count("published"), count("archived")]);
  return { draft, published, archived, total: draft + published + archived };
}

async function readHighlights(db: Firestore) {
  // Usa el índice existente y la misma validación de proyección que el sitio público.
  const rows = await db.collection("projects").where("status", "==", "published").where("featured", "==", true)
    .orderBy("sortOrder").orderBy(FieldPath.documentId())
    .select("status", "title", "summary", "featured", "sortOrder", "category", "cover", "website").limit(3).get();
  return rows.docs.flatMap(row => {
    const fields = legacyProject(row);
    if (!validSlug(row.id) || !fields) return [];
    const { title, category, cover } = fields;
    return [{ slug: row.id, title, category, cover: cover ? { src: projectCovers[cover.id].src, alt: cover.alt } : null }];
  });
}

export async function readDashboardOverview(db: Firestore, editable: boolean) {
  const kinds: Catalog[] = editable ? ["proyectos", "servicios", "planes"] : ["proyectos", "servicios"];
  const [summary, highlights] = await Promise.all([
    Promise.all(kinds.map(async kind => {
      const counts = await countByStatus(db, catalogs[kind].collection).catch(() => null);
      return { kind, counts };
    })),
    readHighlights(db).catch(() => null),
  ]);
  return { summary, highlights };
}

export type DashboardOverview = Awaited<ReturnType<typeof readDashboardOverview>>;
