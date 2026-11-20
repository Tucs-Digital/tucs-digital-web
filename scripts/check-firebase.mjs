import { getFirebaseWebConfig } from "../src/lib/firebase/public-config.ts";
import { getFirebaseAdminConfig } from "../src/lib/firebase/admin-config.ts";

// Sólo validación local: no se inicializa ningún SDK ni se imprime la configuración.
for (const [scope, validate] of [["Web", getFirebaseWebConfig], ["Admin", getFirebaseAdminConfig]]) {
  try {
    validate();
    console.info(`${scope}: configuración válida localmente.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
