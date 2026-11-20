import { FieldValue } from "firebase-admin/firestore";

export class BootstrapRefused extends Error {}

export function validateUid(uid) {
  if (typeof uid !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(uid)) {
    throw new BootstrapRefused("Se requiere un único UID de Auth válido para este procedimiento.");
  }
}

export async function createFirstAdmin(auth, db, uid) {
  validateUid(uid);
  const user = await auth.getUser(uid);
  if (user.uid !== uid || user.disabled || !user.email || !user.emailVerified ||
      !user.providerData.some(provider => provider.providerId === "password")) {
    throw new BootstrapRefused("Se requiere una cuenta existente, habilitada, de contraseña y correo verificado.");
  }
  const lock = db.doc("_ops/firstAdmin");
  const membership = db.collection("users").doc(uid);
  return db.runTransaction(async tx => {
    const [used, existing] = await tx.getAll(lock, membership);
    if (used.exists || existing.exists) throw new BootstrapRefused("Bootstrap cerrado o membresía ya existente; sin cambios.");
    const admins = await tx.get(db.collection("users").where("role", "==", "admin").limit(1));
    if (!admins.empty) throw new BootstrapRefused("Ya existe una membresía administrativa; sin cambios.");
    // Dos altas create-only, atómicas. El cerrojo común evita dos primeros admins concurrentes.
    tx.create(lock, { uid, createdAt: FieldValue.serverTimestamp() });
    tx.create(membership, { role: "admin", active: true, createdAt: FieldValue.serverTimestamp() });
  });
}
