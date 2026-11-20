import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { cert, deleteApp, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getFirebaseAdminConfig } from "../../src/lib/firebase/admin-config.ts";
import { options, OperatorError, reportFailure, target } from "./target.mjs";
import { validateUid } from "./first-admin.mjs";
import { checkAddress, previousEmail } from "./admin-email-flow.mjs";

// No recibir correo, enlace ni contraseña por argv, stdin redirigido o .env.
async function promptHidden(label) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) throw new OperatorError("Usá tu propia terminal interactiva.");
  const muted = new Writable({ write(_chunk, _encoding, done) { done(); } });
  const rl = createInterface({ input: process.stdin, output: muted, terminal: true, historySize: 0 });
  try {
    process.stdout.write(`${label} (entrada oculta): `);
    return await rl.question("");
  } finally {
    rl.close();
    process.stdout.write("\n");
  }
}

async function requestLink(web, adminAuth, uid, email) {
  const repeated = await promptHidden("Repetí el nuevo correo");
  if (repeated.trim() !== email) throw new OperatorError("Los correos no coinciden.");
  const password = await promptHidden("Contraseña actual de la cuenta de pruebas");
  if (!password) throw new OperatorError("No se ingresó la contraseña.");
  const { initializeApp: initializeClient, deleteApp: closeClient } = await import("firebase/app");
  const { initializeAuth, inMemoryPersistence, signInWithEmailAndPassword, verifyBeforeUpdateEmail } = await import("firebase/auth");
  const client = initializeClient(web, "tucs-email-change");
  try {
    const auth = initializeAuth(client, { persistence: inMemoryPersistence });
    const { user } = await signInWithEmailAndPassword(auth, previousEmail, password);
    if (user.uid !== uid) throw new OperatorError("El login no corresponde al UID autorizado.");
    // Verificar también el proyecto emisor con la credencial Admin antes del envío.
    const decoded = await adminAuth.verifyIdToken(await user.getIdToken(), true);
    if (decoded.uid !== uid) throw new OperatorError("El token no corresponde al UID autorizado.");
    await checkAddress(adminAuth, uid, email);
    await verifyBeforeUpdateEmail(user, email);
    console.info("Solicitud aceptada por Firebase. Abrí el enlace en el buzón nuevo y luego usá --confirm.");
  } finally {
    await closeClient(client);
  }
}

async function run() {
  const { project, uid, check, request, confirm } = options({
    uid: { type: "string" }, check: { type: "boolean" }, request: { type: "boolean" }, confirm: { type: "boolean" },
  });
  if (project !== "tucs-app") throw new OperatorError("Este procedimiento corresponde a tucs-app.");
  validateUid(uid);
  const web = target(project);
  const modes = [check, request, confirm].filter(Boolean).length;
  if (modes > 1) throw new OperatorError("Elegí una sola etapa por ejecución.");
  if (!modes) return console.info("Plan offline: --check consulta disponibilidad; --request solicita el enlace; --confirm verifica Auth y prepara la membresía sin crearla.");
  const input = await promptHidden("Nuevo correo real");
  const app = initializeApp({ projectId: project, credential: cert(getFirebaseAdminConfig()) });
  try {
    const auth = getAuth(app);
    const email = await checkAddress(auth, uid, input, confirm);
    if (check) return console.info("DISPONIBLE: la dirección no figura en otra cuenta del proyecto. No ha sido reservada.");
    if (request) return await requestLink(web, auth, uid, email);
    const db = getFirestore(app);
    const [member] = await db.getAll(db.collection("users").doc(uid), { fieldMask: [] });
    if (member.exists) throw new OperatorError("El documento de membresía ya existe. No sobrescribir.");
    console.info(`VERIFICADO: mismo UID y nuevo correo verificado en Auth. Plan pendiente de autorización: crear sólo users/${uid} con role: admin, active: true, createdAt: serverTimestamp().`);
  } finally {
    await deleteApp(app);
  }
}

run().catch(reportFailure);
