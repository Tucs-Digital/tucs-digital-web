"use client";

import { useEffect, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import * as Collapsible from "@radix-ui/react-collapsible";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { navigation } from "@/config/site";
import { ActionLink } from "./action-link";
import { Brand } from "./brand";
import { ThemePicker } from "./theme-picker";

type NavigationService = { id: string; title: string };

function ServiceLinks({ current, services, onNavigate }: {
  current: string; services: readonly NavigationService[]; onNavigate?: () => void;
}) {
  return <>
    <p className="service-nav-kicker">Explorá los servicios</p>
    <ul className="service-nav-list" aria-label="Servicios publicados" role="list">
      {services.map(({ id, title }) => {
        const href = `/servicios/${id}` as const;
        return <li key={id}><Link href={href} prefetch={false} aria-current={current === href ? "page" : undefined} onClick={onNavigate}>
          <span>{title}</span><ArrowRight size={15} aria-hidden="true" />
        </Link></li>;
      })}
    </ul>
    <Link className="service-nav-all" href="/servicios" aria-current={current === "/servicios" ? "page" : undefined}
      onClick={onNavigate}>Ver todos los servicios<ArrowRight size={16} aria-hidden="true" /></Link>
  </>;
}

function ServiceMenu({ current, services, mobile, onNavigate }: {
  current: string; services: readonly NavigationService[]; mobile: boolean; onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 56rem)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  function navigate() {
    setOpen(false);
    onNavigate?.();
  }
  const active = current === "/servicios" || current.startsWith("/servicios/");
  const label = <>Servicios<ChevronDown size={15} aria-hidden="true" /></>;
  const links = <ServiceLinks current={current} services={services} onNavigate={navigate} />;
  if (mobile) return <Collapsible.Root open={open} onOpenChange={setOpen} className="service-nav"
    onKeyDown={event => {
      if (!open || event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    }}>
    <Collapsible.Trigger ref={trigger} className="service-nav-trigger" data-current={active}>{label}</Collapsible.Trigger>
    <Collapsible.Content className="service-nav-popover">{links}</Collapsible.Content>
  </Collapsible.Root>;
  return <Popover.Root open={open} onOpenChange={setOpen}>
    <Popover.Trigger className="service-nav-trigger" data-current={active}>{label}</Popover.Trigger>
    <Popover.Content align="start" sideOffset={8} collisionPadding={16} className="service-nav-popover"
      onOpenAutoFocus={event => event.preventDefault()} aria-label="Servicios disponibles">{links}</Popover.Content>
  </Popover.Root>;
}

function Navigation({ current, services, onNavigate, mobile = false, open = true }: {
  current: string; services: readonly NavigationService[]; onNavigate?: () => void; mobile?: boolean; open?: boolean;
}) {
  return <nav id={mobile ? "mobile-navigation" : undefined} hidden={!open} aria-label="Principal"
    className={mobile ? "mobile-links" : "desktop-links"}>
    <ul className="site-nav-list" role="list">
      {navigation.map(({ href, label }) => <li key={href} className={href === "/servicios" ? "service-nav" : undefined}>
        {href === "/servicios" && services.length ? <ServiceMenu mobile={mobile} current={current} services={services} onNavigate={onNavigate} />
          : <Link href={href} aria-current={current === href ? "page" : undefined} onClick={onNavigate}>{label}</Link>}
      </li>)}
    </ul>
  </nav>;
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
      <Navigation key={String(open)} mobile open={open} current={current} services={services} onNavigate={() => setOpen(false)} />
    </div>
  );
}

export function Navbar({ services }: { services: readonly NavigationService[] }) {
  const current = usePathname();
  return (
    <header className="site-header">
      <span className="header-return-trace" aria-hidden="true" />
      <div className="shell header-inner">
        <Brand />
        <Navigation key={current} current={current} services={services} />
        <div className="header-actions">
          <ThemePicker />
          <div className="header-cta"><ActionLink href="/contacto" motion="magnetic">Solicitar presupuesto</ActionLink></div>
          <MobileMenu key={current} current={current} services={services} />
        </div>
      </div>
      <noscript><nav className="nojs-links shell" aria-label="Navegación principal sin JavaScript">
        {navigation.map(({ href, label }) => href === "/servicios" && services.length ?
          <details className="service-nav" key={href}>
            <summary className="service-nav-trigger">Servicios<ChevronDown size={15} aria-hidden="true" /></summary>
            <div className="service-nav-popover"><ServiceLinks current={current} services={services} /></div>
          </details> : <a key={href} href={href} aria-current={current === href ? "page" : undefined}>{label}</a>)}
      </nav></noscript>
    </header>
  );
}
