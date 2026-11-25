export type PublishedProject = {
  slug: string;
  title: string;
  summary: string;
  category?: string;
  cover?: { src: string; alt: string };
  website?: string;
};

export type ProjectFeed =
  | { state: "ready"; projects: readonly PublishedProject[] }
  | { state: "unavailable"; projects: readonly [] };
