import { Firestore, FieldValue } from "firebase-admin/firestore";
import { projectFields } from "../../src/lib/cms/schema.ts";

const project = "demo-tucs-local";
const host = "127.0.0.1:8086";
const fixtures = [
  ["demo-estudio-norte", "Demo / Estudio Norte", "Sitio editorial de arquitectura. El concepto organiza obras por tipología y usa la luz y la materia para guiar la lectura del portafolio.", "Arquitectura / Web editorial", "norte", "Ilustración editorial en tonos arena, con una fachada de hormigón y el título Materia y luz.", 10, true],
  ["demo-tienda-oliva", "Demo / Tienda Oliva", "Concepto de ecommerce con un catálogo navegable, fichas de producto y un recorrido de compra pensado para móvil.", "Comercio / Ecommerce", "oliva", "Ilustración ocre con una botella verde de Oliva y el título Origen a la mesa.", 20, true],
  ["demo-oficina-flujo", "Demo / Oficina Flujo", "Sistema interno conceptual para ordenar solicitudes, asignar responsables y seguir cada tarea desde su entrada hasta la revisión.", "Operaciones / Software", "flujo", "Interfaz conceptual azul con un tablero de solicitudes en tres columnas.", 30, true],
  ["demo-archivo-abierto", "Demo / Archivo Abierto", "Archivo cultural conceptual con búsqueda por tema y fichas navegables. No forma parte de la selección destacada.", "Cultura / Archivo digital", "archivo", "Composición gráfica en coral y violeta con formas escalonadas y el título Archivo abierto.", 40, false],
].map(([slug, title, summary, category, id, alt, sortOrder, featured]) => ({
  slug, fields: projectFields.parse({ title, summary, category, cover: { id, alt }, sortOrder, featured, status: "published" }),
}));

async function run() {
  if (process.argv.slice(2).join(" ") !== `--project ${project} --apply` ||
    (process.env.FIRESTORE_EMULATOR_HOST && process.env.FIRESTORE_EMULATOR_HOST !== host)) {
    throw new Error(`Sólo se admite --project ${project} --apply con Firestore Emulator en ${host}.`);
  }
  process.env.FIRESTORE_EMULATOR_HOST = host;
  const response = await fetch(`http://${host}/`, { signal: AbortSignal.timeout(3500) });
  if (!response.ok) throw new Error("Firestore Emulator no está disponible.");
  const db = new Firestore({ projectId: project, host, ssl: false });
  try {
    await db.runTransaction(async tx => {
      const refs = fixtures.map(f => db.collection("projects").doc(f.slug));
      const docs = await tx.getAll(...refs, ...refs.map(ref => ref.collection("editorial").doc("draft")));
      for (const [i, ref] of refs.entries()) {
        const snap = docs[i];
        const f = fixtures[i];
        if (docs[i + refs.length].exists) throw new Error(`Hay cambios pendientes en ${ref.id}; no se tocó ningún registro.`);
        if (snap.exists) {
          const { createdAt, updatedAt, ...raw } = snap.data();
          const old = projectFields.safeParse(raw);
          if (!old.success || !createdAt || !updatedAt || old.data.title !== f.fields.title || old.data.status !== "published" ||
            old.data.sortOrder !== f.fields.sortOrder || old.data.featured !== f.fields.featured || old.data.website ||
            (old.data.cover && (old.data.cover.id !== f.fields.cover.id || old.data.cover.alt !== f.fields.cover.alt)) ||
            (old.data.category && old.data.category !== f.fields.category)) {
            throw new Error(`El indicador demo no coincide o ya hay cambios en ${ref.id}; no se tocó ningún registro.`);
          }
          // Sólo añadir arte y categoría, respetar el texto/orden actualmente publicado.
          if (!old.data.cover || !old.data.category) tx.update(ref, {
            category: f.fields.category, cover: f.fields.cover, updatedAt: FieldValue.serverTimestamp(),
          });
        } else {
          tx.create(ref, { ...f.fields, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
        }
      }
    });
    console.log("Demos de Project Index disponibles exclusivamente en demo-tucs-local.");
  } finally {
    await db.terminate();
  }
}

run().catch(error => { console.error(error.message); process.exitCode = 1; });
