export type PageId =
  | "dashboard"
  | "archives"
  | "citizens"
  | "timeline"
  | "terminal"
  | "investigation"
  | "archive0";

export type Classification = "PUBLIC" | "RESTREINT" | "CONFIDENTIEL" | "SECRET";

export interface ArchiveDoc {
  id: string;
  title: string;
  category: string;
  classification: Classification;
  author: string;
  createdAt: string;
  modifiedAt: string;
  status: "ACTIF" | "SUPPRIMÉ";
  summary: string;
  body: string[];
  references: string[];
}

export interface Citizen {
  id: string;
  name: string;
  born: string;
  city: string;
  occupation: string;
  status: string;
  clearance: string;
  notes: string[];
  /** Présent dans le registre officiel */
  registered: boolean;
  /** Possède un dossier détaillé consultable */
  hasDossier: boolean;
}

export interface HistoryEvent {
  id: string;
  date: string;
  year: number;
  title: string;
  description: string;
  source: string;
}

/** Élément d'enquête que le visiteur peut désigner dans un signalement */
export interface Suspect {
  id: string;
  label: string;
  group: string;
}

export interface IncoherenceType {
  id: string;
  label: string;
}

export interface Anomaly {
  id: number;
  ref: string;
  /** Titre révélé seulement après confirmation */
  title: string;
  level: 1 | 2 | 3 | 4;
  suspects: string[];
  types: string[];
  keywords: string[];
  hints: [string, string];
  fragment: { char: string; position: number };
}
