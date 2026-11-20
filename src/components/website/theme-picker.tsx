"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function ThemePicker() {
  const { theme, setTheme } = useTheme();
  // El HTML inicial no conoce localStorage. Sincronizar también el select nativo
  // después de hidratar; el script de next-themes ya pintó la paleta correcta.
  const hydrated = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  return (
    <label className="theme-picker icon-control" title="Elegir tema">
      <span className="sr-only">Tema de apariencia</span>
      <Moon size={18} className="theme-moon" aria-hidden="true" />
      <Sun size={18} className="theme-sun" aria-hidden="true" />
      <select value={hydrated ? theme ?? "dark" : "dark"} onChange={(event) => setTheme(event.target.value)}>
        <option value="dark">Oscuro</option>
        <option value="light">Claro</option>
        <option value="system">Sistema</option>
      </select>
    </label>
  );
}
