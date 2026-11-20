"use client";

import { useState } from "react";
import { signOutAdmin } from "@/lib/auth/client-session";

export function LogoutButton() {
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  async function logout() {
    setState("busy");
    try {
      await signOutAdmin();
      window.location.replace("/admin/login");
    } catch {
      setState("error");
    }
  }
  return (
    <div>
      <button type="button" className="cms-secondary" disabled={state === "busy"} onClick={logout}>
        {state === "busy" ? "Cerrando sesión…" : "Cerrar sesión"}
      </button>
      {state === "error" && <p role="alert">No se pudo cerrar la sesión. Intentá nuevamente.</p>}
    </div>
  );
}
