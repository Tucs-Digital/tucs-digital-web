import { AppearanceForm } from "@/components/admin/appearance-form";
import { readAppearanceEditor } from "@/lib/cms/appearance";

export default async function AppearancePage() {
  const entry = await readAppearanceEditor();
  return <section>
    <header className="cms-catalog-header"><div>
      <p className="cms-kicker">Configuración</p><h1>Apariencia</h1>
      <p>Elegí con qué tema se presenta la web a los visitantes nuevos.</p>
    </div></header>
    <AppearanceForm key={entry.version ?? "initial"} {...entry} />
  </section>;
}
