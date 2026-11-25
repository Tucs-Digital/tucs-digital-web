import { z } from "zod";

export const siteTheme = z.enum(["dark", "light"]);
export type SiteTheme = z.output<typeof siteTheme>;
export const fallbackSiteTheme: SiteTheme = "dark";
export const themeStorageKey = "tucs-theme";
export const appearanceChange = z.strictObject({
  theme: siteTheme,
  version: z.string().regex(/^\d{1,12}:\d{1,9}$/).nullable(),
});
