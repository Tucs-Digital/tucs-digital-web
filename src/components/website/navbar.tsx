"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { navigation } from "@/config/site";
import { ActionLink } from "./action-link";
import { Brand } from "./brand";
import { ThemePicker } from "./theme-picker";

type NavigationService = { id: string; title: string };

function ServiceMenu({ current, services, onNavigate }: { current: string; services: readonly NavigationService[]; onNavigate?: () => void }) {
  const [open, setOpen] = useState(false);
  const details = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  function close() {
    if (details.current) details.current.open = false;
  }

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent | FocusEvent) => {
      if (event.target instanceof Node && !details.current?.parentElement?.contains(event.target)) close();
    };
    const layout = window.matchMedia("(min-width: 56rem)");
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    layout.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      layout.removeEventListener("change", close);
    };
  }, [open]);

  return <div className="service-nav">
    <Link href="/servicios" aria-current={current === "/servicios" ? "page" : current.startsWith("/servicios/") ? "location" : undefined}
      onClick={onNavigate}>Servicios</Link>
    {services.length > 0 && <details ref={details} className="service-nav-menu" onToggle={event => setOpen(event.currentTarget.open)}
      onKeyDown={event => {
        if (event.key !== "Escape" || !details.current?.open) return;
        event.preventDefault();
        event.stopPropagation();
        close();
        summary.current?.focus();
      }}>
      <summary ref={summary} aria-label="Desplegar lista de servicios"><ChevronDown size={16} aria-hidden="true" /></summary>
      <div className="service-nav-popover">
        <p>Explorá los servicios</p>
        <ul className="service-nav-list" aria-label="Servicios publicados" role="list">
          {services.map(({ id, title }) => {
            const href = `/servicios/${id}` as const;
            return <li key={id}><Link href={href} prefetch={false} aria-current={current === href ? "page" : undefined}
              onClick={() => { close(); onNavigate?.(); }}>{title}<ArrowUpRight size={15} aria-hidden="true" /></Link></li>;
          })}
        </ul>
      </div>
    </details>}
  </div>;
}

function Navigation({ current, services, onNavigate }: { current: string; services: readonly NavigationService[]; onNavigate?: () => void }) {
  return navigation.map(({ href, label }) => href === "/servicios"
    ? <ServiceMenu key={href} current={current} services={services} onNavigate={onNavigate} />
    : <Link key={href} href={href} aria-current={current === href ? "page" : undefined} onClick={onNavigate}>{label}</Link>);
}

function MobileMenu({ current, services }: { current: string; services: readonly NavigationService[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent | FocusEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) {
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
        <Navigation current={current} services={services} onNavigate={() => setOpen(false)} />
      </nav>
    </div>
  );
}

export function Navbar({ services }: { services: readonly NavigationService[] }) {
  const current = usePathname();
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Brand />
        <nav className="desktop-links" aria-label="Principal"><Navigation key={current} current={current} services={services} /></nav>
        <div className="header-actions">
          <ThemePicker />
          <div className="header-cta"><ActionLink href="/contacto" motion="magnetic">Solicitar presupuesto</ActionLink></div>
          <MobileMenu key={current} current={current} services={services} />
        </div>
      </div>
      <noscript><nav className="nojs-links shell" aria-label="Navegación móvil">
        <Navigation current={current} services={services} />
      </nav></noscript>
    </header>
  );
}
