import type { NextRequest } from "next/server";

export function sameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const url = new URL(origin);
    return url.origin === origin && url.protocol === request.nextUrl.protocol &&
      url.host === request.headers.get("host")?.toLowerCase();
  } catch {
    return false;
  }
}
