import "server-only";
import { createPrivateKey } from "node:crypto";
import { z } from "zod";

const server = z.object({
  FIREBASE_PROJECT_ID: z.string().regex(/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/),
  FIREBASE_CLIENT_EMAIL: z.email(),
  FIREBASE_PRIVATE_KEY: z.string().trim().min(1),
});

export function getFirebaseAdminConfig() {
  const result = server.safeParse({
    FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
    FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL,
    FIREBASE_PRIVATE_KEY: process.env.FIREBASE_PRIVATE_KEY,
  });
  if (!result.success) {
    throw new Error(`Configuración privada de Firebase incompleta o inválida: ${result.error.issues.map(i => i.path[0]).join(", ")}`);
  }
  const { FIREBASE_PROJECT_ID: projectId, FIREBASE_CLIENT_EMAIL: clientEmail } = result.data;
  if (process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID && process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID !== projectId) {
    throw new Error("Los project ID de Firebase web y Admin no coinciden.");
  }
  const privateKey = result.data.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n");
  try {
    if (!privateKey.startsWith("-----BEGIN PRIVATE KEY-----") || createPrivateKey(privateKey).asymmetricKeyType !== "rsa") {
      throw new Error();
    }
  } catch {
    throw new Error("FIREBASE_PRIVATE_KEY debe ser una clave privada RSA PEM de la cuenta de servicio.");
  }
  if (process.env.FIREBASE_AUTH_EMULATOR_HOST || process.env.FIRESTORE_EMULATOR_HOST) {
    throw new Error("No se permite combinar el adaptador Admin con credenciales y hosts de emulador.");
  }
  return { projectId, clientEmail, privateKey };
}
