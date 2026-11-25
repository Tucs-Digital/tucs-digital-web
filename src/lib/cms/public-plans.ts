import "server-only";
import { FieldPath, type DocumentSnapshot } from "firebase-admin/firestore";
import { connection } from "next/server";
import { validSlug } from "./catalogs";
import { currentPlan } from "./plans";
import { localCmsEnabled } from "@/lib/firebase/local-cms";
import { getLocalEditorialStore } from "@/lib/firebase/local-editorial-store";
import { baselinePlanScope, planDefaults } from "@/lib/content/plan-defaults";
import type { PlanFeed, PublishedPlan } from "@/lib/content/plans";
import { priceLabel } from "@/lib/content/prices";

const baseline: readonly PublishedPlan[] = planDefaults.map(item => ({
  ...item, summary: baselinePlanScope, price: "A cotizar", exclusions: [],
}));
const fields = ["title", "serviceSlug", "summary", "sortOrder", "featured", "inclusions", "exclusions",
  "priceMode", "amountMinor", "currency", "status"];

function published(row: DocumentSnapshot): PublishedPlan | null {
  if (!row.exists || row.get("status") !== "published") return null;
  const plan = currentPlan(row);
  if (!plan || !validSlug(row.id)) throw new Error("Invalid plan projection");
  return { id: row.id, serviceSlug: plan.serviceSlug, title: plan.title, summary: plan.summary, price: priceLabel(plan),
    inclusions: plan.inclusions, exclusions: plan.exclusions };
}

async function withDeadline<T>(read: Promise<T>) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([read, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("Firestore deadline")), 3500);
    })]);
  } finally { clearTimeout(timer); }
}

// Callers supply only published services. An archived service hides its plans
// without modifying or deleting those documents.
export async function readPublishedPlans(serviceSlugs: readonly string[], featuredOnly = false): Promise<PlanFeed> {
  const visible = new Set(serviceSlugs);
  if (!visible.size) return { state: "ready", plans: [] };
  if (!localCmsEnabled()) return { state: "ready", plans: baseline.filter(plan => visible.has(plan.serviceSlug)) };
  await connection();
  try {
    let query = getLocalEditorialStore().collection("plans").where("status", "==", "published");
    if (featuredOnly) query = query.where("featured", "==", true);
    if (!featuredOnly && visible.size === 1) query = query.where("serviceSlug", "==", serviceSlugs[0]);
    const rows = await withDeadline(query.orderBy("sortOrder").orderBy(FieldPath.documentId()).select(...fields).get());
    const plans = rows.docs.flatMap(row => {
      if (!visible.has(row.get("serviceSlug"))) return [];
      const plan = published(row);
      return plan ? [plan] : [];
    });
    return { state: "ready", plans: featuredOnly ? plans.slice(0, 3) : plans };
  } catch {
    console.warn("[cms/plans] Planes publicados no disponibles.");
    return { state: "unavailable", plans: [] };
  }
}

export async function readPublishedPlan(slug: string, serviceSlugs: readonly string[]): Promise<PublishedPlan | null> {
  if (!validSlug(slug) || !serviceSlugs.length) return null;
  if (!localCmsEnabled()) return baseline.find(plan => plan.id === slug && serviceSlugs.includes(plan.serviceSlug)) ?? null;
  await connection();
  try {
    const db = getLocalEditorialStore();
    const [row] = await withDeadline(db.getAll(db.collection("plans").doc(slug), { fieldMask: fields }));
    return serviceSlugs.includes(row.get("serviceSlug")) ? published(row) : null;
  } catch {
    console.warn("[cms/plans] No se pudo verificar el plan de la consulta.");
    return null;
  }
}
