"use client";

import { RotateCw } from "lucide-react";

export default function CatalogError({ retry }: { retry: () => void }) {
  return <section className="cms-catalog-empty cms-catalog-error" aria-labelledby="cms-catalog-error">
    <h1 id="cms-catalog-error">No se pudo cargar esta vista</h1>
    <p>Volvé a intentar. Este error no cambia el contenido guardado.</p>
    <button type="button" className="cms-action-primary" onClick={retry}>
      <RotateCw size={17} aria-hidden="true" />Reintentar
    </button>
  </section>;
}
