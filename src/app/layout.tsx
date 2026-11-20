import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import { ThemeProvider } from "@/components/website/theme-provider";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: { default: `${site.name} · ${site.discipline}`, template: `%s · ${site.name}` },
  description: site.description,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
