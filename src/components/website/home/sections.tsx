import { ArrowDownRight, Check, ChevronDown } from "lucide-react";
import Link from "next/link";
import { type HomeSection, services } from "@/lib/content/home";
import { Hero } from "../hero";
import { SectionHeading } from "./primitives";
import { Brief } from "./brief";
import { PlanLink } from "./brief-selection";
import { TechnologyHandoff, TechnologyLab } from "./technology-lab";
import { ProcessChamber } from "./process-chamber";
import { DecisionTriptych } from "./decision-triptych";
import { ContactScenery } from "./contact-scenery";
import { StudioArchitecture } from "./studio-architecture";
import { ProjectIndex } from "./project-index";
import type { ProjectFeed } from "@/lib/content/projects";
import { ServicesList } from "../services-list";
import type { PublishedService, ServiceFeed } from "@/lib/content/services";
import type { PlanFeed } from "@/lib/content/plans";
import { WhatsAppAction } from "../contact-channels";

// Sólo los presets del componente pasan a data-motion. No se ejecuta contenido del CMS.
type Feeds = { projects: ProjectFeed; serviceFeed: ServiceFeed; plans: PlanFeed; planServices: ReadonlyMap<string, PublishedService> };

function Body({ section, projects, serviceFeed, plans, planServices }: Feeds & { section: Exclude<HomeSection, HomeSection<"hero">> }) {
  switch (section.kind) {
    case "studio":
      return <div className="studio-space" aria-hidden="true" />;
    case "services":
      return <ServicesList feed={serviceFeed} home />;
    case "benefits":
      return <DecisionTriptych cards={section.content.cards} />;
    case "pricing":
      if (!plans.plans.length) return <div>
        <p className="service-message">{plans.state === "unavailable" ? "No pudimos cargar los planes. Volvé a intentar en unos minutos."
          : "Por ahora no hay planes destacados."}</p>
        <Link href="/servicios" prefetch={false} className="service-all-link" data-cta="soft">Explorar servicios</Link>
      </div>;
      return <div className="pricing-assembly">
        <div className="pricing-bed" aria-hidden="true" />
        <ul className="plan-grid" data-plan-count={plans.plans.length}>{plans.plans.map((plan, i) => {
          const service = planServices.get(plan.serviceSlug)!;
          return <li className="plan-card" key={plan.id} data-plan-id={plan.id}>
            <div className="plan-stock" aria-hidden="true" />
            <div className="plan-index"><p className="micro">MODALIDAD / {String(i + 1).padStart(2, "0")}</p></div>
            <div className="plan-heading"><h3>{plan.title}</h3><p className="quote">{plan.price}</p></div>
            {!!plan.inclusions.length && <ul>{plan.inclusions.slice(0, 3).map((item, j) => <li key={j}><Check size={15} aria-hidden="true" />{item}</li>)}</ul>}
            <PlanLink plan={{ id: plan.id, title: plan.title, service: service.title, area: service.briefArea }} />
            <Link href={`/servicios/${plan.serviceSlug}#plan-${plan.id}`} prefetch={false} className="plan-detail-link" data-cta="soft"
              aria-label={`Ver alcance de ${plan.title}`}>Ver alcance</Link>
          </li>;
        })}</ul>
        <div className="pricing-transfer" aria-hidden="true" />
      </div>;
    case "projects":
      // Planes mide .work-window como ancla de su propio relevo. No es una galería desplazable.
      return <ProjectIndex feed={projects} />;
    case "technology":
      return <TechnologyLab tools={section.content.tools} />;
    case "process":
      return <ProcessChamber steps={section.content.steps} />;
    case "faq":
      return <div className="questions">{section.content.questions.map(({ id, question, answer }, i) => (
        <details key={id} name="home-faq">
          <summary>
            <span className="faq-index" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <span className="faq-question">{question}</span>
            <ChevronDown size={18} aria-hidden="true" />
            <i className="faq-rule" aria-hidden="true" />
          </summary>
          <p>{answer}</p>
        </details>
      ))}</div>;
    case "contact":
      return <div className="finale-brief"><Brief options={services.map(({ id, title, icon }) => ({ id, title, icon }))} /></div>;
  }
}

export function Section({ section, index, ...feeds }: Feeds & { section: HomeSection; index: number }) {
  const { serviceFeed } = feeds;
  if (section.kind === "hero") return <Hero id={section.id} content={section.content} />;
  return (
    <section className={`home-section section-${section.kind}`} id={section.id}
      aria-labelledby={`${section.id}-title`} data-motion={section.kind}>
      {section.kind === "contact" && <ContactScenery />}
      {section.kind === "studio" && <StudioArchitecture />}
      <div className="shell home-row">
        <div>
          <SectionHeading id={section.id} index={index} content={section.content} />
          {section.kind === "services" && serviceFeed.services.length > 1 && <div className="stack-index">
            <span className="micro" aria-hidden="true">ÁREAS DE TRABAJO</span>
            <div className="stack-titles" aria-hidden="true">{serviceFeed.services.map((card, i) =>
              <span key={card.id}><b>{String(i + 1).padStart(2, "0")}</b>{card.title}</span>)}</div>
            <div className="stack-marks" aria-hidden="true">{serviceFeed.services.map(card => <i key={card.id} />)}</div>
            <div className="service-stack-actions">
              {/* Navegación nativa: el destino de este único control sigue la tarjeta activa. */}
              <a className="service-card-cta" data-service-action data-cta="soft" href={`/servicios/${serviceFeed.services[0].id}`}
                aria-label={`Ver servicio: ${serviceFeed.services[0].title}`}>Ver servicio <ArrowDownRight aria-hidden="true" size={15} /></a>
              <Link className="service-all-link" href="/servicios" prefetch={false} data-cta="soft">Ver catálogo</Link>
            </div>
          </div>}
          {section.kind === "studio" && <p className="editorial-note"><ArrowDownRight size={15} aria-hidden="true" /> Presentación editorial provisional</p>}
          {section.kind === "contact" && <div className="contact-quick"><WhatsAppAction /></div>}
        </div>
        <Body section={section} {...feeds} />
      </div>
      {section.kind === "faq" && <div className="faq-bridge" aria-hidden="true"><i /><i /><i /></div>}
      {section.kind === "technology" && <TechnologyHandoff />}
      {section.kind === "studio" && <>
        <div className="stair-cover" aria-hidden="true">
          <div className="shell"><small>TUCS DIGITAL &nbsp; / &nbsp; ESTUDIO</small><strong>Diseño<span> × </span>Desarrollo</strong></div>
        </div>
        <div className="stair-curtain" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => <i key={i}><b>0{i + 1}</b></i>)}
        </div>
      </>}
    </section>
  );
}
