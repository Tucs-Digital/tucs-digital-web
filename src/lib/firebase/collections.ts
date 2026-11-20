export const collections = {
  projects: "projects",
  services: "services",
  settings: "siteSettings",
  users: "users",
} as const;

export type PublicationStatus = "draft" | "published" | "archived";

// TTime es Timestamp del SDK correspondiente. Los modelos no cruzan SDKs en runtime.
type ContentDocument<TTime> = {
  status: PublicationStatus;
  createdAt: TTime;
  updatedAt: TTime;
};

export type ProjectDocument<TTime> = ContentDocument<TTime> & {
  title: string;
  summary: string;
  featured: boolean;
  sortOrder: number;
};

export type ServiceDocument<TTime> = ContentDocument<TTime> & {
  name: string;
  summary: string;
  sortOrder: number;
} & (
  | { priceMode: "quote"; amountMinor: null; currency: null }
  | { priceMode: "fixed" | "from"; amountMinor: number; currency: string }
);

export type SiteSettingsDocument<TTime> = ContentDocument<TTime> & {
  name: string;
  description: string;
};

export type AdminUserDocument = {
  role: "admin";
  active: boolean;
};
