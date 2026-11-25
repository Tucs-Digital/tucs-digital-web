import { FieldValue, Firestore } from "firebase-admin/firestore";
import { planFields, serviceFields } from "../../src/lib/cms/schema.ts";
import { baselinePlanScope, planDefaults } from "../../src/lib/content/plan-defaults.ts";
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
    const catalog = db.collection("plans");
    if (!(await tx.get(catalog.limit(1))).empty) return 0;
    const refs = planDefaults.map(plan => catalog.doc(plan.id));
    if ((await tx.getAll(...refs.map(ref => ref.collection("editorial").doc("draft")))).some(d => d.exists)) {
      throw new Error("Hay borradores locales; no se modificó el catálogo.");
    }
    const linked = await tx.getAll(...planDefaults.map(plan => db.doc(`services/${plan.serviceSlug}`)));
    for (const row of linked) {
      const { createdAt, updatedAt, ...raw } = row.data() ?? {};
      const data = serviceFields.safeParse(raw);
      if (!createdAt || !updatedAt || !data.success || data.data.status !== "published" ||
        data.data.name !== serviceDefaults.find(item => item.id === row.id)?.title) {
        throw new Error("La carga requiere los servicios vigentes publicados, sin reemplazar fichas modificadas.");
      }
    }
    planDefaults.forEach(({ title, serviceSlug, inclusions }, i) => {
      const fields = planFields.parse({ title, serviceSlug, summary: baselinePlanScope, inclusions, exclusions: [],
        sortOrder: (i + 1) * 10, status: "published", featured: true, priceMode: "quote", amountMinor: null, currency: null });
      tx.create(refs[i], { ...fields, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    });
    return refs.length;
  });
  console.log(count ? `${count} modalidades vigentes migradas a demo-tucs-local, sin importes.` :
    "El catálogo ya contiene planes; no se hizo ningún cambio.");
} finally {
  await db.terminate();
}
