import Link from "next/link";
import { navigation, site } from "@/config/site";
import { Brand } from "./brand";
import { SocialActions, WhatsAppAction } from "./contact-channels";
import { FooterMotion } from "./footer-motion";

export function Footer() {
  return (
    <footer className="site-footer">
      <span className="footer-signal" aria-hidden="true"><i /><i /></span>
      <div className="shell footer-inner">
        <Brand />
        <span className="footer-discipline">{site.discipline}</span>
        <nav aria-label="Al pie" className="footer-links">
          {navigation.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
      </div>
      <nav className="shell footer-contacts" aria-label="Canales de contacto">
        <WhatsAppAction short /><SocialActions branded />
      </nav>
      <div className="shell footer-bottom">
        <span>Diseño y desarrollo web</span>
        <a href="#arriba" className="footer-return">
          <span>Volver arriba</span>
          <span className="footer-return-medallion" aria-hidden="true">
            <svg viewBox="0 0 40 40" fill="none" width="40" height="40">
              <circle className="footer-return-ring" cx="20" cy="20" r="17" pathLength="1" />
              <path className="footer-return-arrow" d="M20 26V14m-5 5 5-5 5 5" />
            </svg>
          </span>
        </a>
      </div>
      <FooterMotion />
    </footer>
  );
}
