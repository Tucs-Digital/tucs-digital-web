import "server-only";
import type { DocumentSnapshot, Firestore } from "firebase-admin/firestore";
import { planChange, planContent, planFields } from "./schema.ts";
import { currentService } from "./services.ts";
import { EditorialError, mutatePublication, parseDraft, parseProjection } from "./store.ts";

export const currentPlan = (doc: DocumentSnapshot) => parseProjection(doc, planFields);
export const planDraftContent = (doc: DocumentSnapshot) => parseDraft(doc, planContent);

export async function saveLocalPlan(db: Firestore, uid: string, body: unknown) {
  const parsed = planChange.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new EditorialError(422, `Revisá ${issue.path.join(".") || "el formulario"}: ${issue.message}`);
  }
  await mutatePublication(db, uid, "plans", parsed.data, planContent, planFields, async (tx, { serviceSlug }) => {
    const service = currentService(await tx.get(db.collection("services").doc(serviceSlug)));
    if (service?.status !== "published") throw new EditorialError(409, "Publicá primero el servicio vinculado.");
  });
}
