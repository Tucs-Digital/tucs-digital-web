import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { sameOrigin } from "@/lib/auth/same-origin";
import { AccessDenied, readAdminSession } from "@/lib/auth/admin-session";
import { editorialEnabled, getEditorialStore } from "@/lib/cms/editorial";
import { isCatalog } from "@/lib/cms/catalogs";
import { EditorialError } from "@/lib/cms/store";
import { saveProject } from "@/lib/cms/projects";
import { saveService } from "@/lib/cms/services";
import { savePlan } from "@/lib/cms/plans";

export const runtime = "nodejs";
const headers = { "Cache-Control": "private, no-store" };
const fail = (status: number, error: string) => NextResponse.json({ error }, { status, headers });

export async function POST(req: NextRequest, context: RouteContext<"/api/admin/catalog/[catalog]">) {
  if (!sameOrigin(req)) return fail(403, "Origen no permitido.");
  let stage = "verificar sesión";
  try {
    const member = await readAdminSession();
    if (!editorialEnabled()) return fail(403, "La edición no está habilitada en este entorno.");
    const { catalog } = await context.params;
    if (!isCatalog(catalog)) return fail(404, "Catálogo desconocido.");
    if (req.headers.get("content-type")?.split(";")[0] !== "application/json") return fail(415, "Se requiere JSON.");
    let body: unknown;
    try { body = await req.json(); } catch { return fail(400, "Contenido inválido."); }
    stage = "abrir catálogo";
    const store = getEditorialStore();
    stage = "guardar ficha";
    if (catalog === "proyectos") await saveProject(store, member.uid, body);
    else if (catalog === "servicios") await saveService(store, member.uid, body);
    else await savePlan(store, member.uid, body);
    return new NextResponse(null, { status: 204, headers });
  } catch (e) {
    if (e instanceof AccessDenied || e instanceof EditorialError) return fail(e.status, e.message);
    // El texto crudo del SDK puede contener el documento o datos de Auth.
    const reference = randomUUID();
    const code = e instanceof Error && "code" in e &&
      (typeof e.code === "number" || /^[a-z/_-]{2,70}$/i.test(String(e.code))) ? e.code : undefined;
    console.error("[cms/catalog]", { reference, stage, code,
      type: e instanceof Error ? e.name : typeof e,
      frames: e instanceof Error ? e.stack?.split("\n").filter(line => /^\s+at\s/.test(line)).slice(0, 4).map(line => line.trim()) : undefined });
    const error = stage === "verificar sesión" ? "No se pudo verificar la sesión." : "No se pudo confirmar el guardado.";
    return NextResponse.json({ error: `${error} Referencia: ${reference}` }, {
      status: 503, headers: { ...headers, "X-Request-Id": reference },
    });
  }
}
