import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth/admin-session";
import { serviceIndexChange, serviceIndexContent, serviceIndexDefaults, serviceIndexProjection, serviceIndexSlug } from "@/lib/content/service-index";
import { editorialEnabled, getEditorialStore } from "./editorial";
import { EditorialError, editorialDraft, editorialVersion, mutatePublication, parseDraft, parseProjection } from "./store";

const collection = "siteSettings";
export const readServiceIndex = cache(async () => {
  if (!editorialEnabled()) return serviceIndexDefaults;
  await connection();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const entry = await Promise.race([
      getEditorialStore().collection(collection).doc(serviceIndexSlug).get(),
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("Firestore deadline")), 3500); }),
    ]);
    return entry.get("status") === "published" ? parseProjection(entry, serviceIndexProjection) ?? serviceIndexDefaults : serviceIndexDefaults;
  } catch {
    console.warn("[cms/services-index] No se pudo leer el encabezado publicado.");
    return serviceIndexDefaults;
  } finally { if (timer) clearTimeout(timer); }
});

export async function readServiceIndexEditor() {
  await requireAdminPage();
  if (!editorialEnabled()) notFound();
  const store = getEditorialStore();
  const ref = store.collection(collection).doc(serviceIndexSlug);
  const [entry, draft] = await store.getAll(ref, editorialDraft(ref));
  if (!entry.exists && !draft.exists) return undefined;
  const version = editorialVersion(entry, draft);
  const status = entry.get("status");
  const live = parseProjection(entry, serviceIndexProjection);
  const fields = draft.exists ? parseDraft(draft, serviceIndexContent) : live;
  if (!version || !fields || (status !== "published" && status !== "draft")) {
    throw new Error("El catálogo requiere revisión antes de editarse.");
  }
  return { slug: serviceIndexSlug, fields, version, status: status as "published" | "draft", canPublish: draft.exists || status === "draft",
    publishedTitle: status === "published" ? live?.title ?? null : null };
}

export async function saveServiceIndex(uid: string, body: unknown) {
  const parsed = serviceIndexChange.safeParse(body);
  if (!parsed.success) throw new EditorialError(422, parsed.error.issues[0].message);
  await mutatePublication(getEditorialStore(), uid, collection, parsed.data, serviceIndexContent, serviceIndexProjection);
}
