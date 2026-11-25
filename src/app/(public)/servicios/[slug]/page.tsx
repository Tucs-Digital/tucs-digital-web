import { cache } from "react";
import { notFound } from "next/navigation";
import { ActionLink } from "@/components/website/action-link";
import { SectionPage } from "@/components/website/section-page";
import { readPublishedService } from "@/lib/cms/public-services";
import { readPublishedPlans } from "@/lib/cms/public-plans";
import { ServicePlans } from "@/components/website/service-plans";
import "../../services-editorial.css";

const read = cache(readPublishedService);

export async function generateMetadata({ params }: PageProps<"/servicios/[slug]">) {
  const service = await read((await params).slug);
  return service && service !== "unavailable"
    ? { title: service.title, description: service.text.slice(0, 160) }
    : { title: "Servicio", robots: { index: false, follow: false } };
}

export default async function ServicePage({ params }: PageProps<"/servicios/[slug]">) {
  const service = await read((await params).slug);
  if (!service) notFound();
  if (service === "unavailable") return <SectionPage title="Servicio no disponible"
    lead="No pudimos cargar el servicio. Volvé a intentar en unos minutos.">
    <ActionLink href="/servicios" appearance="text">Volver a Servicios</ActionLink>
  </SectionPage>;
  const plans = await readPublishedPlans([service.id]);
  return <SectionPage title={service.title} lead={service.text}>
    <div className="service-detail-actions service-intro-actions">
      {plans.plans.length > 0 && <a href="#planes-del-servicio" className="service-all-link" data-cta="soft">Ver planes y precios</a>}
      <ActionLink href="/servicios" appearance="text">Volver a Servicios</ActionLink>
    </div>
    <div className="service-detail">
      {service.longDescription && <p>{service.longDescription}</p>}
      {service.audience && <div><h2>Para quién es</h2><p>{service.audience}</p></div>}
      {service.scope && <div><h2>Alcance del servicio</h2><p>{service.scope}</p></div>}
      {!!service.features?.length && <div><h2>Beneficios</h2>
        <ul aria-label="Beneficios">{service.features.map((benefit, i) => <li key={i}>{benefit}</li>)}</ul></div>}
      {!!service.exclusions?.length && <div><h2>Qué queda fuera</h2>
        <ul>{service.exclusions.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
    </div>
    <ServicePlans feed={plans} directPrice={service.price} />
    {!!service.faq?.length && <section className="service-faq" aria-labelledby="servicio-faq">
      <h2 id="servicio-faq">Preguntas sobre este servicio</h2>
      {service.faq.map(({ question, answer }, i) => <details key={i}><summary>{question}</summary><p>{answer}</p></details>)}
    </section>}
    <div className="service-detail-actions service-end-actions">
      <ActionLink href="/#brief" appearance={plans.plans.length ? "text" : "solid"}>Consultar por este servicio</ActionLink>
    </div>
  </SectionPage>;
}
