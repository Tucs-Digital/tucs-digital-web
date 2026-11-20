import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { cert } from "firebase-admin/app";
import { getFirebaseAdminConfig } from "../../src/lib/firebase/admin-config.ts";
import { OperatorError, options, reportFailure, target } from "./target.mjs";

const hash = text => createHash("sha256").update(text.replace(/\r\n/g, "\n")).digest("hex");
const signature = index => `${index.queryScope} ${index.fields.filter(f => f.fieldPath !== "__name__")
  .map(f => `${f.fieldPath}:${f.order ?? f.arrayConfig ?? "otro"}`).join(", ")}`;

async function run() {
  const { project, inventory, backup, "test-release": testRelease } = options({
    inventory: { type: "boolean" }, backup: { type: "boolean" }, "test-release": { type: "boolean" },
  });
  if ((backup || testRelease) && !inventory) throw new OperatorError("--backup y --test-release requieren --inventory.");
  target(project);
  const rules = await readFile(new URL("../../firestore.rules", import.meta.url), "utf8");
  const { indexes } = JSON.parse(await readFile(new URL("../../firestore.indexes.json", import.meta.url), "utf8"));
  console.info(`Destino: ${project}, base (default), release cloud.firestore. Reglas locales SHA-256 (LF): ${hash(rules)}`);
  for (const index of indexes) console.info(`${index.collectionGroup}: ${signature(index)}`);
  if (!inventory) return console.info("Plan local: el estado remoto y la clasificación de entorno no se han consultado.");
  const { access_token: token } = await cert(getFirebaseAdminConfig()).getAccessToken();
  async function get(url) {
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, redirect: "error", signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new OperatorError(`Inventario detenido (HTTP ${response.status}). No se modificó ningún recurso.`);
    return response.json();
  }
  const db = `projects/${project}/databases/(default)`;
  const database = await get(`https://firestore.googleapis.com/v1/${db}`);
  if (database.name !== db || database.type !== "FIRESTORE_NATIVE") throw new OperatorError("La base no coincide o no es Firestore Native.");
  const release = await get(`https://firebaserules.googleapis.com/v1/projects/${project}/releases/cloud.firestore`);
  if (!release.rulesetName?.startsWith(`projects/${project}/rulesets/`)) throw new OperatorError("Release de reglas inesperado.");
  const deployed = await get(`https://firebaserules.googleapis.com/v1/${release.rulesetName}`);
  const files = deployed.source?.files;
  if (!files?.length) throw new OperatorError("No se obtuvo el código de las reglas activas.");
  const matches = files.length === 1 && hash(files[0].content) === hash(rules);
  console.info(`Ruleset activo: ${release.rulesetName}. ${matches ? "Idéntico" : "Difiere del local"}; revisar diferencias en consola antes de publicar.`);
  const remote = [];
  let page;
  do {
    const url = new URL(`https://firestore.googleapis.com/v1/${db}/collectionGroups/-/indexes`);
    if (page) url.searchParams.set("pageToken", page);
    const data = await get(url);
    remote.push(...(data.indexes ?? []));
    page = data.nextPageToken;
  } while (page);
  if (backup) {
    const root = fileURLToPath(new URL("../../.firebase/backups/", import.meta.url));
    await mkdir(root, { recursive: true, mode: 0o700 });
    const dir = await mkdtemp(join(root, `${project}-${new Date().toISOString().replace(/[:.]/g, "-")}-`));
    // Conservar el objeto source completo, nombres y contenido originales; no interpretar
    // nombres remotos como rutas de disco. No incluir documentos, usuarios ni credenciales.
    const raw = JSON.stringify({
      capturedAt: new Date().toISOString(), database: database.name, location: database.locationId,
      release, ruleset: deployed, indexes: remote,
    }, null, 2) + "\n";
    const path = join(dir, "firestore-before.json");
    await writeFile(path, raw, { flag: "wx", mode: 0o600 });
    const recovered = await readFile(path, "utf8");
    if (recovered !== raw || JSON.parse(recovered).ruleset.name !== release.rulesetName) {
      throw new OperatorError("No se verificó el respaldo de la release activa.");
    }
    console.info(`Respaldo local verificado: ${relative(process.cwd(), path)}, SHA-256 ${createHash("sha256").update(recovered).digest("hex")}.`);
    console.info(`Inventario: ${files.length} archivo(s) de reglas; ${remote.length} índice(s) compuesto(s) existentes.`);
  }
  for (const index of indexes) {
    const found = remote.find(i => i.name.startsWith(`${db}/collectionGroups/${index.collectionGroup}/indexes/`) && signature(i) === signature(index));
    console.info(`${index.collectionGroup} ${signature(index)}: ${found ? found.state : "falta"}`);
  }
  console.info("Inventario de sólo lectura. Conservar todos los índices ajenos al plan.");
  if (testRelease) {
    if (!matches) throw new OperatorError("La release activa no corresponde al archivo aprobado.");
    // El motor remoto evalúa la fuente de la release: NO se envían writes a Firestore.
    const testCases = ["projects", "services"].flatMap(collection => {
      const path = `/databases/(default)/documents/${collection}/smoke`;
      return [
        { expectation: "ALLOW", request: { method: "get", path }, resource: { data: { status: "published" } } },
        { expectation: "DENY", request: { method: "get", path }, resource: { data: { status: "draft" } } },
        { expectation: "DENY", request: { method: "delete", path }, resource: { data: { status: "published" } } },
      ];
    });
    testCases.push({ expectation: "DENY", request: {
      method: "create", path: "/databases/(default)/documents/users/self", auth: { uid: "self", token: {} },
      resource: { data: { role: "admin", active: true } },
    } });
    const response = await fetch(`https://firebaserules.googleapis.com/v1/projects/${project}:test`, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(30000),
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ source: deployed.source, testSuite: { testCases } }),
    });
    if (!response.ok) throw new OperatorError(`Evaluación de reglas no completada (HTTP ${response.status}).`);
    const result = await response.json();
    if (result.issues?.some(i => i.severity === "ERROR") || result.testResults?.length !== testCases.length ||
        !result.testResults.every(r => r.state === "SUCCESS")) throw new OperatorError("Alguna expectativa de la release no se cumplió.");
    console.info("Release: lecturas publicadas permitidas; borradores, borrados anónimos y autoasignación de rol denegados en el simulador remoto.");
  }
}

run().catch(reportFailure);
