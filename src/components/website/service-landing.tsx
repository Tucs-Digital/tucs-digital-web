import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUpRight, CalendarDays, Check, ChevronDown, Code, Compass, ImageIcon, Layers, Search, Zap } from "lucide-react";
import { ActionContent } from "./action-link";
import { EditorialCopy } from "./editorial-copy";
import { ServicePlans } from "./service-plans";
import { FeatureIcon } from "./home/primitives";
import { serviceImagePath } from "@/lib/content/service-media";
import { orderedServiceSections, servicePageDefaults, servicePlansIntro, type ServiceSection } from "@/lib/content/service-page";
import type { PublishedService } from "@/lib/content/services";
import type { PlanFeed } from "@/lib/content/plans";
import { ServiceLandingMotion } from "./service-landing-motion";
import "../../app/(public)/service-brochure.css";

const benefitIcons = { layers: Layers, search: Search, calendar: CalendarDays, check: Check, bolt: Zap, code: Code };

export function ServiceLanding({ service, plans, catalog, preview = false }: {
  service: PublishedService; plans: PlanFeed; catalog: readonly PublishedService[]; preview?: boolean;
}) {
  const copy = service.page ?? servicePageDefaults(service.id);
  const { hero, headings } = copy;
  const brochure = copy.brochure;
  const { presentation, benefits, highlights, closing, process } = brochure ?? {};
  const related = copy.related.automatic ? catalog.filter(item => item.id !== service.id).slice(0, 3)
    : copy.related.ids.flatMap(id => catalog.filter(item => item.id === id && item.id !== service.id));
  const detail = (!hero.useDescription && service.longDescription) || service.audience || service.scope ||
    service.features?.length || service.exclusions?.length;
  const availablePlans = plans.plans.length > 0 || (plans.state === "ready" && !!copy.plans.options?.length);
  const showPlansButton = hero.plansAction.label && availablePlans &&
    (hero.plansAction.href !== "#planes-del-servicio" || !copy.hidden.includes("plans"));
  const cover = service.media?.cover;
  const eyebrow = hero.useNameAsEyebrow ? service.title : hero.eyebrow;
  const gallery = service.media?.gallery ?? [];
  const sections: Record<ServiceSection, ReactNode> = {
    detail: (presentation || benefits || detail) && <div className="service-editorial-detail" data-service-section="detail">
      {presentation && <section className="service-presentation service-brochure-block">
        <div>{presentation.eyebrow && <p className="eyebrow">{presentation.eyebrow}</p>}<h2>{presentation.title}</h2></div>
        <EditorialCopy className="service-presentation-copy" value={presentation.body} />
      </section>}
      {benefits && <section className="service-benefits service-brochure-block">
        {benefits.eyebrow && <p className="eyebrow">{benefits.eyebrow}</p>}
        <h2>{benefits.title}</h2>
        <ul role="list">{benefits.cards.map(({ icon, title, text }, i) => {
          const Icon = benefitIcons[icon];
          return <li key={i}><span className="service-benefit-icon"><Icon size={19} aria-hidden="true" /></span><h3>{title}</h3><p>{text}</p></li>;
        })}</ul>
      </section>}
      {detail && <div className="service-detail service-brochure-block">
        {headings.detail && <h2>{headings.detail}</h2>}
        {!hero.useDescription && service.longDescription && <EditorialCopy value={service.longDescription} />}
        {service.audience && <div>{headings.audience && <h2>{headings.audience}</h2>}<p>{service.audience}</p></div>}
        {service.scope && <div>{headings.scope && <h2>{headings.scope}</h2>}<EditorialCopy value={service.scope} /></div>}
        {!!service.features?.length && <div>{headings.benefits && <h2>{headings.benefits}</h2>}
          <ul aria-label={headings.benefits || undefined}>{service.features.map((benefit, i) => <li key={i}>{benefit}</li>)}</ul></div>}
        {!!service.exclusions?.length && <div>{headings.exclusions && <h2>{headings.exclusions}</h2>}
          <ul>{service.exclusions.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
      </div>}
    </div>,
    gallery: !!gallery.length && <section className="service-gallery" aria-labelledby="service-gallery-title" data-service-section="gallery">
      {brochure?.galleryEyebrow && <p className="eyebrow">{brochure.galleryEyebrow}</p>}
      <h2 id="service-gallery-title">{headings.gallery}</h2>
      {brochure?.galleryIntro && <EditorialCopy className="service-gallery-intro" value={brochure.galleryIntro} />}
      <ul role="list">{gallery.map(image => {
        const src = serviceImagePath(service.id, image.id, preview);
        const art = <Image src={src} alt={image.alt} width={image.dimensions?.width ?? 640} height={image.dimensions?.height ?? 480} unoptimized />;
        return image.label || image.caption ? <li key={image.id} className="service-gallery-captioned">
          <figure>
            <a href={src} aria-label={`Ampliar ilustración: ${image.label || image.alt || image.caption}`}>{art}</a>
            <figcaption>{image.label && <strong>{image.label}</strong>}{image.caption && <p>{image.caption}</p>}</figcaption>
          </figure>
        </li> : <li key={image.id}>{art}</li>;
      })}</ul>
    </section>,
    process: process && <section className="service-process service-brochure-block" aria-labelledby="service-process-title" data-service-section="process">
      {process.eyebrow && <p className="eyebrow">{process.eyebrow}</p>}
      <h2 id="service-process-title">{process.title}</h2>
      <ol>{process.steps.map(({ title, text }, i) => <li key={i}>
        <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{text}</p>
      </li>)}</ol>
    </section>,
    plans: <ServicePlans feed={plans} directPrice={service.price} title={copy.plans.title} label={copy.plans.eyebrow}
      intro={servicePlansIntro(copy.plans, plans.plans)} included={copy.plans.included} excluded={copy.plans.excluded}
      contact={copy.plans.contact} contactHref={copy.plans.contactHref} options={copy.plans.options}
      recommendedPlan={brochure?.recommendedPlan} recommendedLabel={brochure?.recommendedLabel} />,
    faq: !!service.faq?.length && <section className="service-faq" aria-labelledby="servicio-faq" data-service-section="faq">
      <div className="service-faq-heading">
        {brochure?.faqEyebrow && <p className="eyebrow">{brochure.faqEyebrow}</p>}
        <h2 id="servicio-faq">{headings.faq}</h2>
        {brochure?.faqIntro && <p>{brochure.faqIntro}</p>}
      </div>
      <div className="service-faq-list">{service.faq.map(({ question, answer }, i) => <details key={i}>
        <summary><span>{question}</span><ChevronDown size={16} aria-hidden="true" /></summary><EditorialCopy value={answer} />
      </details>)}</div>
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
    <header className="service-landing-hero" data-accent={hero.accent}>
      <div className="service-hero-title">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 id="service-title">{hero.title || service.title}</h1>
      </div>
      <div className="service-hero-copy">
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
    </header>
    {cover ? <figure>
      <div className="service-hero-cover" data-accent={hero.accent} data-illustrated={!!cover.dimensions}>
        <Image src={serviceImagePath(service.id, cover.id, preview)} alt={cover.alt}
          width={cover.dimensions?.width ?? 1600} height={cover.dimensions?.height ?? 450} loading="eager" unoptimized />
      </div>
      {(cover.label || cover.caption) && <figcaption className="service-cover-caption">
        {cover.label && <span>{cover.label}</span>}{cover.caption && <span>{cover.caption}</span>}
      </figcaption>}
    </figure> : hero.iconStyle !== "none" && <div className="service-hero-cover service-hero-mark" data-accent={hero.accent} aria-hidden="true">
      {hero.iconStyle === "compass" ? <Compass strokeWidth={1.2} /> : brochure ? <ImageIcon strokeWidth={1.2} /> : <FeatureIcon icon={service.icon} />}
    </div>}
    {!!highlights?.length && <ol className="service-highlights" role="list">{highlights.map(({ title, text }, i) => <li key={i}>
      <p><span aria-hidden="true">{String(i + 1).padStart(2, "0")} / </span><strong>{title}</strong></p><p>{text}</p>
    </li>)}</ol>}
    {orderedServiceSections(copy.order).filter(key => !copy.hidden.includes(key)).map(key => <Fragment key={key}>{sections[key]}</Fragment>)}
    {closing && <section className="service-closing" id="consulta">
      <h2>{closing.title}</h2><p>{closing.text}</p>
      <a href={closing.action.href} className="action action-solid" data-cta="soft"><ActionContent>{closing.action.label}</ActionContent></a>
    </section>}
    {!preview && <ServiceLandingMotion key={service.id} />}
  </article>;
}
