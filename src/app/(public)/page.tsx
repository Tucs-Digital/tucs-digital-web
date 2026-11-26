import { Section } from "@/components/website/home/sections";
import { getHomeSections } from "@/lib/content/home";
import { BriefSelection } from "@/components/website/home/brief-selection";
import { CinematicHome } from "@/components/animations/cinematic-home";
import { readPublishedProjects } from "@/lib/cms/public-projects";
import { readPublishedServices } from "@/lib/cms/public-services";
import { readPublishedPlan, readPublishedPlans } from "@/lib/cms/public-plans";
import type { BriefPlan, PlanFeed } from "@/lib/content/plans";
import { tourism, tourismOfferIntro } from "@/lib/content/tourism";
import "lenis/dist/lenis.css";
import "./home.css";
import "./motion.css";
import "./hero-cinema.css";
import "./technology.css";
import "./process.css";
import "./triptych.css";
import "./faq.css";
import "./contact-finale.css";
import "./studio-architecture.css";
import "./pricing-assembly.css";
import "./services-editorial.css";

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const [{ plan }, projects, serviceFeed] = await Promise.all([searchParams, readPublishedProjects(true), readPublishedServices(false)]);
  const serviceSlugs = serviceFeed.services.map(service => service.id);
  const tourismPublished = serviceSlugs.includes(tourism.serviceId);
  const pricingServices = tourismPublished ? [tourism.serviceId] : serviceSlugs;
  const [plans, selected] = await Promise.all([
    serviceFeed.state === "ready" ? readPublishedPlans(pricingServices, true) : { state: "unavailable", plans: [] } satisfies PlanFeed,
    typeof plan === "string" ? readPublishedPlan(plan, serviceSlugs) : null,
  ]);
  const visible = new Map(serviceFeed.services.map(service => [service.id, service]));
  const linked = selected && visible.get(selected.serviceSlug);
  const initialPlan: BriefPlan | null = selected && linked
    ? { id: selected.id, title: selected.title, service: linked.title, area: linked.briefArea }
    : null;
  const highlights = serviceFeed.state === "ready"
    ? { state: "ready", services: serviceFeed.services.filter(service => service.featured !== false) } as const
    : serviceFeed;
  return <BriefSelection key={initialPlan?.id} initialPlan={initialPlan}><CinematicHome>{getHomeSections().map((section, index) => {
    const displaySection = section.kind === "pricing" && tourismPublished ? {
      ...section, content: { ...section.content, title: "Planes para", accent: "agencias de viajes", text: tourismOfferIntro(plans.plans) },
    } : section;
    const content = <Section key={section.id} section={displaySection} index={index} projects={projects}
      serviceFeed={highlights} plans={plans} planServices={visible} />;
    if (section.kind === "services") return <div key={section.id} className="scene-rail" data-scene-rail="services">
      <div className="services-window">{content}</div>
    </div>;
    return section.kind === "technology" || section.kind === "process" || section.kind === "benefits"
      ? <div key={section.id} className="scene-rail" data-scene-rail={section.kind}>{content}</div> : content;
  })}</CinematicHome></BriefSelection>;
}
