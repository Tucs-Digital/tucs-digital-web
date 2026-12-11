"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { CheckboxField, SelectField, Textarea } from "@/components/ui/form-controls";
import { orderedServiceSections, serviceSectionNames, type ServicePageCopy, type ServiceSection } from "@/lib/content/service-page";
import { EditorSection } from "./editor-frame";
import { RichTextField } from "./rich-text-field";
import { ServiceBrochureFields } from "./service-brochure-fields";

const options = [{ value: "service", label: "Icono del servicio" }, { value: "compass", label: "Brújula" }, { value: "none", label: "Sin icono" }];
const headingFields = {
  detail: "Título del detalle", audience: "Título de audiencia", scope: "Título de alcance", benefits: "Título de beneficios",
  exclusions: "Título de exclusiones", gallery: "Título de galería", faq: "Título de preguntas frecuentes",
  related: "Título de servicios relacionados", relatedLink: "Texto del enlace al catálogo",
} as const;

export function SeoFields({ value, onChange }: { value: ServicePageCopy["seo"]; onChange: (value: ServicePageCopy["seo"]) => void }) {
  return <>
    <label>Título SEO<Input maxLength={70} value={value.title} onChange={e => onChange({ ...value, title: e.target.value })} /></label>
    <label>Descripción SEO<Textarea rows={2} maxLength={160} value={value.description}
      onChange={e => onChange({ ...value, description: e.target.value })} /></label>
    <CheckboxField label="Pedir que buscadores no indexen esta página" checked={value.noIndex}
      onCheckedChange={checked => onChange({ ...value, noIndex: checked === true })} />
  </>;
}

