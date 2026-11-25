import "server-only";
import type { DocumentSnapshot, Firestore } from "firebase-admin/firestore";
import { projectChange, projectContent, projectFields } from "./schema.ts";
import { EditorialError, editorialDraft, editorialVersion, mutatePublication, parseDraft, parseProjection } from "./store.ts";

export const projectDraft = editorialDraft;
export const projectVersion = editorialVersion;
export const legacyProject = (project: DocumentSnapshot) => parseProjection(project, projectFields);
export const draftContent = (draft: DocumentSnapshot) => parseDraft(draft, projectContent);

export async function saveLocalProject(db: Firestore, uid: string, body: unknown) {
  const parsed = projectChange.safeParse(body);
  if (!parsed.success) throw new EditorialError(422, `Revisá ${parsed.error.issues[0].path.join(".") || "el formulario"}.`);
  await mutatePublication(db, uid, "projects", parsed.data, projectContent, projectFields);
}
