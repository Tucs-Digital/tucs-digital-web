import Image from "next/image";
import { ArrowDownRight, Check, ChevronDown, FolderOpen } from "lucide-react";
import { type HomeSection, services } from "@/lib/content/home";
import { Hero } from "../hero";
import { FeatureCards, SectionHeading } from "./primitives";
import { Brief } from "./brief";
import { PlanLink } from "./brief-selection";
import { TechnologyHandoff, TechnologyLab } from "./technology-lab";
import { ProcessChamber } from "./process-chamber";

// Sólo los presets del componente pasan a data-motion. No se ejecuta contenido del CMS.
function Body({ section }: { section: Exclude<HomeSection, HomeSection<"hero">> }) {
  switch (section.kind) {
    case "studio":
      return (
        <div className="studio-plate" aria-hidden="true">
          <div className="plate-grid" /><i className="plate-layer" /><i className="plate-layer" />
          <div className="plate-front"><Image src="/assets/logos/logo-horizontal-original.png" width={920}
            height={301} sizes="140px" alt="" /></div>
          <span className="plate-caption">TUCS DIGITAL &nbsp; / &nbsp; IDENTIDAD</span>
        </div>
      );
    case "services":
    case "benefits":
      return <FeatureCards cards={section.content.cards} />;
    case "pricing":
      return <ul className="plan-grid">{section.content.plans.map((plan, i) => (
        <li className="surface plan-card" key={plan.id}>
          <p className="micro">MODALIDAD / 0{i + 1}</p><h3>{plan.title}</h3>
          <p className="quote">A cotizar</p>
          <ul>{plan.items.map((item) => <li key={item}><Check size={15} aria-hidden="true" />{item}</li>)}</ul>
          <PlanLink service={plan.service} title={plan.title} />
        </li>
      ))}</ul>;
    case "projects":
      return section.content.works.length
        ? <div className="work-window" role="group" aria-label="Galería de proyectos publicados" tabIndex={0}><ul className="work-grid">{section.content.works.map((work) => (
          <li className="surface work-card" key={work.id}><Image src={work.cover} alt={work.alt} width={640} height={400} />
            <p className="micro">{work.category}</p><h3>{work.title}</h3><p>{work.summary}</p></li>
        ))}</ul></div>
        : <div className="archive-plate">
          <div className="archive-label"><FolderOpen size={20} aria-hidden="true" /><span>Portfolio TUCS</span></div>
          <span className="archive-symbol" aria-hidden="true">↗</span>
          <p>Archivo en preparación</p><span className="micro">SIN CASOS PUBLICADOS</span>
        </div>;
    case "technology":
      return <TechnologyLab tools={section.content.tools} />;
    case "process":
      return <ProcessChamber steps={section.content.steps} />;
    case "faq":
      return <div className="questions">{section.content.questions.map(({ id, question, answer }) => (
        <details key={id} name="home-faq"><summary>{question}<ChevronDown size={18} aria-hidden="true" /></summary><p>{answer}</p></details>
      ))}</div>;
    case "contact":
      return <Brief options={services.map(({ id, title }) => ({ id, title }))} />;
  }
}

export function Section({ section, index }: { section: HomeSection; index: number }) {
  if (section.kind === "hero") return <Hero id={section.id} content={section.content} />;
  return (
    <section className={`home-section section-${section.kind}`} id={section.id}
      aria-labelledby={`${section.id}-title`} data-motion={section.kind}>
      <div className="shell home-row">
        <div>
          <SectionHeading id={section.id} index={index} content={section.content} />
          {section.kind === "services" && <div className="stack-index" aria-hidden="true">
            <span className="micro">ÁREAS DE TRABAJO</span>
            <div className="stack-titles">{section.content.cards.map((card, i) =>
              <span key={card.id}><b>{String(i + 1).padStart(2, "0")}</b>{card.title}</span>)}</div>
            <div className="stack-marks">{section.content.cards.map(card => <i key={card.id} />)}</div>
          </div>}
          {section.kind === "studio" && <p className="editorial-note"><ArrowDownRight size={15} aria-hidden="true" /> Presentación editorial provisional</p>}
        </div>
        <Body section={section} />
      </div>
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
