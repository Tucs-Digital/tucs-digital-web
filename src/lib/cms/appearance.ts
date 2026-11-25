import "server-only";
import { FieldValue, type DocumentSnapshot } from "firebase-admin/firestore";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth/admin-session";
import { appearanceChange, fallbackSiteTheme, siteTheme } from "@/lib/content/site-appearance";
import { editorialEnabled, getEditorialStore } from "./editorial";
import { EditorialError, revision } from "./store";

const path = "siteSettings/appearance";
const versionOf = (doc: DocumentSnapshot) => doc.updateTime ? revision(doc.updateTime) : null;

export async function readPublicTheme() {
  if (!editorialEnabled()) return fallbackSiteTheme;
  await connection();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const entry = await Promise.race([
      getEditorialStore().doc(path).get(),
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("Firestore deadline")), 2000); }),
    ]);
    return siteTheme.safeParse(entry.get("theme")).data ?? fallbackSiteTheme;
  } catch {
    console.warn("[cms/appearance] No se pudo leer el tema predeterminado.");
    return fallbackSiteTheme;
  } finally { if (timer) clearTimeout(timer); }
}

export async function readAppearanceEditor() {
  await requireAdminPage();
  if (!editorialEnabled()) notFound();
  const entry = await getEditorialStore().doc(path).get();
  return { theme: siteTheme.safeParse(entry.get("theme")).data ?? fallbackSiteTheme, version: versionOf(entry) };
}

export async function publishAppearance(uid: string, body: unknown) {
  const parsed = appearanceChange.safeParse(body);
  if (!parsed.success) throw new EditorialError(422, "Elegí Claro u Oscuro.");
  const db = getEditorialStore();
  const ref = db.doc(path);
  await db.runTransaction(async tx => {
    const [member, entry] = await tx.getAll(db.doc(`users/${uid}`), ref);
    if (member.get("role") !== "admin" || member.get("active") !== true) throw new EditorialError(403, "La cuenta no tiene acceso editorial.");
    if (parsed.data.version !== versionOf(entry)) throw new EditorialError(409, "El tema cambió. Recargá para revisar la versión vigente.");
    tx.set(ref, { theme: parsed.data.theme, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  });
}
