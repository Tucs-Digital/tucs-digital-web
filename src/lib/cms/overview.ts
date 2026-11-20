import "server-only";
import type { Firestore } from "firebase-admin/firestore";
import type { PublicationStatus } from "../firebase/collections";

export async function countByStatus(db: Firestore, collection: "projects" | "services") {
  const count = async (status: PublicationStatus) => (await db.collection(collection).where("status", "==", status).count().get()).data().count;
  const [draft, published, archived] = await Promise.all([count("draft"), count("published"), count("archived")]);
  return { draft, published, archived, total: draft + published + archived };
}
