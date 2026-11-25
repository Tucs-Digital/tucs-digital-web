import { validSlug } from "@/lib/cms/catalogs";
import { readPublishedService } from "@/lib/cms/public-services";
import { serviceImageId } from "@/lib/content/service-media";
import { imageHeaders, streamServiceImage } from "@/lib/r2/service-delivery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, context: RouteContext<"/media/servicios/[slug]/[id]">) {
  const end = (status: number) => new Response(null, { status, headers: imageHeaders });
  try {
    const { slug, id } = await context.params;
    if (!validSlug(slug) || !serviceImageId.safeParse(id).success) return end(404);
    const service = await readPublishedService(slug);
    if (service === "unavailable") return end(503);
    const visible = service && (service.media?.cover?.id === id ||
      (!service.page?.hidden.includes("gallery") && service.media?.gallery.some(image => image.id === id)));
    if (!visible) return end(404);
    return await streamServiceImage(slug, id, request.signal);
  } catch {
    return end(503);
  }
}
