import "server-only";
import { storedImageLimit } from "./service-image";
import { serviceImageKey, serviceImageStore } from "./service-storage";

export const imageHeaders = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin",
};

export async function streamServiceImage(slug: string, id: string, signal: AbortSignal) {
  const store = serviceImageStore();
  if (!store) return new Response(null, { status: 503, headers: imageHeaders });
  const object = await store.object(serviceImageKey(slug, id), { signal });
  const length = Number(object.headers.get("content-length"));
  // The only supported objects are the bounded, re-encoded output of prepareServiceImage.
  if (!object.ok || !object.body || object.headers.get("content-type") !== "image/webp" ||
      !Number.isSafeInteger(length) || length < 1 || length > storedImageLimit) {
    await object.body?.cancel().catch(() => {});
    return new Response(null, { status: object.status === 404 ? 404 : 503, headers: imageHeaders });
  }
  return new Response(object.body, { headers: { ...imageHeaders, "Content-Type": "image/webp", "Content-Length": String(length) } });
}