export function ServicePageFields({ value, onChange, related, publishedPlans, disabled }: {
  value: ServicePageCopy; onChange: (value: ServicePageCopy) => void;
  related: readonly { slug: string; title: string }[]; disabled: boolean;
  publishedPlans: readonly { id: string; title: string }[];
}) {
  const hero = value.hero;
  const plans = value.plans;
  const quoteOptions = plans.options ?? [];
  const sections = orderedServiceSections(value.order);
  const setHero = (fields: Partial<typeof hero>) => onChange({ ...value, hero: { ...hero, ...fields } });
  const setPlans = (fields: Partial<typeof plans>) => onChange({ ...value, plans: { ...plans, ...fields } });
  function move(index: number, direction: number) {
    const order = [...sections], next = index + direction;
    if (next < 0 || next >= order.length) return;
    [order[index], order[next]] = [order[next], order[index]];
    onChange({ ...value, order });
  }
  function visible(key: ServiceSection, checked: boolean) {
    onChange({ ...value, hidden: checked ? value.hidden.filter(item => item !== key) : [...value.hidden.filter(item => item !== key), key] });
  }
  return <>
    <EditorSection title="Encabezado y botones de la ficha" hint="El título público puede ser diferente del nombre que aparece en el catálogo.">
      <label>Título principal<Input maxLength={160} value={hero.title} placeholder="Usar nombre del servicio"
        onChange={e => setHero({ title: e.target.value })} /></label>
      <CheckboxField label="Usar el nombre del servicio como antetítulo" checked={hero.useNameAsEyebrow}
        onCheckedChange={checked => setHero({ useNameAsEyebrow: checked === true })} />
      {!hero.useNameAsEyebrow && <label>Antetítulo<Input maxLength={120} value={hero.eyebrow} onChange={e => setHero({ eyebrow: e.target.value })} /></label>}
      <RichTextField label="Introducción del encabezado" hint="Opcional · si está vacía, se usa la descripción o el resumen."
        value={hero.intro} max={2400} disabled={disabled} onChange={intro => setHero({ intro: intro || undefined })} />
      <CheckboxField label="Mostrar la descripción ampliada en el encabezado" checked={hero.useDescription}
        onCheckedChange={checked => setHero({ useDescription: checked === true })} />
      <div className="cms-fields">
        <SelectField label="Icono sin portada" value={hero.iconStyle} options={options} onValueChange={iconStyle => setHero({ iconStyle: iconStyle as typeof hero.iconStyle })} />
        <label>Texto para volver<Input value={hero.backLabel} maxLength={120} onChange={e => setHero({ backLabel: e.target.value })} /></label>
        <label>Destino para volver<Input value={hero.backHref} maxLength={400} onChange={e => setHero({ backHref: e.target.value })} /></label>
      </div>
      <CheckboxField label="Resaltar el encabezado con el fondo violeta" checked={hero.accent}
        onCheckedChange={checked => setHero({ accent: checked === true })} />
      {(["contact", "plansAction"] as const).map(key => {
        const name = key === "contact" ? "contacto" : "planes";
        return <div className="cms-fields" key={key}>
          <label>{`Texto del botón de ${name}`}<Input maxLength={120} value={hero[key].label} onChange={e => setHero({ [key]: { ...hero[key], label: e.target.value } })} /></label>
          <label>{`Destino del botón de ${name}`}<Input maxLength={400} value={hero[key].href} onChange={e => setHero({ [key]: { ...hero[key], href: e.target.value } })} /></label>
        </div>;
      })}
      <small>Dejá vacío el texto de un botón para ocultarlo. Los destinos pueden ser rutas internas, anclas o enlaces HTTPS.</small>
    </EditorSection>
    <EditorSection title="Secciones de la ficha" hint="Reordená los bloques o elegí cuáles se ven. Las secciones sin contenido no aparecen.">
      <ol className="cms-section-order">
        {sections.map((key, i) => <li key={key}>
          <CheckboxField label={serviceSectionNames[key]} checked={!value.hidden.includes(key)}
            onCheckedChange={checked => visible(key, checked === true)} />
          <button type="button" className="cms-icon-button" disabled={!i} aria-label={`Subir ${serviceSectionNames[key]}`}
            onClick={() => move(i, -1)}><ArrowUp size={16} aria-hidden="true" /></button>
          <button type="button" className="cms-icon-button" disabled={i === sections.length - 1} aria-label={`Bajar ${serviceSectionNames[key]}`}
            onClick={() => move(i, 1)}><ArrowDown size={16} aria-hidden="true" /></button>
        </li>)}
      </ol>
      <div className="cms-fields">
        {(Object.keys(headingFields) as (keyof typeof headingFields)[]).map(key =>
          <label key={key}>{headingFields[key]}<Input maxLength={120} value={value.headings[key]}
            onChange={e => onChange({ ...value, headings: { ...value.headings, [key]: e.target.value } })} /></label>)}
        <label>Destino del enlace al catálogo<Input maxLength={400} value={value.headings.relatedHref}
          onChange={e => onChange({ ...value, headings: { ...value.headings, relatedHref: e.target.value } })} /></label>
      </div>
      <CheckboxField label="Elegir servicios relacionados automáticamente" checked={value.related.automatic}
        onCheckedChange={checked => onChange({ ...value, related: { ...value.related, automatic: checked === true } })} />
      {!value.related.automatic && [0, 1, 2].map(i => <SelectField key={i} label={`Servicio relacionado ${i + 1}`}
        value={value.related.ids[i] ?? ""} options={[
          { value: "", label: "Sin servicio" },
          ...(value.related.ids[i] && !related.some(item => item.slug === value.related.ids[i]) ?
            [{ value: value.related.ids[i], label: `${value.related.ids[i]} · No publicado` }] : []),
          ...related.filter(item => !value.related.ids.includes(item.slug) || item.slug === value.related.ids[i]).map(item => ({ value: item.slug, label: item.title })),
        ]} onValueChange={slug => {
          const ids = [...value.related.ids];
          ids[i] = slug;
          onChange({ ...value, related: { automatic: false, ids: ids.filter(Boolean) } });
        }} />)}
    </EditorSection>
    <EditorSection title="Textos de planes y oferta" hint="Los importes, inclusiones y exclusiones se siguen editando en Planes.">
      <div className="cms-fields">
        <label>Título de planes<Input required maxLength={120} value={plans.title} onChange={e => setPlans({ title: e.target.value })} /></label>
        <label>Etiqueta de planes<Input maxLength={120} value={plans.eyebrow} onChange={e => setPlans({ eyebrow: e.target.value })} /></label>
        <label>Título de inclusiones<Input maxLength={120} value={plans.included} onChange={e => setPlans({ included: e.target.value })} /></label>
        <label>Título de exclusiones del plan<Input maxLength={120} value={plans.excluded} onChange={e => setPlans({ excluded: e.target.value })} /></label>
      </div>
      <label>Texto del botón de cada plan<Input maxLength={120} value={plans.contact} onChange={e => setPlans({ contact: e.target.value })} /></label>
      <label>Destino del botón de cada plan<Input maxLength={400} value={plans.contactHref} onChange={e => setPlans({ contactHref: e.target.value })} />
        <small>Si queda vacío, abre el brief con ese plan preseleccionado.</small></label>
      <label>Introducción general de planes<Textarea rows={3} maxLength={1200} value={plans.intro} onChange={e => setPlans({ intro: e.target.value })} /></label>
      <p>Modalidades orientativas. Se muestran junto al precio directo si todavía no hay planes publicados.</p>
      {quoteOptions.map((option, i) => {
        const change = (patch: Partial<typeof option>) => setPlans({
          options: quoteOptions.map((item, j) => i === j ? { ...item, ...patch } : item),
        });
        return <div key={i} className="cms-faq-editor">
          <label>Título de modalidad {i + 1}<Input required maxLength={120} value={option.title}
            onChange={e => change({ title: e.target.value })} /></label>
          <label>Descripción de modalidad {i + 1}<Textarea required maxLength={600} value={option.text}
            onChange={e => change({ text: e.target.value })} /></label>
          <button type="button" className="cms-row-link" onClick={() => setPlans({
            options: quoteOptions.filter((_, j) => j !== i),
          })}>Quitar modalidad {i + 1}</button>
        </div>;
      })}
      <button type="button" className="cms-action-secondary" disabled={quoteOptions.length >= 4}
        onClick={() => setPlans({ options: [...quoteOptions, { title: "", text: "" }] })}>Agregar modalidad</button>
      <CheckboxField label="Usar una introducción distinta para la oferta completa" checked={!!plans.completeOffer}
        onCheckedChange={checked => setPlans({ completeOffer: checked ? { intro: "", planSlugs: [], sharedTerm: "" } : undefined })} />
      {plans.completeOffer && <div className="cms-field">
        <label>Introducción de la oferta completa<Textarea required rows={3} maxLength={1200} value={plans.completeOffer.intro}
          onChange={e => setPlans({ completeOffer: { ...plans.completeOffer!, intro: e.target.value } })} /></label>
        <label>Slugs de los planes requeridos<Input required maxLength={1240} defaultValue={plans.completeOffer.planSlugs.join(", ")}
          onChange={e => setPlans({ completeOffer: { ...plans.completeOffer!, planSlugs: e.target.value.split(",").map(part => part.trim()).filter(Boolean) } })} />
          <small>Separá los slugs con comas. Deben ser exactamente los planes publicados para este servicio.</small></label>
        <label>Condición común de la oferta<Input required maxLength={180} value={plans.completeOffer.sharedTerm}
          onChange={e => setPlans({ completeOffer: { ...plans.completeOffer!, sharedTerm: e.target.value } })} />
          <small>El texto tiene que coincidir con una inclusión de cada plan.</small></label>
      </div>}
    </EditorSection>
    <ServiceBrochureFields value={value.brochure ?? {}} onChange={brochure => onChange({ ...value, brochure })}
      publishedPlans={publishedPlans} disabled={disabled} />
    <EditorSection title="SEO de la ficha" hint="Si no completás el título o la descripción SEO, se usan el nombre y el resumen del servicio.">
      <SeoFields value={value.seo} onChange={seo => onChange({ ...value, seo })} />
    </EditorSection>
  </>;
}
