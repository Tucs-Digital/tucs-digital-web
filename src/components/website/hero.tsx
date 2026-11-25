import Image from "next/image";
import type { HeroCopy } from "@/lib/content/home";
import { ActionLink } from "./action-link";

export function Hero({ id, content }: { id: string; content: HeroCopy }) {
  return (
    <section id={id} className="hero" aria-labelledby="hero-title" data-motion="hero">
      <div className="shell hero-inner">
        <div className="hero-copy">
          <p className="eyebrow">{content.label}</p>
          <h1 id="hero-title" data-motion-target="headline" aria-label={[...content.lines, content.accent].join(" ")}>
            {content.lines.map((line, i) => <span key={i}
              className={`hero-line${i === content.lines.length - 1 ? " hero-line-launch" : ""}`}>{line} </span>)}
            <em className="hero-line hero-line-accent">{content.accent}</em>
          </h1>
          <p className="hero-description">{content.description}</p>
          <div className="hero-actions">
            <ActionLink href="/contacto" motion="magnetic">Solicitar presupuesto</ActionLink>
            <ActionLink href="/proyectos" appearance="text">Ver proyectos</ActionLink>
          </div>
        </div>
        <div className="hero-stage" aria-hidden="true" data-motion-target="art">
          <div className="stage-orbit" />
          <div className="hero-art-scroll">
            <div className="hero-art-entry">
              <div className="hero-art-float">
                <div className="hero-art-tilt">
                  <Image src="/assets/brand/laptop-editorial.webp" alt="" width={545} height={289}
                    preload sizes="(max-width: 432px) calc(100vw - 40px), (max-width: 688px) 392px, (max-width: 1250px) 48vw, 560px" />
                  <span className="hero-art-reflection"><i /></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <span className="hero-handoff" aria-hidden="true" />
    </section>
  );
}
