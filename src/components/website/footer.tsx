import Link from "next/link";
import { navigation, site } from "@/config/site";
import { Brand } from "./brand";
import { SocialActions, WhatsAppAction } from "./contact-channels";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <Brand />
        <span className="footer-discipline">{site.discipline}</span>
        <nav aria-label="Al pie" className="footer-links">
          {navigation.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
      </div>
      <nav className="shell footer-contacts" aria-label="Canales de contacto">
        <WhatsAppAction short /><SocialActions />
      </nav>
      <div className="shell footer-bottom"><span>Diseño y desarrollo web</span><a href="#contenido" data-cta="soft">Volver al inicio ↑</a></div>
    </footer>
  );
}
