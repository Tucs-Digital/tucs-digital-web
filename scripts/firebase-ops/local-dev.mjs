import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
if (process.env.NODE_ENV === "production" || process.env.VERCEL) throw new Error("Este perfil es sólo para desarrollo local.");
const result = spawnSync(process.execPath, [next, "dev", "--hostname", "127.0.0.1", "--port", "3000"], {
  stdio: "inherit", env: { ...process.env, NEXT_PUBLIC_TUCS_LOCAL_CMS: "1" },
});
process.exitCode = result.status ?? 1;
