import type { NextRequest } from "next/server";
import { AccessDenied, readAdminSession } from "@/lib/auth/admin-session";
import { sameOrigin } from "@/lib/auth/same-origin";
import { publishAppearance } from "@/lib/cms/appearance";
import { editorialEnabled } from "@/lib/cms/editorial";
import { EditorialError } from "@/lib/cms/store";

export const runtime = "nodejs";
const headers = { "Cache-Control": "private, no-store" };
const error = (status: number, message: string) => Response.json({ error: message }, { status, headers });

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return error(403, "Origen no permitido.");
  try {
    const { uid } = await readAdminSession();
    if (!editorialEnabled()) return error(403, "La edición no está habilitada en este entorno.");
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return error(415, "Se requiere JSON.");
    let data: unknown;
    try { data = await request.json(); } catch { return error(400, "Contenido inválido."); }
    await publishAppearance(uid, data);
    return new Response(null, { status: 204, headers });
  } catch (cause) {
    if (cause instanceof EditorialError || cause instanceof AccessDenied) return error(cause.status, cause.message);
    return error(503, "No se pudo publicar el tema.");
  }
}
