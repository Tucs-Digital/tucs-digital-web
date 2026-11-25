import type { Metadata } from "next";
import Link from "next/link";
import { ServiceLanding } from "@/components/website/service-landing";
import { readServiceEditor } from "@/lib/cms/read";
import { readPublishedServices, serviceView } from "@/lib/cms/public-services";
import { readPublishedPlans } from "@/lib/cms/public-plans";
import "../../../../../(public)/services-editorial.css";

export const metadata: Metadata = { title: "Vista previa privada", robots: { index: false, follow: false } };

export default async function ServicePreview({ params }: PageProps<"/admin/servicios/vista-previa/[slug]">) {
  const { slug } = await params;
  const entry = await readServiceEditor(slug);
  const [plans, catalog] = await Promise.all([readPublishedPlans([slug]), readPublishedServices(false)]);
  return <>
    <div className="cms-editor-side-card">
      <p>Vista previa privada de la ficha guardada. Los planes y servicios relacionados muestran sus versiones publicadas.</p>
      <Link className="cms-row-link" href={`/admin/servicios/editar/${slug}`}>Volver a editar</Link>
    </div>
    <ServiceLanding service={serviceView(slug, entry.fields)} plans={plans} catalog={catalog.services} preview />
  </>;
}
