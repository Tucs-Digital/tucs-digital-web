"use client";

import { useRef, useState, type ReactNode } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";

// Preferencia del panel durante la sesión de navegación; no cambia el tema público.
export function Workspace({ brand, sidebar, account, header, children }: {
  brand: ReactNode; sidebar: ReactNode; account: ReactNode; header: ReactNode; children: ReactNode;
}) {
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return <div className="cms-workspace" data-theme={dark ? "dark" : "light"} data-menu-open={menuOpen}
    onKeyDown={event => {
      if (event.key !== "Escape" || !menuOpen) return;
      setMenuOpen(false);
      toggle.current?.focus();
    }}>
    <a className="skip-link" href="#cms-content">Saltar al contenido</a>
    <div className="cms-mobile-brand">{brand}</div>
    <header className="cms-top">
      {header}
      <button type="button" className="cms-icon-button" aria-label="Tema oscuro del panel" aria-pressed={dark}
        onClick={() => setDark(current => !current)}>
        {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
      </button>
      <button type="button" ref={toggle} className="cms-icon-button cms-menu-toggle" aria-label="Menú del panel"
        aria-expanded={menuOpen} aria-controls="cms-sidebar" onClick={() => setMenuOpen(current => !current)}>
        {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
      </button>
    </header>
    <aside id="cms-sidebar" className="cms-sidebar" onClick={event => {
      const target = event.target;
      if (menuOpen && target instanceof Element && target.closest("a")) {
        setMenuOpen(false);
        toggle.current?.focus();
      }
    }}>
      <div className="cms-sidebar-brand">{brand}</div>
      {sidebar}
      {account}
    </aside>
    <main id="cms-content" tabIndex={-1} className="cms-content">{children}</main>
  </div>;
}
