import { NextRequest, NextResponse } from "next/server";
import { sameOrigin } from "@/lib/auth/same-origin";
import { qaCmsEnabled } from "@/lib/firebase/local-cms";
import {
  AccessDenied, issueAdminSession, readAdminSession, secureCookie, sessionCookie, sessionTtlSeconds,
} from "@/lib/auth/admin-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store" };
const options = { httpOnly: true, secure: secureCookie, sameSite: "strict", path: "/" } as const;

function failed(error: unknown) {
  return NextResponse.json(
    { error: error instanceof AccessDenied ? error.message : "Autenticación no disponible." },
    { status: error instanceof AccessDenied ? error.status : 503, headers },
  );
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return failed(new AccessDenied(403));
  const bearer = request.headers.get("authorization") ?? "";
  try {
    // Only the guarded Auth Emulator uses JWTs with an empty signature segment.
    const bearerPattern = qaCmsEnabled() ? /^Bearer ([\w-]+\.[\w-]+\.[\w-]*)$/ : /^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/;
    const token = bearer.length <= 8192 && bearerPattern.exec(bearer)?.[1];
    if (!token) return failed(new AccessDenied(401));
    const session = await issueAdminSession(token);
    const response = new NextResponse(null, { status: 204, headers });
    response.cookies.set(sessionCookie, session, { ...options, maxAge: sessionTtlSeconds });
    return response;
  } catch (error) {
    return failed(error);
  }
}

export async function GET() {
  try {
    return NextResponse.json(await readAdminSession(), { headers });
  } catch (error) {
    return failed(error);
  }
}

export function DELETE(request: NextRequest) {
  if (!sameOrigin(request)) return failed(new AccessDenied(403));
  const response = new NextResponse(null, { status: 204, headers });
  response.cookies.set(sessionCookie, "", { ...options, maxAge: 0 });
  return response;
}
