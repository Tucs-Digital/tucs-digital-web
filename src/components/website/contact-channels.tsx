import { Camera, MessageCircle, Phone } from "lucide-react";
import { contact } from "@/config/site";
import { DirectAction } from "./action-link";

export function WhatsAppAction({ primary = false, short = false }: { primary?: boolean; short?: boolean }) {
  return <DirectAction href={contact.whatsapp} appearance={primary ? "solid" : "text"}
    motion={primary ? "magnetic" : "soft"} icon={<MessageCircle size={17} aria-hidden="true" />}>
    {short ? "WhatsApp" : "Escribinos por WhatsApp"}
  </DirectAction>;
}

export function SocialActions() {
  return <>
    <DirectAction href={contact.phone.href} label={`Llamar al ${contact.phone.label}`} icon={<Phone size={16} aria-hidden="true" />}>
      {contact.phone.label}
    </DirectAction>
    <DirectAction href={contact.instagram.href} label={`Instagram ${contact.instagram.label}`} icon={<Camera size={16} aria-hidden="true" />}>
      {contact.instagram.label}
    </DirectAction>
  </>;
}
