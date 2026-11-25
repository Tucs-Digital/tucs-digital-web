import "server-only";
import { FieldPath } from "firebase-admin/firestore";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth/admin-session";
import { localCmsEnabled } from "@/lib/firebase/local-cms";
import { getAdminFirestore } from "@/lib/firebase/admin";
import { editorialEnabled, getEditorialStore } from "./editorial";
import { catalogs, validSlug, type Catalog } from "./catalogs";
import { editorialDraft, editorialVersion } from "./store";
import { draftContent, legacyProject } from "./projects";
import { currentService, serviceDraftContent } from "./services";
import { currentPlan, planDraftContent } from "./plans";

export async function adminReadStore() {
  await requireAdminPage();
  if (process.env.NODE_ENV === "development" && !localCmsEnabled()) {
    throw new Error("Iniciá el panel con npm run dev:cms-local.");
  }
  return getAdminFirestore();
}

export async function readServiceEditor(slug: string) {
  await requireAdminPage();
  if (!editorialEnabled() || !validSlug(slug)) notFound();
  const db = getEditorialStore();
  const ref = db.collection("services").doc(slug);
  const [service, draft] = await db.getAll(ref, editorialDraft(ref));
  if (!service.exists) notFound();
  const version = editorialVersion(service, draft);
  const live = currentService(service);
  const fields = draft.exists ? serviceDraftContent(draft) : live;
  const status = service.get("status");
  if (!version || !fields || (status !== "draft" && status !== "published" && status !== "archived")) {
    throw new Error("La ficha de servicio requiere revisión antes de editarse.");
  }
  return { slug, version, status: status as "draft" | "published" | "archived", fields,
    canPublish: draft.exists || status !== "published", publishedTitle: status === "published" ? live?.name ?? null : null };
}

export async function readProjectEditor(slug: string) {
  await requireAdminPage();
  if (!editorialEnabled() || !validSlug(slug)) notFound();
  const db = getEditorialStore();
  const ref = db.collection("projects").doc(slug);
  const [project, draft] = await db.getAll(ref, editorialDraft(ref));
  if (!project.exists) notFound();
  const version = editorialVersion(project, draft);
  const status = project.get("status");
  const legacy = legacyProject(project);
  const fields = draft.exists ? draftContent(draft) : legacy;
  if (!version || !fields ||
    (status !== "draft" && status !== "published" && status !== "archived")) {
    throw new Error("La ficha requiere revisión antes de editarse.");
  }
  return {
    slug, version, status: status as "draft" | "published" | "archived",
    fields, canPublish: draft.exists || status !== "published",
    publishedTitle: status === "published" ? legacy?.title ?? null : null,
  };
}

export async function readPlanEditor(slug: string) {
  await requireAdminPage();
  if (!editorialEnabled() || !validSlug(slug)) notFound();
  const db = getEditorialStore();
  const ref = db.collection("plans").doc(slug);
  const [plan, draft] = await db.getAll(ref, editorialDraft(ref));
  if (!plan.exists) notFound();
  const version = editorialVersion(plan, draft);
  const live = currentPlan(plan);
  const fields = draft.exists ? planDraftContent(draft) : live;
  const status = plan.get("status");
  if (!version || !fields || (status !== "draft" && status !== "published" && status !== "archived")) {
    throw new Error("El plan requiere revisión antes de editarse.");
  }
  return { slug, version, status: status as "draft" | "published" | "archived",
    fields, canPublish: draft.exists || status !== "published",
    publishedTitle: status === "published" ? live?.title ?? null : null };
}

export async function planServiceOptions() {
  await requireAdminPage();
  if (!editorialEnabled()) notFound();
  const db = getEditorialStore();
  const found = await db.collection("services").where("status", "==", "published")
    .orderBy("sortOrder").orderBy(FieldPath.documentId()).select("name").get();
  return found.docs.flatMap(d => {
    const title = d.get("name");
    return validSlug(d.id) && typeof title === "string" ? [{ slug: d.id, title }] : [];
  });
}

export async function listCatalog(kind: Catalog, cursor?: string) {
  await requireAdminPage();
  const editable = editorialEnabled();
  if (kind === "planes" && !editable) notFound();
  const db = await adminReadStore();
  const meta = catalogs[kind];
  let query = db.collection(meta.collection).orderBy("sortOrder").orderBy(FieldPath.documentId());
  if (cursor !== undefined) {
    const [pos, id, extra] = cursor.split(":");
    if (!/^\d+$/.test(pos) || !Number.isSafeInteger(Number(pos)) || !validSlug(id) || extra !== undefined) notFound();
    query = query.startAfter(Number(pos), id);
  }
  const docs = (await query.select(meta.titleKey, "status", "sortOrder", ...(kind === "planes" ? ["serviceSlug"] : [])).limit(21).get()).docs;
  const page = docs.slice(0, 20);
  const drafts = editable && page.length > 0
    ? await db.getAll(...page.map(d => editorialDraft(d.ref))) : [];
  const items = page.map((d, index) => {
    const status = String(d.get("status"));
    const draft = drafts[index];
    const serviceSlug = kind === "planes" ? draft?.get("serviceSlug") ?? d.get("serviceSlug") : undefined;
    return {
      id: d.id,
      title: String((status === "published" ? d.get(meta.titleKey) : draft?.get(meta.titleKey) ?? d.get(meta.titleKey)) ?? d.id),
      status, order: Number(d.get("sortOrder")), pending: status === "published" && !!draft?.exists,
      serviceSlug: validSlug(serviceSlug) ? serviceSlug : undefined,
    };
  });
  const last = items.at(-1);
  return { items, next: last && docs.length > 20 ? `${last.order}:${last.id}` : null };
}
