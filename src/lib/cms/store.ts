import "server-only";
import { FieldValue, type Firestore, type Timestamp } from "firebase-admin/firestore";
import { catalogs, isCatalog, type Catalog } from "./catalogs.ts";
import { changeSchema } from "./schema.ts";

export class EditorialError extends Error {
  readonly status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}
export function revision(time: Timestamp) { return `${time.seconds}:${time.nanoseconds}`; }

// La API provee el store de loopback y el UID de la cookie verificada, nunca del body.
export async function saveLocalEntry(db: Firestore, uid: string, kind: Catalog, body: unknown) {
  if (!isCatalog(kind)) throw new EditorialError(403, "Catálogo no habilitado para edición.");
  const parsed = changeSchema(kind).safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new EditorialError(422, `Revisá ${issue.path.join(".") || "el formulario"}: ${issue.message}`);
  }
  const { slug, fields, version } = parsed.data;
  const ref = db.collection(catalogs[kind].collection).doc(slug);
  await db.runTransaction(async tx => {
    const [member, current] = await tx.getAll(db.collection("users").doc(uid), ref);
    if (member.get("role") !== "admin" || member.get("active") !== true) throw new EditorialError(403, "La cuenta no tiene acceso editorial.");
    if (version === null) {
      if (current.exists) throw new EditorialError(409, "Ese slug ya existe. Elegí otro.");
      tx.create(ref, { ...fields, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    } else {
      if (!current.updateTime || revision(current.updateTime) !== version) {
        throw new EditorialError(409, "La ficha cambió desde que la abriste. Recargá para revisar la versión vigente.");
      }
      tx.update(ref, { ...fields, updatedAt: FieldValue.serverTimestamp() });
    }
  });
}
