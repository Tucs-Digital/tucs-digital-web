"use client";

import { Input } from "@/components/ui/input";
import { CheckboxField, SelectField, Textarea } from "@/components/ui/form-controls";
import { brochureIcons, type ServiceBrochure } from "@/lib/content/service-page";
import { EditorSection } from "./editor-frame";
import { RichTextField } from "./rich-text-field";

const icons = ["Capas", "Búsqueda", "Calendario", "Marca de verificación", "Rayo", "Código"];
const emptyCard = { icon: "layers", title: "", text: "" } as const;

export function ServiceBrochureFields({ value, onChange, publishedPlans, disabled }: {
  value: ServiceBrochure; onChange: (next: ServiceBrochure) => void;
  publishedPlans: readonly { id: string; title: string }[]; disabled: boolean;
}) {
  const set = (patch: Partial<ServiceBrochure>) => onChange({ ...value, ...patch });
  const { presentation, benefits, closing, recommendedPlan, process } = value;
  const highlights = value.highlights ?? [];
  return <>
    <EditorSection title="Destacados de la ficha" hint="Hasta tres puntos breves debajo de la portada. Se numeran automáticamente.">
      {highlights.map((item, i) => <div key={i} className="cms-faq-editor">
        <label>Título del destacado {i + 1}<Input required maxLength={120} value={item.title}
          onChange={e => set({ highlights: highlights.map((row, j) => j === i ? { ...row, title: e.target.value } : row) })} /></label>
        <label>Descripción del destacado {i + 1}<Textarea required maxLength={600} value={item.text}
          onChange={e => set({ highlights: highlights.map((row, j) => j === i ? { ...row, text: e.target.value } : row) })} /></label>
        <button type="button" className="cms-row-link" onClick={() => set({ highlights: highlights.filter((_, j) => i !== j) })}>Quitar destacado {i + 1}</button>
      </div>)}
      <button type="button" className="cms-action-secondary" disabled={highlights.length >= 3}
        onClick={() => set({ highlights: [...highlights, { title: "", text: "" }] })}>Agregar destacado</button>
    </EditorSection>
    <EditorSection title="Presentación y beneficios visuales" hint="Estos bloques acompañan a Detalle al reordenar u ocultar la sección.">
      <CheckboxField label="Mostrar presentación editorial" checked={!!presentation}
        onCheckedChange={checked => set({ presentation: checked ? { eyebrow: "", title: "", body: "" } : undefined })} />
      {presentation && <div className="cms-faq-editor">
        <label>Antetítulo de presentación<Input maxLength={120} value={presentation.eyebrow} onChange={e => set({ presentation: { ...presentation, eyebrow: e.target.value } })} /></label>
        <label>Título de presentación<Input required maxLength={120} value={presentation.title} onChange={e => set({ presentation: { ...presentation, title: e.target.value } })} /></label>
        <RichTextField label="Texto de presentación" required max={2400} disabled={disabled} value={presentation.body}
          onChange={body => set({ presentation: { ...presentation, body: body ?? "" } })} />
      </div>}
      <CheckboxField label="Mostrar tarjetas de beneficios" checked={!!benefits}
        onCheckedChange={checked => set({ benefits: checked ? { title: "", eyebrow: "", cards: [emptyCard] } : undefined })} />
      {benefits && <>
        <label>Antetítulo de tarjetas<Input maxLength={120} value={benefits.eyebrow} onChange={e => set({ benefits: { ...benefits, eyebrow: e.target.value } })} /></label>
        <label>Título de tarjetas<Input required maxLength={120} value={benefits.title} onChange={e => set({ benefits: { ...benefits, title: e.target.value } })} /></label>
        {benefits.cards.map((card, i) => {
          const change = (patch: Partial<typeof card>) => set({ benefits: { ...benefits, cards: benefits.cards.map((item, j) =>
            j === i ? { ...item, ...patch } : item) } });
          return <div key={i} className="cms-faq-editor">
            <SelectField label={`Icono de tarjeta ${i + 1}`} value={card.icon} options={brochureIcons.map((icon, j) => ({ value: icon, label: icons[j] }))}
              onValueChange={icon => change({ icon: icon as typeof card.icon })} />
            <label>Título de tarjeta {i + 1}<Input required maxLength={120} value={card.title} onChange={e => change({ title: e.target.value })} /></label>
            <label>Descripción de tarjeta {i + 1}<Textarea required maxLength={600} value={card.text} onChange={e => change({ text: e.target.value })} /></label>
            <button type="button" className="cms-row-link" disabled={benefits.cards.length === 1}
              onClick={() => set({ benefits: { ...benefits, cards: benefits.cards.filter((_, j) => i !== j) } })}>Quitar tarjeta {i + 1}</button>
          </div>;
        })}
        <button type="button" className="cms-action-secondary" disabled={benefits.cards.length >= 6}
          onClick={() => set({ benefits: { ...benefits, cards: [...benefits.cards, emptyCard] } })}>Agregar tarjeta de beneficio</button>
      </>}
    </EditorSection>
    <EditorSection title="Galería y proceso">
      <label>Antetítulo de galería<Input maxLength={120} value={value.galleryEyebrow ?? ""}
        onChange={e => set({ galleryEyebrow: e.target.value })} /></label>
      <RichTextField label="Introducción de galería y enlaces a ejemplos" max={1800} disabled={disabled}
        value={value.galleryIntro} onChange={galleryIntro => set({ galleryIntro: galleryIntro || undefined })} />
      <CheckboxField label="Mostrar pasos del proceso" checked={!!process}
        onCheckedChange={checked => set({ process: checked ? { title: "", eyebrow: "", steps: [{ title: "", text: "" }] } : undefined })} />
      {process && <>
        <label>Antetítulo del proceso<Input maxLength={120} value={process.eyebrow}
          onChange={e => set({ process: { ...process, eyebrow: e.target.value } })} /></label>
        <label>Título del proceso<Input required maxLength={120} value={process.title}
          onChange={e => set({ process: { ...process, title: e.target.value } })} /></label>
        {process.steps.map((step, i) => {
          const change = (patch: Partial<typeof step>) => set({ process: { ...process, steps: process.steps.map((row, j) =>
            j === i ? { ...row, ...patch } : row) } });
          return <div key={i} className="cms-faq-editor">
            <label>Título del paso {i + 1}<Input required maxLength={120} value={step.title}
              onChange={e => change({ title: e.target.value })} /></label>
            <label>Descripción del paso {i + 1}<Textarea required maxLength={600} value={step.text}
              onChange={e => change({ text: e.target.value })} /></label>
            <button type="button" className="cms-row-link" disabled={process.steps.length === 1}
              onClick={() => set({ process: { ...process, steps: process.steps.filter((_, j) => i !== j) } })}>Quitar paso {i + 1}</button>
          </div>;
        })}
        <button type="button" className="cms-action-secondary" disabled={process.steps.length >= 6}
          onClick={() => set({ process: { ...process, steps: [...process.steps, { title: "", text: "" }] } })}>Agregar paso</button>
      </>}
    </EditorSection>
    <EditorSection title="Recomendación, preguntas y cierre">
      <SelectField label="Plan recomendado" value={recommendedPlan ?? ""} options={[
        { value: "", label: "Sin recomendación" },
        ...publishedPlans.map(plan => ({ value: plan.id, label: plan.title })),
        ...(recommendedPlan && !publishedPlans.some(plan => plan.id === recommendedPlan) ? [{ value: recommendedPlan, label: `${recommendedPlan} · No publicado` }] : []),
      ]} onValueChange={id => set({ recommendedPlan: id || undefined })} />
      {recommendedPlan && <label>Etiqueta del plan recomendado<Input maxLength={120} value={value.recommendedLabel ?? ""}
        placeholder="Recomendado" onChange={e => set({ recommendedLabel: e.target.value.trim() ? e.target.value : undefined })} /></label>}
      <label>Antetítulo de preguntas<Input maxLength={120} value={value.faqEyebrow ?? ""} onChange={e => set({ faqEyebrow: e.target.value })} /></label>
      <label>Introducción de preguntas<Textarea maxLength={600} value={value.faqIntro ?? ""} onChange={e => set({ faqIntro: e.target.value })} /></label>
      <CheckboxField label="Mostrar llamado a la acción de cierre" checked={!!closing}
        onCheckedChange={checked => set({ closing: checked ? { title: "", text: "", action: { label: "", href: "/#brief" } } : undefined })} />
      {closing && <>
        <label>Título del cierre<Input required maxLength={120} value={closing.title} onChange={e => set({ closing: { ...closing, title: e.target.value } })} /></label>
        <label>Descripción del cierre<Textarea required maxLength={600} value={closing.text} onChange={e => set({ closing: { ...closing, text: e.target.value } })} /></label>
        <label>Texto del botón de cierre<Input required maxLength={120} value={closing.action.label}
          onChange={e => set({ closing: { ...closing, action: { ...closing.action, label: e.target.value } } })} /></label>
        <label>Destino del botón de cierre<Input required maxLength={400} value={closing.action.href}
          onChange={e => set({ closing: { ...closing, action: { ...closing.action, href: e.target.value } } })} /></label>
      </>}
    </EditorSection>
  </>;
}
