import { Camera, MessageCircle, Phone } from "lucide-react";
import { contact } from "@/config/site";
import { DirectAction } from "./action-link";

export function WhatsAppAction({ primary = false, short = false }: { primary?: boolean; short?: boolean }) {
  return <DirectAction href={contact.whatsapp} appearance={primary ? "solid" : "text"}
    motion={primary ? "magnetic" : "soft"} icon={short
      ? <span className="footer-brand-glyph footer-brand-whatsapp" data-brand="whatsapp" aria-hidden="true" />
      : <MessageCircle size={17} aria-hidden="true" />}>
    {short ? "WhatsApp" : "Escribinos por WhatsApp"}
  </DirectAction>;
}

export function SocialActions({ branded = false }: { branded?: boolean }) {
  return <>
    <DirectAction href={contact.phone.href} label={`Llamar al ${contact.phone.label}`} icon={<Phone size={16} aria-hidden="true" />}>
      {contact.phone.label}
    </DirectAction>
    <DirectAction href={contact.instagram.href} label={`Instagram ${contact.instagram.label}`} icon={branded
      ? <span className="footer-brand-glyph footer-brand-instagram" data-brand="instagram" aria-hidden="true" />
      : <Camera size={16} aria-hidden="true" />}>
      {contact.instagram.label}
    </DirectAction>
  </>;
}
