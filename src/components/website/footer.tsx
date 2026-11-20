import Link from "next/link";
import { navigation, site } from "@/config/site";
import { Brand } from "./brand";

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
      <div className="shell footer-bottom"><span>Diseño y desarrollo web</span><a href="#contenido">Volver al inicio ↑</a></div>
    </footer>
  );
}
