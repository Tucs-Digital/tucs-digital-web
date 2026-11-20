import { SectionPage } from "@/components/website/section-page";
import { ActionLink } from "@/components/website/action-link";
import { site } from "@/config/site";

export const metadata = { title: "Nosotros" };

export default function StudioPage() {
  return (
    <SectionPage title="El estudio" lead={site.description}>
      <ActionLink href="/servicios" appearance="text">Explorá nuestros servicios</ActionLink>
    </SectionPage>
  );
}
