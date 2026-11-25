"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { navigation } from "@/config/site";
import { ActionLink } from "./action-link";
import { Brand } from "./brand";
import { ThemePicker } from "./theme-picker";

function Navigation({ current, onNavigate }: { current: string; onNavigate?: () => void }) {
  return navigation.map(({ href, label }) => (
    <Link key={href} href={href} aria-current={current === href ? "page" : undefined}
      onClick={onNavigate}>{label}</Link>
  ));
}

function MobileMenu({ current }: { current: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent | FocusEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 56rem)");
    const resize = () => { if (desktop.matches) setOpen(false); };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    desktop.addEventListener("change", resize);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
      desktop.removeEventListener("change", resize);
    };
  }, [open]);

  return (
    <div className="mobile-menu" ref={root}>
      <button ref={trigger} type="button" className="icon-control"
        aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open}
        aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      <nav id="mobile-navigation" className="mobile-links" aria-label="Principal" hidden={!open}>
        <Navigation current={current} onNavigate={() => setOpen(false)} />
      </nav>
    </div>
  );
}

export function Navbar() {
  const current = usePathname();
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Brand />
        <nav className="desktop-links" aria-label="Principal"><Navigation current={current} /></nav>
        <div className="header-actions">
          <ThemePicker />
          <div className="header-cta"><ActionLink href="/contacto" motion="magnetic">Solicitar presupuesto</ActionLink></div>
          <MobileMenu key={current} current={current} />
        </div>
      </div>
      <noscript><nav className="nojs-links shell" aria-label="Navegación móvil">
        <Navigation current={current} />
      </nav></noscript>
    </header>
  );
}
