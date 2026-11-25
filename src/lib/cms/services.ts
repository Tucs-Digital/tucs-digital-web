import "server-only";
import type { DocumentSnapshot, Firestore } from "firebase-admin/firestore";
import { serviceChange, serviceContent, serviceFields } from "./schema.ts";
import { EditorialError, mutatePublication, parseDraft, parseProjection } from "./store.ts";

export const currentService = (service: DocumentSnapshot) => parseProjection(service, serviceFields);
export const serviceDraftContent = (draft: DocumentSnapshot) => parseDraft(draft, serviceContent);

export async function saveLocalService(db: Firestore, uid: string, body: unknown) {
  const parsed = serviceChange.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new EditorialError(422, `Revisá ${issue.path.join(".") || "el formulario"}: ${issue.message}`);
  }
  await mutatePublication(db, uid, "services", parsed.data, serviceContent, serviceFields);
}
