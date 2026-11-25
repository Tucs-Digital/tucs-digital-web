import { SectionPage } from "@/components/website/section-page";
import { ActionLink } from "@/components/website/action-link";
import { SocialActions, WhatsAppAction } from "@/components/website/contact-channels";

export const metadata = { title: "Contacto" };

export default function ContactPage() {
  return <SectionPage title="Contacto" lead="Contanos qué querés resolver. Escribinos por WhatsApp o prepará un brief para que conozcamos tu proyecto.">
    <div className="contact-entry-actions">
      <WhatsAppAction primary />
      <ActionLink href="/#brief" appearance="text">Preparar mi brief</ActionLink>
    </div>
    <nav aria-label="Otros canales de contacto" className="contact-channels"><SocialActions /></nav>
  </SectionPage>;
}
