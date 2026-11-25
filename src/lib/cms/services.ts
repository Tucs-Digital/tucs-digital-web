import "server-only";
import type { DocumentSnapshot, Firestore, Transaction } from "firebase-admin/firestore";
import { serviceChange, serviceContent, serviceFields, type ServiceContent } from "./schema.ts";
import { EditorialError, mutatePublication, parseDraft, parseProjection } from "./store.ts";
import { serviceImages } from "../content/service-media.ts";

export const currentService = (service: DocumentSnapshot) => parseProjection(service, serviceFields);
export const serviceDraftContent = (draft: DocumentSnapshot) => parseDraft(draft, serviceContent);

export async function saveService(db: Firestore, uid: string, body: unknown) {
  const parsed = serviceChange.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new EditorialError(422, `Revisá ${issue.path.join(".") || "el formulario"}: ${issue.message}`);
  }
  const checkMedia = async (tx: Transaction, fields: ServiceContent) => {
    const images = serviceImages(fields.media);
    if (!images.length) return;
    const docs = await tx.getAll(...images.map(image => db.doc(`media/${image.id}`)));
    if (docs.some(doc => !doc.exists || doc.get("serviceSlug") !== parsed.data.slug || doc.get("mimeType") !== "image/webp")) {
      throw new EditorialError(422, "Una imagen no pertenece a esta ficha o no terminó de subirse.");
    }
  };
  await mutatePublication(db, uid, "services", parsed.data, serviceContent, serviceFields, checkMedia, checkMedia);
}
