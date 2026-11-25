import type { NextRequest } from "next/server";
import { AccessDenied, readAdminSession } from "@/lib/auth/admin-session";
import { sameOrigin } from "@/lib/auth/same-origin";
import { editorialEnabled } from "@/lib/cms/editorial";
import { saveServiceIndex } from "@/lib/cms/service-index";
import { EditorialError } from "@/lib/cms/store";

export const runtime = "nodejs";
const headers = { "Cache-Control": "private, no-store" };
const fail = (status: number, error: string) => Response.json({ error }, { status, headers });

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail(403, "Origen no permitido.");
  try {
    const { uid } = await readAdminSession();
    if (!editorialEnabled()) return fail(403, "La edición no está habilitada en este entorno.");
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return fail(415, "Se requiere JSON.");
    let body: unknown;
    try { body = await request.json(); } catch { return fail(400, "Contenido inválido."); }
    await saveServiceIndex(uid, body);
    return new Response(null, { status: 204, headers });
  } catch (error) {
    if (error instanceof AccessDenied || error instanceof EditorialError) return fail(error.status, error.message);
    return fail(503, "No se pudo confirmar el guardado del catálogo.");
  }
}
