import Link from "next/link";
import { contact, navigation, site } from "@/config/site";
import type { PublishedService } from "@/lib/content/services";
import { Brand } from "./brand";
import { FooterMotion } from "./footer-motion";

function FooterWaves() {
  return <span className="footer-signal" aria-hidden="true">
    <i>
      <svg viewBox="0 0 144 88" fill="none">
        <defs><linearGradient id="footer-wave-left" x1="0" y1="0" x2="80" y2="86" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--footer-wave)" stopOpacity=".05" />
          <stop offset="1" stopColor="var(--footer-wave)" stopOpacity=".21" />
        </linearGradient></defs>
        <path d="M0 0H143C101 42 55 73 0 87Z" fill="url(#footer-wave-left)" />
        <path d="M143 0C101 42 55 73 0 87" stroke="var(--footer-wave)" strokeOpacity=".22" />
      </svg>
    </i>
    <i>
      <svg viewBox="0 0 182 155" fill="none">
        <defs><linearGradient id="footer-wave-right" x1="182" y1="10" x2="113" y2="155" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--footer-wave)" stopOpacity=".17" />
          <stop offset="1" stopColor="var(--footer-wave)" stopOpacity=".03" />
        </linearGradient></defs>
        <path d="M182 1C139 29 109 64 76 108C124 87 154 86 182 85Z" fill="url(#footer-wave-right)" />
        <path d="M182 1C139 29 109 64 76 108" stroke="var(--footer-wave)" strokeOpacity=".14" />
        <path d="M182 84C121 84 52 106 1 155H182Z" fill="url(#footer-wave-right)" />
        <path d="M182 84C121 84 52 106 1 155" stroke="var(--footer-wave)" strokeOpacity=".22" />
      </svg>
    </i>
  </span>;
}

export function Footer({ services }: { services: readonly Pick<PublishedService, "id" | "title">[] }) {
  return (
    <footer className="site-footer">
      <FooterWaves />
      <div className="footer-shell footer-inner">
        <div className="footer-identity">
          <Brand />
          <p className="footer-discipline">{site.discipline}<br />que impulsa negocios.</p>
          <nav className="footer-contacts" aria-label="Canales de contacto">
            <a href={contact.instagram.href} aria-label={`Instagram ${contact.instagram.label}`}>
              <span className="footer-brand-glyph" data-brand="instagram" aria-hidden="true" />
            </a>
            <a href={contact.whatsapp} aria-label="WhatsApp">
              <span className="footer-brand-glyph" data-brand="whatsapp" aria-hidden="true" />
            </a>
          </nav>
        </div>
        <nav aria-labelledby="footer-navigation" className="footer-navigation">
          <h2 id="footer-navigation">Navegación</h2>
          <ul className="footer-links">
            {navigation.map(({ href, label }) => <li key={href}><Link href={href}>{label}</Link></li>)}
          </ul>
        </nav>
        <div>
          <h2 id="footer-services">Servicios</h2>
          {services.length > 0 && <nav aria-labelledby="footer-services">
            <ul className="footer-links">
              {services.map(({ id, title }) => <li key={id}><Link href={`/servicios/${id}`}>{title}</Link></li>)}
            </ul>
          </nav>}
        </div>
      </div>
      <div className="footer-shell footer-bottom">
        <small>© {new Date().getUTCFullYear()} {site.name}. Todos los derechos reservados.</small>
        <div className="footer-legal"><span>Política de privacidad</span><span>Términos y condiciones</span></div>
      </div>
      <a href="#arriba" className="footer-return" aria-label="Volver arriba">
        <span className="footer-return-medallion" aria-hidden="true">
          <svg viewBox="0 0 40 40" fill="none" width="40" height="40">
            <circle className="footer-return-ring" cx="20" cy="20" r="17" pathLength="1" />
            <path className="footer-return-arrow" d="M20 26V14m-5 5 5-5 5 5" />
          </svg>
        </span>
      </a>
      <FooterMotion />
    </footer>
  );
}
