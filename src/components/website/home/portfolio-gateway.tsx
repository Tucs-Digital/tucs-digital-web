import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { PublishedWork } from "@/lib/content/home";

export function PortfolioGateway({ works }: { works: readonly PublishedWork[] }) {
  const count = works.length;
  return (
    <div className="archive-plate portfolio-gateway" data-portfolio-state={count > 1 ? "many" : count ? "one" : "empty"}>
      <div className="gateway-ingress" aria-hidden="true" />
      <div className="gateway-scenery" aria-hidden="true">
        <div className="gateway-camera">
          <i className="gateway-recess" />
          <i className="gateway-folio gateway-folio-near" />
          <i className="gateway-folio gateway-folio-far" />
        </div>
      </div>
      <div className="gateway-page">
        <p className="gateway-label micro">Portfolio TUCS</p>
        {count ? (
          <div className="gateway-collection" role="group" aria-label="Galería de proyectos publicados" tabIndex={count > 1 ? 0 : undefined}>
            <ul className="gateway-works">
              {works.map(work => (
                <li className="gateway-work" key={work.id} data-flip-id={work.id}>
                  <article className="gateway-work-face">
                    <Image src={work.cover} alt={work.alt} width={640} height={400}
                      sizes="(max-width: 688px) 78vw, (max-width: 1024px) 50vw, 32vw" />
                    <p className="micro">{work.category}</p>
                    <h3>{work.title}</h3>
                    <p>{work.summary}</p>
                  </article>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="gateway-reveal">
            <p className="gateway-title">Archivo en preparación</p>
            <p className="micro">SIN CASOS PUBLICADOS</p>
          </div>
        )}
        <Link className="gateway-link" href="/proyectos">Ver archivo de proyectos <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className="gateway-egress" aria-hidden="true" />
    </div>
  );
}
