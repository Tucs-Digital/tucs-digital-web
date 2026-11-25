"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { signOutAdmin } from "@/lib/auth/client-session";
import { useEditorFeedback } from "./editor-feedback";

export function LogoutButton() {
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const { unsaved, setUnsaved } = useEditorFeedback();
  async function logout() {
    if (unsaved && !window.confirm("Tenés cambios sin guardar. ¿Querés cerrar la sesión?")) return;
    setState("busy");
    try {
      await signOutAdmin();
      setUnsaved(false);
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
