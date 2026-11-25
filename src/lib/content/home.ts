import { site } from "@/config/site";
import { serviceDefaults } from "./service-defaults";

// Documento editorial local y serializable. El orden del array es el orden de lectura.
// La capa de presentación no depende del origen de estos datos ni de una librería de motion.
export type Glyph = "web" | "cart" | "layers" | "bolt" | "strategy" | "pen" | "launch" | "shield" | "access" | "route";
export type Feature = { id: string; title: string; text: string; icon: Glyph };
export type Question = { id: string; question: string; answer: string };
export type PublishedWork = { id: string; title: string; category: string; summary: string; cover: string; alt: string };
export type HeroCopy = { label: string; lines: string[]; accent: string; description: string };
type Copy = { label: string; title: string; accent: string; text?: string };

type Payload = {
  hero: HeroCopy;
  studio: Copy;
  services: Copy;
  pricing: Copy;
  projects: Copy;
  technology: Copy & { tools: { name: string; use: string; mark: string }[] };
  process: Copy & { steps: Feature[] };
  benefits: Copy & { cards: Feature[] };
  faq: Copy & { questions: Question[] };
  contact: Copy;
};
export type SectionKind = keyof Payload;
export type HomeSection<K extends SectionKind = SectionKind> = {
  [P in K]: { kind: P; id: string; enabled: boolean; content: Payload[P] }
}[K];
export type SectionCopy = Copy;

// Los IDs del brief y la validación del envío no dependen del catálogo dinámico.
export const services: readonly Feature[] = serviceDefaults;

const sections: HomeSection[] = [
  { kind: "hero", id: "inicio", enabled: true, content: {
    label: site.discipline, lines: ["Desarrollo web", "que impulsa"], accent: "negocios.", description: site.description,
  } },
  { kind: "studio", id: "estudio", enabled: true, content: {
    label: "El estudio", title: "Soluciones digitales", accent: "de punta a punta.",
    text: "Tucs Digital reúne estrategia, diseño y desarrollo. Partimos de lo que necesitás resolver y lo traducimos en una experiencia que se puede usar, mantener y hacer crecer.",
  } },
  { kind: "services", id: "servicios", enabled: true, content: {
    label: "Servicios", title: "¿Qué podemos", accent: "desarrollar?",
  } },
  { kind: "pricing", id: "planes", enabled: true, content: {
    label: "Planes y precios", title: "Elegí un punto", accent: "de partida.",
    text: "Compará las modalidades y revisá qué incluye cada plan antes de preparar tu brief.",
  } },
  { kind: "projects", id: "proyectos", enabled: true, content: {
    label: "Proyectos destacados", title: "Archivo", accent: "de proyectos.",
    text: "Una selección de proyectos publicados por el estudio.",
  } },
  { kind: "technology", id: "tecnologias", enabled: true, content: {
    label: "Tecnologías", title: "Las herramientas", accent: "del sitio.",
    tools: [
      { name: "Next.js", mark: "N", use: "Arquitectura" }, { name: "React", mark: "⚛", use: "Interfaz" },
      { name: "TypeScript", mark: "TS", use: "Tipado" }, { name: "Tailwind CSS", mark: "≈", use: "Estilos" },
      { name: "Playwright", mark: "▷", use: "Pruebas" },
    ],
  } },
  { kind: "process", id: "proceso", enabled: true, content: {
    label: "Proceso de desarrollo", title: "De la idea", accent: "al lanzamiento.",
    steps: [
      { id: "estrategia", title: "Estrategia", text: "Definir el problema, el público y lo que cuenta como éxito.", icon: "strategy" },
      { id: "diseno", title: "Diseño", text: "Dar forma al recorrido, los contenidos y la identidad.", icon: "pen" },
      { id: "desarrollo", title: "Desarrollo", text: "Convertir el diseño en un sitio que se pueda probar.", icon: "web" },
      { id: "lanzamiento", title: "Lanzamiento", text: "Revisar la experiencia completa antes de publicarla.", icon: "launch" },
    ],
  } },
  { kind: "benefits", id: "enfoque", enabled: true, content: {
    label: "Diferenciadores", title: "Lo que guía", accent: "cada decisión.",
    cards: [
      { id: "claridad", title: "Claridad de alcance", text: "Acordar qué resolver y qué dejar para una siguiente etapa.", icon: "route" },
      { id: "acceso", title: "Diseño accesible", text: "Pensar en teclado, contraste y pantallas de distintos tamaños.", icon: "access" },
      { id: "continuidad", title: "Continuidad técnica", text: "Organizar el código para que el producto pueda evolucionar.", icon: "shield" },
    ],
  } },
  { kind: "faq", id: "preguntas", enabled: true, content: {
    label: "Preguntas frecuentes", title: "Antes de", accent: "empezar.",
    questions: [
      { id: "consulta", question: "¿Qué preparo para una primera consulta?", answer: "Contá qué querés resolver, quién va a usar el sitio y qué materiales ya tenés. Si hay una fecha objetivo, agregala al brief." },
      { id: "presupuesto", question: "¿Los planes tienen un precio fijo?", answer: "Depende del plan: la ficha indica si el precio es fijo, parte de un importe inicial o se cotiza según el alcance." },
      { id: "redisenar", question: "¿Cómo planteo un rediseño?", answer: "Incluí la dirección del sitio actual, lo que querés conservar y las dificultades que encontrás. Eso ayuda a distinguir los cambios visuales de los funcionales." },
      { id: "brief", question: "¿Descargar el brief envía una consulta?", answer: "No. El archivo se genera en tu dispositivo para que lo guardes o compartas. No se envían ni se almacenan tus datos en el sitio." },
    ],
  } },
  { kind: "contact", id: "contacto", enabled: true, content: {
    label: "Contacto rápido", title: "Contanos", accent: "tu proyecto.",
    text: "Contanos qué necesitás y qué querés lograr. Podés enviar tu proyecto o descargar un resumen para guardarlo.",
  } },
];

export function getHomeSections(): HomeSection[] {
  return sections.filter((section) => section.enabled);
}
