"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { CircleCheck, Menu, Moon, Sun, X } from "lucide-react";
import { EditorFeedback } from "./editor-feedback";

// Preferencia del panel durante la sesión de navegación; no cambia el tema público.
export function Workspace({ brand, sidebar, account, header, children }: {
  brand: ReactNode; sidebar: ReactNode; account: ReactNode; header: ReactNode; children: ReactNode;
}) {
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [unsaved, setUnsavedState] = useState(false);
  const unsavedRef = useRef(false);
  const setUnsaved = useCallback((value: boolean) => {
    unsavedRef.current = value;
    setUnsavedState(value);
  }, []);
  const [receipt, setReceipt] = useState<{ message: string } | null>(null);
  const notify = useCallback((message: string) => setReceipt({ message }), []);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => {
      if (!unsavedRef.current) return;
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);
  useEffect(() => {
    if (!receipt) return;
    const timeout = window.setTimeout(() => setReceipt(null), 7000);
    return () => window.clearTimeout(timeout);
  }, [receipt]);
  return <EditorFeedback.Provider value={{ unsaved, setUnsaved, notify }}><div className="cms-workspace" data-theme={dark ? "dark" : "light"} data-menu-open={menuOpen}
    onClickCapture={event => {
      if (!unsavedRef.current || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || link.target || link.hasAttribute("download")) return;
      const url = new URL(link.href);
      if (url.origin !== window.location.origin) return; // beforeunload cubre salidas del documento.
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      if (!window.confirm("Tenés cambios sin guardar. ¿Querés salir del editor?")) {
        event.preventDefault();
        event.stopPropagation();
      } else setUnsaved(false);
    }}
    onKeyDown={event => {
      if (event.key !== "Escape" || !menuOpen || (event.target instanceof Element && event.target.closest("dialog"))) return;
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
    <div className="cms-receipt-area" role="status">
      {receipt && <div className="cms-receipt"><CircleCheck size={20} aria-hidden="true" /><span>{receipt.message}</span>
        <button type="button" aria-label="Cerrar aviso" onClick={() => setReceipt(null)}><X size={16} aria-hidden="true" /></button>
      </div>}
    </div>
  </div></EditorFeedback.Provider>;
}
