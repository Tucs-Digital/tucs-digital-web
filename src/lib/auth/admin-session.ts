import "server-only";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import type { DecodedIdToken } from "firebase-admin/auth";
import { getAdminAuth, getAdminFirestore } from "@/lib/firebase/admin";
import { collections } from "@/lib/firebase/collections";
import { localCmsEnabled, qaAppPort, qaCmsEnabled } from "@/lib/firebase/local-cms";

export const sessionTtlSeconds = 8 * 60 * 60;
export const secureCookie = process.env.NODE_ENV === "production";
// Cookies are not isolated by port. Don't overwrite the user's local session during QA.
export const sessionCookie = secureCookie ? "__Host-tucs-session" :
  process.env.NEXT_PUBLIC_TUCS_LOCAL_CMS === "qa" ? "tucs-qa-session" : "tucs-session";

export class AccessDenied extends Error {
  constructor(readonly status: 401 | 403) {
    super(status === 401 ? "Se requiere autenticación." : "Acceso denegado.");
  }
}

async function verify(check: () => Promise<DecodedIdToken>) {
  try {
    return await check();
  } catch (error) {
    // Fallos de configuración/red no son errores de contraseña ni se exponen al cliente.
    const code = error && typeof error === "object" && "code" in error ? error.code : null;
    if (typeof code === "string" && [
      "auth/argument-error", "auth/invalid-id-token", "auth/id-token-expired", "auth/id-token-revoked",
      "auth/invalid-session-cookie", "auth/session-cookie-expired", "auth/session-cookie-revoked",
      "auth/user-disabled", "auth/user-not-found",
    ].includes(code)) throw new AccessDenied(401);
    throw error;
  }
}

async function requireMembership(uid: string) {
  // El titular de una cuenta Firebase no puede escribir este registro desde ningún cliente.
  const membership = await getAdminFirestore().collection(collections.users).doc(uid).get();
  if (membership.get("role") !== "admin" || membership.get("active") !== true) throw new AccessDenied(403);
  return { uid, role: "admin" as const };
}

async function checkLocalHost() {
  if (!localCmsEnabled()) return;
  const port = qaCmsEnabled() ? qaAppPort : 3000;
  const host = (await headers()).get("host")?.toLowerCase();
  if (host !== `localhost:${port}` && host !== `127.0.0.1:${port}`) throw new AccessDenied(403);
}

export async function issueAdminSession(idToken: string) {
  await checkLocalHost();
  const auth = getAdminAuth();
  const token = await verify(() => auth.verifyIdToken(idToken, true));
  const age = Math.floor(Date.now() / 1000) - token.auth_time;
  if (!Number.isFinite(age) || age < 0 || age > 300) throw new AccessDenied(401);
  await requireMembership(token.uid);
  return auth.createSessionCookie(idToken, { expiresIn: sessionTtlSeconds * 1000 });
}

export async function readAdminSession() {
  await checkLocalHost();
  const value = (await cookies()).get(sessionCookie)?.value;
  if (!value) throw new AccessDenied(401);
  const token = await verify(() => getAdminAuth().verifySessionCookie(value, true));
  return requireMembership(token.uid);
}

// Para layouts/páginas. Cada acción o handler debe verificar por separado readAdminSession().
export const requireAdminPage = cache(async () => {
  try {
    return await readAdminSession();
  } catch (error) {
    if (error instanceof AccessDenied && error.status === 401) redirect("/admin/login");
    if (error instanceof AccessDenied) notFound();
    throw new Error("No se pudo verificar el acceso administrativo.");
  }
});
