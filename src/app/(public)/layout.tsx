import { Footer } from "@/components/website/footer";
import { Navbar } from "@/components/website/navbar";
import { CtaMotion } from "@/components/website/cta-motion";
import { readPublishedServices } from "@/lib/cms/public-services";
import { editorialEnabled } from "@/lib/cms/editorial";
import "./projects.css";
import "./cta.css";
import "./contact-channels.css";
import "./service-navigation.css";
import "./footer.css";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  // Render the catalog links with the header, even when scripts are disabled.
  const feed = await readPublishedServices(false);
  const services = feed.services.map(({ id, title }) => ({ id, title }));
  return (
    <div className="site-frame" id="arriba">
      <a href="#contenido" className="skip-link">Saltar al contenido</a>
      <Navbar services={services} />
      <main id="contenido" tabIndex={-1}>{children}</main>
      <Footer services={editorialEnabled() ? services : []} />
      <CtaMotion />
    </div>
  );
}
