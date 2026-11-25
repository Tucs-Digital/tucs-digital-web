import { SectionPage } from "@/components/website/section-page";
import { readPublishedServices } from "@/lib/cms/public-services";
import { readPublishedPlans } from "@/lib/cms/public-plans";
import { ServicesList } from "@/components/website/services-list";
import { servicesHeading } from "@/lib/content/tourism";
import "../services-editorial.css";

export const metadata = { title: "Servicios" };

export default async function ServicesPage() {
  const feed = await readPublishedServices(false);
  const plans = await readPublishedPlans(feed.services.map(service => service.id));
  return (
    <SectionPage title={`${servicesHeading.title} ${servicesHeading.accent}`} lead={servicesHeading.text}>
      <ServicesList feed={feed} plans={plans} />
    </SectionPage>
  );
}
