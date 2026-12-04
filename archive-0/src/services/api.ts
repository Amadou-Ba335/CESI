import { supabase } from "./supabase";
import type { ArchiveDoc, Citizen, HistoryEvent } from "@/types";

/** Appels au serveur CENTRAL (Supabase). Toutes les vérifications de réponses se font côté serveur. */

export interface Session { id: string; token: string; pseudo: string; login_at: string }
export interface Progress { pseudo: string; login_at: string; scanned: boolean; finished_at: string | null; found: number[] }
export type ReportResult =
  | { ok: true; anomaly_id: number; ref: string; title: string; char: string; position: number }
  | { ok: false; reason: "suspect" | "type" | "explanation" | "already"; anomaly_id: number | null };
export interface LeaderRow { rank: number; pseudo: string; found: number; finished: boolean; duration_seconds: number }

const TIMEOUT = 8000;

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  if (!supabase) throw new Error("Supabase non configuré");
  const call = supabase.rpc(fn, args);
  const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error("Délai dépassé")), TIMEOUT));
  const { data, error } = await Promise.race([call, timeout]);
  if (error) throw new Error(error.message);
  return data as T;
}

export const api = {
  createPlayer: (pseudo: string) => rpc<Session>("create_player", { p_pseudo: pseudo }),
  getProgress: (s: { id: string; token: string }) => rpc<Progress>("get_progress", { p_player: s.id, p_token: s.token }),
  submitReport: (s: { id: string; token: string }, suspect: string, type: string, explanation: string) =>
    rpc<ReportResult>("submit_report", { p_player: s.id, p_token: s.token, p_suspect: suspect, p_type: type, p_explanation: explanation }),
  unlock: (s: { id: string; token: string }, code: string) => rpc<{ ok: boolean }>("unlock_archive_zero", { p_player: s.id, p_token: s.token, p_code: code }),
  markScanned: (s: { id: string; token: string }) => rpc<void>("mark_scanned", { p_player: s.id, p_token: s.token }),
  leaderboard: (limit = 10) => rpc<LeaderRow[]>("get_leaderboard", { p_limit: limit }),
};

/** Contenu du jeu stocké dans Supabase (tables publiques en lecture seule). */
export async function fetchContent(): Promise<{ archives: ArchiveDoc[]; citizens: Citizen[]; events: HistoryEvent[] } | null> {
  if (!supabase) return null;
  const [a, c, e] = await Promise.all([
    supabase.from("archives").select("*").order("sort"),
    supabase.from("citizens").select("*").order("sort"),
    supabase.from("events").select("*").order("sort"),
  ]);
  if (a.error || c.error || e.error || !a.data?.length || !c.data?.length || !e.data?.length) return null;
  return {
    archives: a.data.map(r => ({
      id: r.id, title: r.title, category: r.category, classification: r.classification, author: r.author,
      createdAt: r.created_label, modifiedAt: r.modified_label, status: r.status, summary: r.summary, body: r.body, references: r.refs,
    })),
    citizens: c.data.map(r => ({
      id: r.id, name: r.name, born: r.born, city: r.city, occupation: r.occupation, status: r.status,
      clearance: r.clearance, notes: r.notes, registered: r.registered, hasDossier: r.has_dossier,
    })),
    events: e.data.map(r => ({ id: r.id, date: r.date_label, year: r.year, title: r.title, description: r.description, source: r.source })),
  };
}
