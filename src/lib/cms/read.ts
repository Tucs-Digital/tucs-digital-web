import "server-only";
import { FieldPath } from "firebase-admin/firestore";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth/admin-session";
import { localCmsEnabled } from "@/lib/firebase/local-cms";
import { getAdminFirestore } from "@/lib/firebase/admin";
import { catalogs, validSlug, type Catalog } from "./catalogs";
import { projectFields, serviceFields } from "./schema";
import { revision } from "./store";

export async function adminReadStore() {
  await requireAdminPage();
  if (process.env.NODE_ENV === "development" && !localCmsEnabled()) {
    throw new Error("Iniciá el panel con npm run dev:cms-local.");
  }
  return getAdminFirestore();
}

export async function readEditor(kind: Catalog, slug: string) {
  const db = await adminReadStore();
  if (!localCmsEnabled() || !validSlug(slug)) notFound();
  const snap = await db.collection(catalogs[kind].collection).doc(slug).get();
  if (!snap.exists || !snap.updateTime) notFound();
  const raw = { ...snap.data() };
  delete raw.createdAt;
  delete raw.updatedAt;
  const fields = (kind === "proyectos" ? projectFields : serviceFields).safeParse(raw);
  if (!fields.success) throw new Error("La ficha no coincide con el esquema editorial.");
  return { slug, version: revision(snap.updateTime), fields: fields.data };
}

export async function listCatalog(kind: Catalog, cursor?: string) {
  const db = await adminReadStore();
  const meta = catalogs[kind];
  let query = db.collection(meta.collection).orderBy("sortOrder").orderBy(FieldPath.documentId());
  if (cursor !== undefined) {
    const [pos, id, extra] = cursor.split(":");
    if (!/^\d+$/.test(pos) || !Number.isSafeInteger(Number(pos)) || !validSlug(id) || extra !== undefined) notFound();
    query = query.startAfter(Number(pos), id);
  }
  const docs = (await query.select(meta.titleKey, "status", "sortOrder").limit(21).get()).docs;
  const items = docs.slice(0, 20).map(d => ({
    id: d.id, title: String(d.get(meta.titleKey)), status: String(d.get("status")), order: Number(d.get("sortOrder")),
  }));
  const last = items.at(-1);
  return { items, next: last && docs.length > 20 ? `${last.order}:${last.id}` : null };
}
