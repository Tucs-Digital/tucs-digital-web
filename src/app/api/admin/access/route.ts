import { AccessDenied, readAdminSession } from "@/lib/auth/admin-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Sonda de acceso para el smoke. Un Route Handler no hereda la guarda del layout.
export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    await readAdminSession();
    return new Response(null, { status: 204, headers });
  } catch (error) {
    return new Response(null, { status: error instanceof AccessDenied ? error.status : 503, headers });
  }
}
