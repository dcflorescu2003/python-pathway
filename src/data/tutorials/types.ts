export interface GuideSection {
  /** Ancora secțiunii; adresele vechi /tutoriale/:rol/:id duc aici. */
  id: string;
  title: string;
  body: string[];
  /** Pași în ordine, afișați ca listă numerotată. */
  steps?: string[];
  table?: { head: string[]; rows: string[][] };
  image?: { src: string; alt: string };
  after?: string[];
  tip?: string;
}

export interface Guide {
  audience: "Elevi" | "Profesori";
  path: "/tutoriale/elevi" | "/tutoriale/profesori";
  title: string;
  metaTitle: string;
  description: string;
  intro: string[];
  sections: GuideSection[];
  faq: { q: string; a: string }[];
  links: { to: string; label: string }[];
}
