import { SectionPage } from "@/components/website/section-page";
import { readPublishedServices } from "@/lib/cms/public-services";
import { readPublishedPlans } from "@/lib/cms/public-plans";
import { ServicesList } from "@/components/website/services-list";
import { readServiceIndex } from "@/lib/cms/service-index";
import "../services-editorial.css";

export async function generateMetadata() {
  const copy = await readServiceIndex();
  return { title: copy.seo.title || "Servicios", description: copy.seo.description || copy.summary.slice(0, 160),
    ...(copy.seo.noIndex ? { robots: { index: false, follow: false } } : {}) };
}

export default async function ServicesPage() {
  const [feed, copy] = await Promise.all([readPublishedServices(false), readServiceIndex()]);
  const plans = await readPublishedPlans(feed.services.map(service => service.id));
  return (
    <SectionPage title={copy.title} lead={copy.summary}>
      <ServicesList feed={feed} plans={plans} />
    </SectionPage>
  );
}
