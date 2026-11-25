import { AccessDenied, readAdminSession } from "@/lib/auth/admin-session";
import { validSlug } from "@/lib/cms/catalogs";
import { getEditorialStore } from "@/lib/cms/editorial";
import { serviceImageId } from "@/lib/content/service-media";
import { imageHeaders, streamServiceImage } from "@/lib/r2/service-delivery";
import { serviceImageKey, serviceImageStore } from "@/lib/r2/service-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, context: RouteContext<"/api/admin/media/servicios/[slug]/[id]">) {
  const end = (status: number) => new Response(null, { status, headers: imageHeaders });
  try {
    await readAdminSession();
    const { slug, id } = await context.params;
    if (!validSlug(slug) || !serviceImageId.safeParse(id).success) return end(404);
    if (!serviceImageStore()) return end(503);
    const image = await getEditorialStore().doc(`media/${id}`).get();
    if (image.get("serviceSlug") !== slug || image.get("key") !== serviceImageKey(slug, id) ||
        image.get("mimeType") !== "image/webp") return end(404);
    return await streamServiceImage(slug, id, request.signal);
  } catch (error) {
    return end(error instanceof AccessDenied ? error.status : 503);
  }
}
