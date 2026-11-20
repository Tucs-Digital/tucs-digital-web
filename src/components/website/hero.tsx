import Image from "next/image";
import type { HeroCopy } from "@/lib/content/home";
import { ActionLink } from "./action-link";

export function Hero({ id, content }: { id: string; content: HeroCopy }) {
  return (
    <section id={id} className="hero" aria-labelledby="hero-title" data-motion="hero">
      <div className="shell hero-inner">
        <div className="hero-copy">
          <p className="eyebrow">{content.label}</p>
          <h1 id="hero-title" data-motion-target="headline">
            {content.lines.map((line) => <span key={line}>{line} </span>)}<em>{content.accent}</em>
          </h1>
          <p className="hero-description">{content.description}</p>
          <div className="hero-actions">
            <ActionLink href="/contacto">Solicitar presupuesto</ActionLink>
            <ActionLink href="/proyectos" appearance="text">Ver proyectos</ActionLink>
          </div>
        </div>
        <div className="hero-stage" aria-hidden="true" data-motion-target="art">
          <div className="stage-orbit" />
          <Image src="/assets/brand/laptop-editorial.webp" alt="" width={545} height={289}
            preload sizes="(max-width: 688px) 86vw, (max-width: 1100px) 46vw, 560px" />
        </div>
      </div>
    </section>
  );
}
