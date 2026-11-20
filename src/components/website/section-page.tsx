import { site } from "@/config/site";

export function SectionPage({ title, lead, children }: {
  title: string;
  lead: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="section-page shell">
      <p className="eyebrow">{site.name}</p>
      <h1>{title}</h1>
      <p className="section-lead">{lead}</p>
      {children}
    </section>
  );
}
