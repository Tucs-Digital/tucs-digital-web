import { SectionPage } from "@/components/website/section-page";
import { ActionLink } from "@/components/website/action-link";

export const metadata = { title: "Contacto" };

export default function ContactPage() {
  return <SectionPage title="Contacto" lead="Mientras se habilita el canal de consultas, podés preparar un brief con el objetivo y el área de tu proyecto.">
    <ActionLink href="/#brief">Preparar mi brief</ActionLink>
  </SectionPage>;
}
