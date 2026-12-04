/** Sauvegarde locale de la progression. Tolère un stockage indisponible (navigation privée, file://). */
const KEY = "archive0:v1";

export interface ReportLog {
  at: number;
  suspect: string;
  ok: boolean;
  ref?: string;
}

export interface SavedState {
  agent: string | null;
  pseudo: string | null;
  /** Session serveur (Supabase) : identifiant et jeton secret du joueur */
  playerId: string | null;
  token: string | null;
  loginAt: number | null;
  found: number[];
  hints: Record<number, number>;
  scanned: boolean;
  reports: ReportLog[];
}

export const EMPTY_STATE: SavedState = {
  agent: null,
  pseudo: null,
  playerId: null,
  token: null,
  loginAt: null,
  found: [],
  hints: {},
  scanned: false,
  reports: [],
};

export function loadState(): SavedState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY_STATE };
    return { ...EMPTY_STATE, ...JSON.parse(raw) };
  } catch {
    return { ...EMPTY_STATE };
  }
}

export function saveState(state: SavedState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* stockage indisponible : la partie continue en mémoire */
  }
}

export function clearState() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* rien à faire */
  }
}
