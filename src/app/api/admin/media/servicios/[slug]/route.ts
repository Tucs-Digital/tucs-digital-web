import { randomUUID } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import type { NextRequest } from "next/server";
import { AccessDenied, readAdminSession } from "@/lib/auth/admin-session";
import { sameOrigin } from "@/lib/auth/same-origin";
import { isCatalogStatus, validSlug } from "@/lib/cms/catalogs";
import { getEditorialStore } from "@/lib/cms/editorial";
import { ImageUploadError, prepareServiceImage } from "@/lib/r2/service-image";
import { imageHeaders } from "@/lib/r2/service-delivery";
import { serviceImageKey, serviceImageStore } from "@/lib/r2/service-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (error: string, status: number) => Response.json({ error }, { status, headers: imageHeaders });

export async function POST(request: NextRequest, context: RouteContext<"/api/admin/media/servicios/[slug]">) {
  if (!sameOrigin(request)) return reply("Origen no permitido.", 403);
  try {
    const { uid } = await readAdminSession();
    const { slug } = await context.params;
    if (!validSlug(slug)) return reply("La ficha no existe.", 404);
    const bucket = serviceImageStore();
    if (!bucket) return reply("La carga de imágenes no está habilitada.", 503);
    const db = getEditorialStore();
    const service = db.doc(`services/${slug}`);
    if (!isCatalogStatus((await service.get()).get("status"))) return reply("Guardá el borrador antes de subir imágenes.", 404);

    const { data, width, height } = await prepareServiceImage(request);
    const id = randomUUID(), key = serviceImageKey(slug, id);
    const put = await bucket.object(key, { data, signal: request.signal });
    await put.body?.cancel().catch(() => {});
    if (!put.ok) {
      console.warn("[service-media] R2 PutObject rejected", { status: put.status });
      return reply("No se pudo guardar la imagen en R2.", 503);
    }

    await db.runTransaction(async tx => {
      const [membership, entry] = await tx.getAll(db.doc(`users/${uid}`), service);
      if (membership.get("role") !== "admin" || membership.get("active") !== true) throw new AccessDenied(403);
      if (!isCatalogStatus(entry.get("status"))) throw new ImageUploadError(404, "La ficha ya no está disponible.");
      tx.create(db.doc(`media/${id}`), {
        key, serviceSlug: slug, mimeType: "image/webp", size: data.byteLength, width, height, uploadedBy: uid,
        createdAt: FieldValue.serverTimestamp(),
      });
    });
    return Response.json({ id }, { status: 201, headers: imageHeaders });
  } catch (error) {
    if (error instanceof AccessDenied || error instanceof ImageUploadError) return reply(error.message, error.status);
    return reply("No se pudo confirmar la subida de la imagen.", 503);
  }
}
