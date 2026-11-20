import "client-only";
import { inMemoryPersistence, setPersistence, signInWithEmailAndPassword, signOut, verifyBeforeUpdateEmail } from "firebase/auth";
import { getClientAuth } from "@/lib/firebase/client";

// La sesión del futuro CMS vive en la cookie HttpOnly. No se persiste el ID token.
export async function signInAdmin(email: string, password: string) {
  const auth = getClientAuth();
  await setPersistence(auth, inMemoryPersistence);
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  try {
    const response = await fetch("/api/admin/session", {
      method: "POST", credentials: "same-origin",
      headers: { Authorization: `Bearer ${await user.getIdToken()}` },
    });
    if (!response.ok) throw new Error("No se pudo iniciar la sesión administrativa.");
  } finally {
    await signOut(auth);
  }
}

export async function signOutAdmin() {
  const response = await fetch("/api/admin/session", { method: "DELETE", credentials: "same-origin" });
  if (!response.ok) throw new Error("No se pudo cerrar la sesión administrativa.");
}

// Para la futura pantalla privada de configuración. La cookie existente no
// sustituye el login reciente. Firebase aplica el cambio al verificar el buzón.
export async function requestAdminEmailChange(currentEmail: string, password: string, newEmail: string) {
  const session = await fetch("/api/admin/session", { credentials: "same-origin", cache: "no-store" });
  if (!session.ok) throw new Error("Iniciá sesión en el CMS antes de cambiar el correo.");
  const member = await session.json();
  const auth = getClientAuth();
  await setPersistence(auth, inMemoryPersistence);
  const { user } = await signInWithEmailAndPassword(auth, currentEmail, password);
  try {
    if (member.role !== "admin" || user.uid !== member.uid) throw new Error("La cuenta no coincide con la sesión.");
    await verifyBeforeUpdateEmail(user, newEmail.trim());
  } finally {
    await signOut(auth);
  }
}
