import { z } from "zod";

const web = z.object({
  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().trim().regex(/^AIza[0-9A-Za-z_-]{35}$/),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: z.hostname(),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().regex(/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/),
  NEXT_PUBLIC_FIREBASE_APP_ID: z.string().regex(/^\d+:\d+:web:[a-zA-Z0-9]+$/),
});

export function getFirebaseWebConfig() {
  // Next reemplaza estas referencias literales durante el build del cliente.
  const result = web.safeParse({
    NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  });
  if (!result.success) {
    throw new Error(`Configuración web de Firebase incompleta o inválida: ${result.error.issues.map(i => i.path[0]).join(", ")}`);
  }
  return {
    apiKey: result.data.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: result.data.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: result.data.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: result.data.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
}
