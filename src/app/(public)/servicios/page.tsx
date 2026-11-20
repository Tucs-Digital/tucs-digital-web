import { SectionPage } from "@/components/website/section-page";
import { services } from "@/lib/content/home";

export const metadata = { title: "Servicios" };

export default function ServicesPage() {
  return (
    <SectionPage title="Servicios" lead="Soluciones digitales a medida.">
      <ul className="discipline-list" aria-label="Áreas de trabajo">
        {services.map(({ id, title }) => <li key={id}>{title}</li>)}
      </ul>
    </SectionPage>
  );
}
