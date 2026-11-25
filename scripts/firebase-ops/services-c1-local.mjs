import { FieldValue, Firestore } from "firebase-admin/firestore";
import { serviceFields } from "../../src/lib/cms/schema.ts";
import { serviceDefaults } from "../../src/lib/content/service-defaults.ts";

const projectId = "demo-tucs-local", host = "127.0.0.1:8086";
if (process.argv.slice(2).join(" ") !== `--project ${projectId} --apply` ||
  (process.env.FIRESTORE_EMULATOR_HOST && process.env.FIRESTORE_EMULATOR_HOST !== host)) {
  throw new Error("Esta carga sólo admite el emulador demo-tucs-local en loopback.");
}
process.env.FIRESTORE_EMULATOR_HOST = host;
if (!(await fetch(`http://${host}/`, { signal: AbortSignal.timeout(3500) })).ok) throw new Error("Emulador no disponible.");
const db = new Firestore({ projectId, host, ssl: false });
try {
  const count = await db.runTransaction(async tx => {
    const catalog = db.collection("services");
    // No resurrect unpublished/archived entries or merge into a populated catalog.
    if (!(await tx.get(catalog.limit(1))).empty) return 0;
    const docs = serviceDefaults.map(service => catalog.doc(service.id));
    if ((await tx.getAll(...docs.map(ref => ref.collection("editorial").doc("draft")))).some(d => d.exists)) {
      throw new Error("Hay borradores locales; no se modificó el catálogo.");
    }
    for (const [i, item] of serviceDefaults.entries()) {
      const data = serviceFields.parse({ name: item.title, summary: item.text, icon: item.icon, sortOrder: (i + 1) * 10,
        featured: true, status: "published", priceMode: "quote", amountMinor: null, currency: null });
      tx.create(docs[i], { ...data, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    }
    return docs.length;
  });
  console.log(count ? `${count} servicios vigentes migrados a demo-tucs-local.` : "El catálogo ya contiene fichas; no se hizo ningún cambio.");
} finally {
  await db.terminate();
}
