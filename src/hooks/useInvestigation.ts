import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ACCESS_CODE, evaluateReport, normalize, type Verdict } from "../data/anomalies";
import { EMPTY_STATE, clearState, loadState, saveState, type SavedState } from "../services/storageService";

export function useInvestigationState() {
  const [state, setState] = useState<SavedState>(loadState);

  useEffect(() => saveState(state), [state]);

  const login = useCallback((agent: string) => {
    setState(s => ({ ...s, agent, loginAt: s.loginAt ?? Date.now() }));
  }, []);

  const report = useCallback((suspect: string, type: string, explanation: string): Verdict => {
    const verdict = evaluateReport(suspect, type, explanation, state.found);
    setState(s => ({
      ...s,
      found: verdict.ok ? [...s.found, verdict.anomaly.id].sort((a, b) => a - b) : s.found,
      reports: [...s.reports, { at: Date.now(), suspect, ok: verdict.ok, ref: verdict.ok ? verdict.anomaly.ref : undefined }],
    }));
    return verdict;
  }, [state.found]);

  const unlockArchiveZero = useCallback((code: string) => {
    const ok = normalize(code).replace(/[^a-z0-9]/g, "") === ACCESS_CODE.toLowerCase();
    if (ok) setState(s => (s.found.includes(8) ? s : { ...s, found: [...s.found, 8] }));
    return ok;
  }, []);

  const takeHint = useCallback((id: number) => {
    setState(s => ({ ...s, hints: { ...s.hints, [id]: Math.min(2, (s.hints[id] ?? 0) + 1) } }));
  }, []);

  const runScan = useCallback(() => setState(s => ({ ...s, scanned: true })), []);

  const reset = useCallback(() => {
    clearState();
    setState({ ...EMPTY_STATE });
  }, []);

  return useMemo(
    () => ({ state, login, report, unlockArchiveZero, takeHint, runScan, reset }),
    [state, login, report, unlockArchiveZero, takeHint, runScan, reset],
  );
}

export type Investigation = ReturnType<typeof useInvestigationState>;

export const InvestigationContext = createContext<Investigation | null>(null);

export function useInvestigation(): Investigation {
  const ctx = useContext(InvestigationContext);
  if (!ctx) throw new Error("useInvestigation doit être utilisé dans InvestigationContext");
  return ctx;
}
