import { TOTAL } from "../data/anomalies";
import { useInvestigation } from "../hooks/useInvestigation";

export function AnomalyCounter({ large = false }: { large?: boolean }) {
  const { state } = useInvestigation();
  const n = state.found.length;
  return (
    <div className={`counter ${large ? "counter-lg" : ""}`} aria-label={`${n} anomalies confirmées sur ${TOTAL}`}>
      <div className="counter-head">
        <span>Anomalies confirmées</span>
        <strong>{n}/{TOTAL}</strong>
      </div>
      <div className="counter-cells" aria-hidden="true">
        {Array.from({ length: TOTAL }, (_, i) => (
          <i key={i} className={state.found.includes(i + 1) ? "on" : ""} />
        ))}
      </div>
    </div>
  );
}
