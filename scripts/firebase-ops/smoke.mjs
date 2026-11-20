import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { options, OperatorError, reportFailure, target } from "./target.mjs";
import { validateUid } from "./first-admin.mjs";

async function askCredentials() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) throw new OperatorError("Usar una terminal interactiva propia.");
  const muted = new Writable({ write(_chunk, _encoding, done) { done(); } });
  const terminal = createInterface({ input: process.stdin, output: muted, terminal: true, historySize: 0 });
  try {
    process.stdout.write("Correo de la cuenta aprobada (entrada oculta): ");
    const email = await terminal.question("");
    process.stdout.write("\nContraseña (entrada oculta): ");
    return { email: email.trim(), password: await terminal.question("") };
  } finally {
    terminal.close();
    process.stdout.write("\n");
  }
}

const send = (url, init = {}) => fetch(url, { ...init, redirect: "error", signal: AbortSignal.timeout(20000) });
async function expect(response, status, label) {
  if (response.status !== status) throw new OperatorError(`${label}: HTTP ${response.status}; se esperaba ${status}.`);
}

async function run() {
  const { project, uid, run: approved } = options({ uid: { type: "string" }, run: { type: "boolean" } });
  validateUid(uid);
  const web = target(project);
  if (!approved) return console.info(`Plan local: autenticar UID indicado en ${project}, probar sesión en localhost:3000 y consultas anónimas; sin escrituras de contenido.`);
  const origin = "http://localhost:3000";
  const session = `${origin}/api/admin/session`;
  const admin = `${origin}/admin`;
  async function expectLoginRedirect(label) {
    const response = await send(admin, { redirect: "manual" });
    const location = response.headers.get("location");
    if (response.status !== 307 || !location || new URL(location, origin).href !== `${origin}/admin/login`) {
      throw new OperatorError(`${label}: no redirigió al login del CMS.`);
    }
  }
  await expectLoginRedirect("/admin anónimo");
  await expect(await send(session), 401, "Sesión anónima");
  const credentials = await askCredentials();
  const login = await send(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(web.apiKey)}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...credentials, returnSecureToken: true }),
  });
  await expect(login, 200, "Login Email/Password");
  const { localId, idToken } = await login.json();
  if (localId !== uid || !idToken) throw new OperatorError("La cuenta autenticada no es la aprobada.");
  const issued = await send(session, { method: "POST", headers: { Origin: origin, Authorization: `Bearer ${idToken}` } });
  await expect(issued, 204, "Emisión de sesión");
  const setCookie = issued.headers.getSetCookie().find(c => /^(?:__Host-)?tucs-session=/.test(c));
  if (!setCookie || !/;\s*HttpOnly(?:;|$)/i.test(setCookie)) throw new OperatorError("Falta cookie HttpOnly.");
  const Cookie = setCookie.split(";")[0];
  try {
    const check = await send(session, { headers: { Cookie } });
    await expect(check, 200, "Lectura de sesión");
    const member = await check.json();
    if (member.uid !== uid || member.role !== "admin") throw new OperatorError("Sesión inesperada.");
    await expect(await send(`${origin}/api/admin/access`, { headers: { Cookie } }), 204, "Acceso autorizado");
    const panel = await send(admin, { headers: { Cookie } });
    await expect(panel, 200, "/admin autorizado");
    if (!(await panel.text()).includes("Panel de contenido")) throw new OperatorError("El panel no se pudo cargar.");
    for (const collectionId of ["projects", "services"]) {
      const url = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents:runQuery?key=${encodeURIComponent(web.apiKey)}`;
      const read = status => send(url, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ structuredQuery: {
          from: [{ collectionId }], select: { fields: [{ fieldPath: "status" }] }, limit: 1,
          ...(status ? { where: { fieldFilter: { field: { fieldPath: "status" }, op: "EQUAL", value: { stringValue: status } } } } : {}),
        } }),
      });
      const published = await read("published");
      await expect(published, 200, `Consulta publicada ${collectionId}`);
      const rows = await published.json();
      if (!Array.isArray(rows) || rows.some(r => r.error || (r.document && r.document.fields?.status?.stringValue !== "published"))) {
        throw new OperatorError("Proyección pública inesperada.");
      }
      for (const status of ["draft", null]) {
        const blocked = await read(status);
        await expect(blocked, 403, `Consulta privada ${collectionId}`);
        // runQuery también puede devolver el error como elemento de un stream JSON.
        const body = await blocked.json();
        const errors = Array.isArray(body) ? body : [body];
        if (!errors.length || !errors.every(row => row?.error?.status === "PERMISSION_DENIED")) {
          throw new OperatorError("Denegación inesperada.");
        }
      }
      console.info(`${collectionId}: filtro publicado permitido (${rows.some(r => r.document) ? "con documento" : "sin documentos"}); borradores y lista sin filtro denegados.`);
    }
  } finally {
    const logout = await send(session, { method: "DELETE", headers: { Cookie, Origin: origin } });
    await expect(logout, 204, "Logout");
    if (!logout.headers.getSetCookie().some(c => c.startsWith(`${Cookie.split("=")[0]}=`) && /;\s*Max-Age=0(?:;|$)/i.test(c))) {
      throw new OperatorError("El logout no expiró la cookie esperada.");
    }
  }
  await expectLoginRedirect("/admin tras descartar cookie");
  console.info("Auth, cookie, membresía, /admin y consultas verificados. Sin documentos de prueba.");
}

run().catch(reportFailure);
