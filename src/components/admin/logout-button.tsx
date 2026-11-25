"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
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
    <div className="cms-logout">
      <button type="button" className="cms-icon-button" disabled={state === "busy"} onClick={logout}
        aria-label={state === "busy" ? "Cerrando sesión…" : "Cerrar sesión"} title="Cerrar sesión">
        <LogOut size={17} aria-hidden="true" />
      </button>
      {state === "error" && <p role="alert">No se pudo cerrar la sesión. Intentá nuevamente.</p>}
    </div>
  );
}
