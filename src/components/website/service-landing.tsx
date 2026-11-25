import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUpRight, Compass } from "lucide-react";
import { ActionContent } from "./action-link";
import { EditorialCopy } from "./editorial-copy";
import { ServicePlans } from "./service-plans";
import { FeatureIcon } from "./home/primitives";
import { serviceImagePath } from "@/lib/content/service-media";
import { servicePageDefaults, servicePlansIntro, type ServiceSection } from "@/lib/content/service-page";
import type { PublishedService } from "@/lib/content/services";
import type { PlanFeed } from "@/lib/content/plans";

export function ServiceLanding({ service, plans, catalog, preview = false }: {
  service: PublishedService; plans: PlanFeed; catalog: readonly PublishedService[]; preview?: boolean;
}) {
  const copy = service.page ?? servicePageDefaults(service.id);
  const { hero, headings } = copy;
  const related = copy.related.automatic ? catalog.filter(item => item.id !== service.id).slice(0, 3)
    : copy.related.ids.flatMap(id => catalog.filter(item => item.id === id && item.id !== service.id));
  const detail = (!hero.useDescription && service.longDescription) || service.audience || service.scope ||
    service.features?.length || service.exclusions?.length;
  const availablePlans = plans.plans.length > 0;
  const showPlansButton = hero.plansAction.label && availablePlans &&
    (hero.plansAction.href !== "#planes-del-servicio" || !copy.hidden.includes("plans"));
  const cover = service.media?.cover;
  const eyebrow = hero.useNameAsEyebrow ? service.title : hero.eyebrow;
  const gallery = service.media?.gallery ?? [];
  const sections: Record<ServiceSection, ReactNode> = {
    detail: !!detail && <div className="service-detail" data-service-section="detail">
      {headings.detail && <h2>{headings.detail}</h2>}
      {!hero.useDescription && service.longDescription && <EditorialCopy value={service.longDescription} />}
      {service.audience && <div>{headings.audience && <h2>{headings.audience}</h2>}<p>{service.audience}</p></div>}
      {service.scope && <div>{headings.scope && <h2>{headings.scope}</h2>}<EditorialCopy value={service.scope} /></div>}
      {!!service.features?.length && <div>{headings.benefits && <h2>{headings.benefits}</h2>}
        <ul aria-label={headings.benefits || undefined}>{service.features.map((benefit, i) => <li key={i}>{benefit}</li>)}</ul></div>}
      {!!service.exclusions?.length && <div>{headings.exclusions && <h2>{headings.exclusions}</h2>}
        <ul>{service.exclusions.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
    </div>,
    gallery: !!gallery.length && <section className="service-gallery" aria-labelledby="service-gallery-title" data-service-section="gallery">
      <h2 id="service-gallery-title">{headings.gallery}</h2>
      <ul role="list">{gallery.map(image => <li key={image.id}>
        <Image src={serviceImagePath(service.id, image.id, preview)} alt={image.alt} width={640} height={480} unoptimized />
      </li>)}</ul>
    </section>,
    plans: <ServicePlans feed={plans} directPrice={service.price} title={copy.plans.title} label={copy.plans.eyebrow}
      intro={servicePlansIntro(copy.plans, plans.plans)} included={copy.plans.included} excluded={copy.plans.excluded}
      contact={copy.plans.contact} contactHref={copy.plans.contactHref} />,
    faq: !!service.faq?.length && <section className="service-faq" aria-labelledby="servicio-faq" data-service-section="faq">
      <h2 id="servicio-faq">{headings.faq}</h2>
      {service.faq.map(({ question, answer }, i) => <details key={i}><summary>{question}</summary><EditorialCopy value={answer} /></details>)}
    </section>,
    related: !!related.length && <section className="service-related" aria-labelledby="service-related-title" data-service-section="related">
      <div><h2 id="service-related-title">{headings.related}</h2>{headings.relatedLink &&
        <a href={headings.relatedHref} className="service-all-link">{headings.relatedLink}</a>}</div>
      <ul role="list">{related.map(item => <li key={item.id}>
        <Link href={`/servicios/${item.id}`} prefetch={false}>
          <FeatureIcon icon={item.icon} /><span>{item.title}</span><ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </li>)}</ul>
    </section>,
  };
  return <article className="section-page service-landing shell" aria-labelledby="service-title">
    {hero.backLabel && <a href={hero.backHref} className="service-all-link service-back">
      <ArrowLeft size={16} aria-hidden="true" />{hero.backLabel}
    </a>}
    <header className="service-landing-hero" data-accent={hero.accent} data-art={!!cover || hero.iconStyle !== "none"}>
      <div className="service-hero-copy">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 id="service-title">{hero.title || service.title}</h1>
        <EditorialCopy className="section-lead" value={hero.intro ?? (hero.useDescription ? service.longDescription : undefined) ?? service.text} />
        {(showPlansButton || hero.contact.label) && <div className="service-detail-actions service-intro-actions">
          {showPlansButton && <a href={hero.plansAction.href} className="action action-solid" data-cta="soft">
            <ActionContent icon={<ArrowDown size={16} aria-hidden="true" />}>{hero.plansAction.label}</ActionContent>
          </a>}
          {hero.contact.label && <a href={hero.contact.href} className={`action action-${showPlansButton ? "text" : "solid"}`} data-cta="soft">
            <ActionContent>{hero.contact.label}</ActionContent>
          </a>}
        </div>}
      </div>
      {cover ? <div className="service-hero-cover">
        <Image src={serviceImagePath(service.id, cover.id, preview)} alt={cover.alt} width={800} height={600} loading="eager" unoptimized />
      </div> : hero.iconStyle !== "none" && <div className="service-hero-mark" aria-hidden="true">
        {hero.iconStyle === "compass" ? <Compass strokeWidth={1} /> : <FeatureIcon icon={service.icon} />}
      </div>}
    </header>
    {copy.order.filter(key => !copy.hidden.includes(key)).map(key => <Fragment key={key}>{sections[key]}</Fragment>)}
  </article>;
}
