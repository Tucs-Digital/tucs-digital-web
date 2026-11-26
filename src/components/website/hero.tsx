import Image from "next/image";
import type { HeroCopy } from "@/lib/content/home";
import { ActionLink } from "./action-link";

export function Hero({ id, content }: { id: string; content: HeroCopy }) {
  return (
    <section id={id} className="hero" aria-labelledby="hero-title" data-motion="hero">
      <svg className="hero-mobile-ribbons" viewBox="0 0 390 740" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="hero-ribbon-upper" x1="390" x2="163" y1="21" y2="268" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--hero-ribbon-ink)" stopOpacity=".23" />
            <stop offset="1" stopColor="var(--hero-ribbon-ink)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="hero-ribbon-lower" x1="374" x2="135" y1="359" y2="750" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--hero-ribbon-ink)" stopOpacity=".19" />
            <stop offset=".6" stopColor="var(--hero-ribbon-ink)" stopOpacity=".36" />
            <stop offset="1" stopColor="var(--hero-ribbon-ink)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M390 8C333 36 304 88 256 126C181 188 100 196 0 214V292C142 275 236 232 310 190C343 170 366 165 390 160Z"
          fill="url(#hero-ribbon-upper)" />
        <path d="M390 180C323 222 294 324 221 397C155 464 90 482 0 567V740H390Z"
          fill="url(#hero-ribbon-lower)" />
        <path d="M0 730C120 626 274 638 390 561" fill="none" stroke="var(--hero-ribbon-line)" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
      </svg>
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
                    preload sizes="(max-width: 536px) calc(100vw - 24px), (max-width: 688px) 512px, (max-width: 1250px) 48vw, 560px" />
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
