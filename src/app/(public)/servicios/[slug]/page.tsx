import { cache } from "react";
import { notFound } from "next/navigation";
import { ActionLink } from "@/components/website/action-link";
import { SectionPage } from "@/components/website/section-page";
import { ServiceLanding } from "@/components/website/service-landing";
import { readPublishedService, readPublishedServices } from "@/lib/cms/public-services";
import { readPublishedPlans } from "@/lib/cms/public-plans";
import "../../services-editorial.css";

const read = cache(readPublishedService);

export async function generateMetadata({ params }: PageProps<"/servicios/[slug]">) {
  const service = await read((await params).slug);
  if (!service || service === "unavailable") return { title: "Servicio", robots: { index: false, follow: false } };
  const seo = service.page?.seo;
  return {
    title: seo?.title || service.title, description: seo?.description || service.text.slice(0, 160),
    ...(seo?.noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function ServicePage({ params }: PageProps<"/servicios/[slug]">) {
  const service = await read((await params).slug);
  if (!service) notFound();
  if (service === "unavailable") return <SectionPage title="Servicio no disponible"
    lead="No pudimos cargar el servicio. Volvé a intentar en unos minutos.">
    <ActionLink href="/servicios" appearance="text">Volver a Servicios</ActionLink>
  </SectionPage>;
  const [plans, catalog] = await Promise.all([readPublishedPlans([service.id]), readPublishedServices(false)]);
  return <ServiceLanding service={service} plans={plans} catalog={catalog.services} />;
}
