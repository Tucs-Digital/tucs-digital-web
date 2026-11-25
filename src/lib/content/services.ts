import type { ServiceContent } from "../cms/schema";

export type PublishedService = {
  id: string;
  title: string;
  text: string;
  icon: NonNullable<ServiceContent["icon"]>;
  longDescription?: string;
  features?: readonly string[];
  audience?: string;
  scope?: string;
  exclusions?: ServiceContent["exclusions"];
  faq?: ServiceContent["faq"];
  briefArea?: NonNullable<ServiceContent["briefArea"]>;
  featured?: boolean;
  media?: ServiceContent["media"];
  price: string;
};

export type ServiceFeed =
  | { state: "ready"; services: readonly PublishedService[] }
  | { state: "unavailable"; services: readonly [] };
