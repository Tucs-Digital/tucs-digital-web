import { createHash } from "node:crypto";
import { type NextRequest } from "next/server";
import { z } from "zod";
import { services } from "@/lib/content/home";
import { sameOrigin } from "@/lib/auth/same-origin";

const project = z.strictObject({
  nombre: z.string().trim().min(2).max(100),
  correo: z.email().max(254),
  servicio: z.enum(services.map(service => service.id)),
  objetivo: z.string().trim().min(12).max(2000),
  empresa: z.string().trim().max(120).optional(),
  website: z.literal("").optional(),
});
const mail = z.object({ key: z.string().trim().min(1), from: z.email(), to: z.email() });
const mailAccepted = z.object({ id: z.string().min(1) });
const maxBytes = 16_384;
const recent = new Map<string, number[]>();
let total: number[] = [];

function consume(email: string) {
  const now = Date.now();
  total = total.filter(time => time > now - 60_000);
  if (total.length >= 20) return false;
  const since = now - 15 * 60_000;
  for (const [key, strikes] of recent) {
    if (strikes.at(-1)! <= since) recent.delete(key);
  }
  const hash = createHash("sha256").update(email.toLowerCase()).digest("hex");
  const strikes = (recent.get(hash) ?? []).filter(time => time > since);
  if (strikes.length >= 3) return false;
  recent.set(hash, [...strikes, now]);
  total.push(now);
  return true;
}

async function readProject(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) return null;
  let bytes = 0;
  let body = "";
  const decoder = new TextDecoder();
  try {
    for (;;) {
      const entry = await reader.read();
      if (entry.done) return JSON.parse(body + decoder.decode());
      bytes += entry.value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        return null;
      }
      body += decoder.decode(entry.value, { stream: true });
    }
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

const error = (status: number, message: string, headers?: HeadersInit) =>
  Response.json({ sent: false, message }, { status, headers });

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return error(403, "El origen de la solicitud no es válido.");
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return error(415, "El formato de la solicitud no es válido.");
  }
  if (Number(request.headers.get("content-length")) > maxBytes) return error(413, "La consulta es demasiado larga.");
  const result = project.safeParse(await readProject(request));
  if (!result.success) return error(400, "Revisá el nombre, el correo, el tipo de proyecto y la descripción.");
  const cfg = mail.safeParse({
    key: process.env.RESEND_API_KEY, from: process.env.RESEND_FROM_EMAIL, to: process.env.CONTACT_TO_EMAIL,
  });
  if (!cfg.success) return error(503, "El envío todavía no está disponible. Podés descargar el resumen.");
  const { nombre, correo, servicio, objetivo, empresa } = result.data;
  if (!consume(correo)) return error(429, "Alcanzaste el límite de envíos. Intentá más tarde.", { "Retry-After": "900" });

  const title = services.find(item => item.id === servicio)!.title;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.data.key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": createHash("sha256").update(JSON.stringify([nombre, correo, servicio, objetivo, empresa ?? ""])).digest("hex"),
      },
      body: JSON.stringify({
        from: cfg.data.from, to: [cfg.data.to], reply_to: correo,
        subject: `Nuevo proyecto · ${title}`,
        text: `Nombre: ${nombre}\nCorreo: ${correo}\nTipo de proyecto: ${title}${empresa ? `\nEmpresa o marca: ${empresa}` : ""}\n\nDescripción:\n${objetivo}`,
      }),
      signal: AbortSignal.timeout(9_000),
    });
    if (response.ok && mailAccepted.safeParse(await response.json()).success) return Response.json({ sent: true });
  } catch {
    // Never return provider internals, secrets, or submitted personal information.
  }
  return error(502, "No pudimos confirmar el envío. Podés reintentar o descargar el resumen.");
}
