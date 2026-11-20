"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";

// Preferencia del panel durante la sesión de navegación; no cambia el tema público.
export function Workspace({ sidebar, header, children }: {
  sidebar: React.ReactNode; header: React.ReactNode; children: React.ReactNode;
}) {
  const [dark, setDark] = useState(false);
  return <div className="cms-workspace" data-theme={dark ? "dark" : "light"}>
    <a className="skip-link" href="#cms-content">Saltar al contenido</a>
    <aside className="cms-sidebar">{sidebar}</aside>
    <div className="cms-pane"><header className="cms-top">
      {header}
      <button className="cms-theme" aria-label="Tema oscuro del panel" aria-pressed={dark} onClick={() => setDark(!dark)}>
        {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
      </button>
    </header><main id="cms-content" tabIndex={-1} className="cms-content">{children}</main></div>
  </div>;
}
