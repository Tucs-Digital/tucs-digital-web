import { cache } from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUpRight, Compass } from "lucide-react";
import { ActionContent, ActionLink } from "@/components/website/action-link";
import { SectionPage } from "@/components/website/section-page";
import { FeatureIcon } from "@/components/website/home/primitives";
import { readPublishedService, readPublishedServices } from "@/lib/cms/public-services";
import { readPublishedPlans } from "@/lib/cms/public-plans";
import { ServicePlans } from "@/components/website/service-plans";
import { tourism, tourismOfferIntro } from "@/lib/content/tourism";
import { serviceImagePath } from "@/lib/content/service-media";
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
  const [plans, catalog] = await Promise.all([readPublishedPlans([service.id]), readPublishedServices(false)]);
  const featured = service.id === tourism.serviceId;
  const related = catalog.services.filter(item => item.id !== service.id).slice(0, 3);
  const detail = (!featured && service.longDescription) || service.audience || service.scope ||
    service.features?.length || service.exclusions?.length;
  const availablePlans = plans.plans.length > 0;
  return <article className="section-page service-landing shell" aria-labelledby="service-title">
    <Link href="/servicios" className="service-all-link service-back" prefetch={false}>
      <ArrowLeft size={16} aria-hidden="true" />Volver a Servicios
    </Link>
    <header className="service-landing-hero" data-tourism={featured} data-cover={!!service.media?.cover}>
      <div className="service-hero-copy">
        <p className="eyebrow">{featured ? service.title : "Servicios · TUCS Digital"}</p>
        <h1 id="service-title">{featured ? tourism.heading : service.title}</h1>
        <p className="section-lead">{featured ? service.longDescription ?? service.text : service.text}</p>
        <div className="service-detail-actions service-intro-actions">
          {availablePlans && <a href="#planes-del-servicio" className="action action-solid" data-cta="soft">
            <ActionContent icon={<ArrowDown size={16} aria-hidden="true" />}>{featured ? "Comparar planes" : "Ver planes y precios"}</ActionContent>
          </a>}
          <ActionLink href="/#brief" appearance={availablePlans ? "text" : "solid"} prefetch={false}>
            {featured ? "Consultar por mi agencia" : "Consultar por este servicio"}
          </ActionLink>
        </div>
      </div>
      {service.media?.cover ? <div className="service-hero-cover">
        <Image src={serviceImagePath(service.id, service.media.cover.id)} alt={service.media.cover.alt}
          width={800} height={600} loading="eager" unoptimized />
      </div> : <div className="service-hero-mark" aria-hidden="true">
        {featured ? <Compass strokeWidth={1} /> : <FeatureIcon icon={service.icon} />}
      </div>}
    </header>
    {!!detail && <div className="service-detail">
      {!featured && service.longDescription && <p>{service.longDescription}</p>}
      {service.audience && <div><h2>Para quién es</h2><p>{service.audience}</p></div>}
      {service.scope && <div><h2>Alcance del servicio</h2><p>{service.scope}</p></div>}
      {!!service.features?.length && <div><h2>Beneficios</h2>
        <ul aria-label="Beneficios">{service.features.map((benefit, i) => <li key={i}>{benefit}</li>)}</ul></div>}
      {!!service.exclusions?.length && <div><h2>Qué queda fuera</h2>
        <ul>{service.exclusions.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
    </div>}
    {!!service.media?.gallery.length && <section className="service-gallery" aria-labelledby="service-gallery-title">
      <h2 id="service-gallery-title">Galería</h2>
      <ul role="list">{service.media.gallery.map(image => <li key={image.id}>
        <Image src={serviceImagePath(service.id, image.id)} alt={image.alt} width={640} height={480} unoptimized />
      </li>)}</ul>
    </section>}
    <ServicePlans feed={plans} directPrice={service.price}
      title={featured ? tourism.plansTitle : undefined} label={featured ? tourism.offerLabel : undefined}
      intro={featured ? tourismOfferIntro(plans.plans) : undefined} />
    {!!service.faq?.length && <section className="service-faq" aria-labelledby="servicio-faq">
      <h2 id="servicio-faq">Preguntas sobre este servicio</h2>
      {service.faq.map(({ question, answer }, i) => <details key={i}><summary>{question}</summary><p>{answer}</p></details>)}
    </section>}
    {!!related.length && <section className="service-related" aria-labelledby="service-related-title">
      <div><h2 id="service-related-title">Más servicios</h2><Link href="/servicios" className="service-all-link" prefetch={false}>Ver todo el catálogo</Link></div>
      <ul role="list">{related.map(item => <li key={item.id}>
        <Link href={`/servicios/${item.id}`} prefetch={false}>
          <FeatureIcon icon={item.icon} /><span>{item.title}</span><ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </li>)}</ul>
    </section>}
  </article>;
}
