import { z } from "zod";
import { OperatorError } from "./target.mjs";

export const previousEmail = "admin@admin.com";
const normalized = email => email?.trim().toLowerCase();

// Consultas por UID y correo primario en Auth; nunca listar usuarios ni dar por
// libre una dirección ante errores de permisos, conexión o cuota.
export async function checkAddress(auth, uid, input, confirm = false) {
  const email = input.trim();
  if (!z.email().safeParse(email).success || normalized(email) === previousEmail) {
    throw new OperatorError("Introducí una dirección válida y distinta de la anterior.");
  }
  const user = await auth.getUser(uid);
  if (user.uid !== uid || user.disabled || !user.providerData.some(p => p.providerId === "password")) {
    throw new OperatorError("El UID no corresponde a una cuenta habilitada con Email/Password.");
  }
  let owner;
  try {
    owner = await auth.getUserByEmail(email);
  } catch (error) {
    if (error.code !== "auth/user-not-found") throw error;
  }
  if (owner && owner.uid !== uid) throw new OperatorError("Dirección ocupada por otra cuenta. Operación detenida.");
  if (confirm) {
    if (!owner || normalized(user.email) !== normalized(email) || !user.emailVerified) {
      throw new OperatorError("Auth todavía no confirma el nuevo correo verificado para el mismo UID.");
    }
  } else if (owner || normalized(user.email) !== previousEmail) {
    throw new OperatorError("El correo actual ya no coincide con el de origen. Revisá el estado antes de solicitar otro enlace.");
  }
  return email;
}
