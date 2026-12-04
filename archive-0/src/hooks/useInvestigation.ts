import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ACCESS_CODE, ANOMALIES, evaluateReport, normalize, type Verdict } from "@/data/anomalies";
import { EMPTY_STATE, clearState, loadState, saveState, type SavedState } from "@/services/storageService";
import { api } from "@/services/api";
import { isOnlineConfigured } from "@/services/supabase";

export type Connection = "online" | "offline" | "local";

const sortIds = (ids: number[]) => [...new Set(ids)].sort((a, b) => a - b);

export function useInvestigationState() {
  const [state, setState] = useState<SavedState>(loadState);
  // "local" = site construit sans variables Supabase ; "offline" = Supabase configuré mais injoignable
  const [connection, setConnection] = useState<Connection>(isOnlineConfigured ? "offline" : "local");
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => saveState(state), [state]);

  const session = state.playerId && state.token ? { id: state.playerId, token: state.token } : null;

  // Au chargement : la progression du serveur fait foi
  useEffect(() => {
    if (!isOnlineConfigured) return;
    if (!session) {
      // Session ouverte avant le branchement de Supabase : on l'inscrit sur le serveur
      const cur = stateRef.current;
      if (!cur.agent) {
        api.leaderboard(1).then(() => setConnection("online")).catch(() => setConnection("offline"));
        return;
      }
      const name = (cur.pseudo ?? "").trim() || "Auditeur";
      api.createPlayer(name.length >= 2 ? name : `${name}_`)
        .then(s => {
          setConnection("online");
          setState(st => ({ ...st, pseudo: s.pseudo, playerId: s.id, token: s.token }));
        })
        .catch(() => setConnection("offline"));
      return;
    }
    api.getProgress(session)
      .then(p => {
        setConnection("online");
        setState(s => ({ ...s, found: sortIds(p.found), scanned: p.scanned || s.scanned, loginAt: Date.parse(p.login_at) || s.loginAt }));
      })
      .catch(err => {
        // Session inconnue du serveur (base réinitialisée) : on oublie la session serveur
        if (String(err.message).includes("Session invalide")) setState(s => ({ ...s, playerId: null, token: null }));
        setConnection("offline");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async (pseudo: string) => {
    const clean = pseudo.trim().slice(0, 24) || "Auditeur";
    if (isOnlineConfigured) {
      try {
        const s = await api.createPlayer(clean.length >= 2 ? clean : `${clean}_`);
        setConnection("online");
        setState(st => ({ ...st, agent: "AUD-7731", pseudo: s.pseudo, playerId: s.id, token: s.token, loginAt: Date.parse(s.login_at) || Date.now() }));
        return;
      } catch {
        setConnection("offline");
      }
    }
    setState(st => ({ ...st, agent: "AUD-7731", pseudo: clean, loginAt: st.loginAt ?? Date.now() }));
  }, []);

  const report = useCallback(async (suspect: string, type: string, explanation: string): Promise<Verdict> => {
    const cur = stateRef.current;
    let verdict: Verdict | null = null;
    if (isOnlineConfigured && cur.playerId && cur.token) {
      try {
        const r = await api.submitReport({ id: cur.playerId, token: cur.token }, suspect, type, explanation);
        setConnection("online");
        const anomaly = ANOMALIES.find(a => a.id === r.anomaly_id);
        verdict = r.ok && anomaly ? { ok: true, anomaly } : r.ok ? null : { ok: false, reason: r.reason, anomaly };
      } catch {
        setConnection("offline");
      }
    }
    // Hors ligne ou sans Supabase : vérification locale
    if (!verdict) verdict = evaluateReport(suspect, type, explanation, cur.found);
    const v = verdict;
    setState(s => ({
      ...s,
      found: v.ok ? sortIds([...s.found, v.anomaly.id]) : s.found,
      reports: [...s.reports, { at: Date.now(), suspect, ok: v.ok, ref: v.ok ? v.anomaly.ref : undefined }],
    }));
    return v;
  }, []);

  const unlockArchiveZero = useCallback(async (code: string) => {
    const cur = stateRef.current;
    let ok: boolean | null = null;
    if (isOnlineConfigured && cur.playerId && cur.token) {
      try {
        ok = (await api.unlock({ id: cur.playerId, token: cur.token }, code)).ok;
        setConnection("online");
      } catch {
        setConnection("offline");
      }
    }
    if (ok === null) ok = normalize(code).replace(/[^a-z0-9]/g, "") === ACCESS_CODE.toLowerCase();
    if (ok) setState(s => (s.found.includes(8) ? s : { ...s, found: sortIds([...s.found, 8]) }));
    return ok;
  }, []);

  const takeHint = useCallback((id: number) => {
    setState(s => ({ ...s, hints: { ...s.hints, [id]: Math.min(2, (s.hints[id] ?? 0) + 1) } }));
  }, []);

  const runScan = useCallback(() => {
    setState(s => ({ ...s, scanned: true }));
    const cur = stateRef.current;
    if (isOnlineConfigured && cur.playerId && cur.token) api.markScanned({ id: cur.playerId, token: cur.token }).catch(() => {});
  }, []);

  const reset = useCallback(() => {
    clearState();
    setState({ ...EMPTY_STATE });
  }, []);

  return useMemo(
    () => ({ state, connection, login, report, unlockArchiveZero, takeHint, runScan, reset }),
    [state, connection, login, report, unlockArchiveZero, takeHint, runScan, reset],
  );
}

export type Investigation = ReturnType<typeof useInvestigationState>;

export const InvestigationContext = createContext<Investigation | null>(null);

export function useInvestigation(): Investigation {
  const ctx = useContext(InvestigationContext);
  if (!ctx) throw new Error("useInvestigation doit être utilisé dans InvestigationContext");
  return ctx;
}
