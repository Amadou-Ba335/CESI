import { createContext, useContext, useEffect, useState } from "react";
import { ARCHIVES } from "@/data/archives";
import { CITIZENS } from "@/data/citizens";
import { EVENTS } from "@/data/events";
import { fetchContent } from "@/services/api";
import type { ArchiveDoc, Citizen, HistoryEvent } from "@/types";

export interface GameData {
  archives: ArchiveDoc[];
  citizens: Citizen[];
  events: HistoryEvent[];
  source: "local" | "supabase";
}

const LOCAL: GameData = { archives: ARCHIVES, citizens: CITIZENS, events: EVENTS, source: "local" };

/** Charge le contenu depuis Supabase si possible, sinon garde la copie locale (double-clic, hors ligne). */
export function useGameDataState(): GameData {
  const [data, setData] = useState<GameData>(LOCAL);
  useEffect(() => {
    let alive = true;
    fetchContent()
      .then(remote => { if (alive && remote) setData({ ...remote, source: "supabase" }); })
      .catch(() => { /* hors ligne : contenu local */ });
    return () => { alive = false; };
  }, []);
  return data;
}

export const GameDataContext = createContext<GameData>(LOCAL);
export const useGameData = () => useContext(GameDataContext);
