import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import { ThemeProvider } from "@/components/website/theme-provider";
import { site } from "@/config/site";
import { readPublicTheme } from "@/lib/cms/appearance";
import { themeStorageKey } from "@/lib/content/site-appearance";

export const metadata: Metadata = {
  title: { default: `${site.name} · ${site.discipline}`, template: `%s · ${site.name}` },
  description: site.description,
};

// Keep the initial HTML valid without JavaScript, and restore a local choice before the first paint.
const restoreTheme = `(()=>{try{const key=${JSON.stringify(themeStorageKey)},t=localStorage.getItem(key);if(t==="dark"||t==="light")document.documentElement.dataset.theme=t;else if(t==="system")localStorage.removeItem(key);}catch{}})();`;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const defaultTheme = await readPublicTheme();
  return (
    <html lang="es-AR" data-theme={defaultTheme} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: restoreTheme }} /></head>
      <body>
        <ThemeProvider defaultTheme={defaultTheme}>{children}</ThemeProvider>
      </body>
    </html>
  );
}
