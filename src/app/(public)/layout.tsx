import { Footer } from "@/components/website/footer";
import { Navbar } from "@/components/website/navbar";
import { CtaMotion } from "@/components/website/cta-motion";
import "./projects.css";
import "./cta.css";
import "./contact-channels.css";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-frame">
      <a href="#contenido" className="skip-link">Saltar al contenido</a>
      <Navbar />
      <main id="contenido" tabIndex={-1}>{children}</main>
      <Footer />
      <CtaMotion />
    </div>
  );
}
