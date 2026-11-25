import type { ServiceContent } from "../cms/schema";

export type PublishedService = {
  id: string;
  title: string;
  text: string;
  icon: NonNullable<ServiceContent["icon"]>;
  longDescription?: ServiceContent["longDescription"];
  features?: readonly string[];
  audience?: string;
  scope?: ServiceContent["scope"];
  exclusions?: ServiceContent["exclusions"];
  faq?: ServiceContent["faq"];
  briefArea?: NonNullable<ServiceContent["briefArea"]>;
  featured?: boolean;
  media?: ServiceContent["media"];
  page?: ServiceContent["page"];
  price: string;
};

export type ServiceFeed =
  | { state: "ready"; services: readonly PublishedService[] }
  | { state: "unavailable"; services: readonly [] };
