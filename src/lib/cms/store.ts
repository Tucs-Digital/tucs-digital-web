import "server-only";
import { FieldValue, Timestamp, type DocumentSnapshot, type Firestore, type Transaction } from "firebase-admin/firestore";
import type { ZodType } from "zod";

export class EditorialError extends Error {
  readonly status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}
export function revision(time: Timestamp) { return `${time.seconds}:${time.nanoseconds}`; }

export const editorialDraft = (ref: DocumentSnapshot["ref"]) => ref.collection("editorial").doc("draft");
export const editorialVersion = (item: DocumentSnapshot, draft: DocumentSnapshot) =>
  item.updateTime ? `${revision(item.updateTime)}/${draft.updateTime ? revision(draft.updateTime) : "-"}` : null;

export function parseProjection<T>(item: DocumentSnapshot, schema: ZodType<T>): T | null {
  const { createdAt, updatedAt, ...data } = item.data() ?? {};
  void createdAt; void updatedAt;
  const parsed = schema.safeParse(data);
  return parsed.success ? parsed.data : null;
}

export function parseDraft<T>(draft: DocumentSnapshot, schema: ZodType<T>): T | null {
  const { updatedAt, ...fields } = draft.data() ?? {};
  if (!(updatedAt instanceof Timestamp)) return null;
  const parsed = schema.safeParse(fields);
  return parsed.success ? parsed.data : null;
}

type Editable = { sortOrder: number };
type Change<T> = { slug: string; action: "save"; version: string | null; fields: T }
  | { slug: string; action: "publish" | "archive"; version: string };

// Sólo para catálogos server-only. La API fija el destino, la colección y el UID verificado.
export async function mutatePublication<T extends Editable>(db: Firestore, uid: string, collection: "projects" | "services" | "plans" | "siteSettings",
  change: Change<T>, content: ZodType<T>, projection: ZodType<T & { status: "draft" | "published" | "archived" }>,
  checkPublish?: (tx: Transaction, fields: T) => Promise<void>, checkSave?: (tx: Transaction, fields: T) => Promise<void>) {
  const ref = db.collection(collection).doc(change.slug);
  const draftRef = editorialDraft(ref);
  const now = () => FieldValue.serverTimestamp();
  await db.runTransaction(async tx => {
    const [member, current, draft] = await tx.getAll(db.collection("users").doc(uid), ref, draftRef);
    if (member.get("role") !== "admin" || member.get("active") !== true) throw new EditorialError(403, "La cuenta no tiene acceso editorial.");
    if (change.version !== editorialVersion(current, draft) || (!current.exists && draft.exists)) {
      throw new EditorialError(409, change.version === null ? "Ese slug ya existe. Elegí otro."
        : "La ficha cambió desde que la abriste. Recargá para revisar la versión vigente.");
    }
    const status = current.get("status");
    const legacy = current.exists ? parseProjection(current, projection) : null;
    const shell = current.exists && draft.exists && (status === "draft" || status === "archived") &&
      Object.keys(current.data()!).every(key => ["status", "sortOrder", "createdAt", "updatedAt"].includes(key));
    if (current.exists && (!(current.get("createdAt") instanceof Timestamp) || (!legacy && !shell))) {
      throw new EditorialError(409, "La ficha previa requiere revisión antes de migrarse.");
    }
    if (change.action === "save") {
      await checkSave?.(tx, change.fields);
      if (!current.exists) {
        tx.create(ref, { status: "draft", sortOrder: change.fields.sortOrder, createdAt: now(), updatedAt: now() });
      } else if (shell && status === "draft") {
        tx.update(ref, { sortOrder: change.fields.sortOrder, updatedAt: now() });
      }
      tx.set(draftRef, { ...change.fields, updatedAt: now() });
      return;
    }
    if (change.action === "archive") {
      if (!current.exists || status === "archived") throw new EditorialError(409, "No hay una ficha activa para archivar.");
      tx.update(ref, { status: "archived", updatedAt: now() });
      return;
    }
    const candidate = draft.exists ? parseDraft(draft, content) : legacy && status !== "published"
      ? Object.fromEntries(Object.entries(legacy).filter(([key]) => key !== "status")) : null;
    const fields = content.safeParse(candidate);
    if (!current.exists || !fields.success) throw new EditorialError(409, "Guardá un borrador válido antes de publicar.");
    await checkPublish?.(tx, fields.data);
    tx.set(ref, { ...fields.data, status: "published", createdAt: current.get("createdAt"), updatedAt: now() });
    if (draft.exists) tx.delete(draftRef);
  });
}
