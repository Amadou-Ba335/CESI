import { Lightbulb, Lock } from "lucide-react";
import { ANOMALIES } from "../data/anomalies";
import { AnomalyCounter } from "../components/AnomalyCounter";
import { InvestigationForm } from "../components/InvestigationForm";
import { useInvestigation } from "../hooks/useInvestigation";
import { useNav } from "../nav";
import { fmtTime } from "../time";

const LEVEL = ["", "Facile", "Moyen", "Difficile", "Très difficile"];

export function Investigation() {
  const { state, takeHint } = useInvestigation();
  const { options, go } = useNav();
  const fragments = ANOMALIES.filter(a => a.id <= 7);

  return (
    <div className="page inv">
      <section className="inv-top">
        <div className="panel"><AnomalyCounter large /></div>
        <div className="panel">
          <h2 className="panel-title">Fragments d'identifiant</h2>
          <p className="dim small">Chaque incohérence confirmée libère un fragment et sa position.</p>
          <div className="fragments">
            {fragments.map(a => {
              const on = state.found.includes(a.id);
              return (
                <div key={a.id} className={`frag ${on ? "on" : ""}`}>
                  <span className="mono frag-char">{on ? a.fragment.char : "·"}</span>
                  <span className="mono dim small">{on ? `pos. ${a.fragment.position}` : `ANM-00${a.id}`}</span>
                </div>
              );
            })}
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => go("archive0")}><Lock size={14} /> Accéder à ARCHIVE 0</button>
        </div>
      </section>

      <section className="inv-grid">
        <InvestigationForm initialSuspect={options.suspect} />

        <div className="panel">
          <h2 className="panel-title">Dossier d'enquête</h2>
          <ol className="cases">
            {ANOMALIES.map(a => {
              const solved = state.found.includes(a.id);
              const used = state.hints[a.id] ?? 0;
              return (
                <li key={a.id} className={solved ? "solved" : ""}>
                  <div className="case-head">
                    <span className="mono">{a.ref}</span>
                    <strong>{solved ? a.title : "Incohérence non identifiée"}</strong>
                    <span className={`lvl lvl-${a.level}`}>Niv. {a.level} · {LEVEL[a.level]}</span>
                  </div>
                  {!solved && (
                    <>
                      {a.hints.slice(0, used).map((h, i) => <p key={i} className="hint"><Lightbulb size={14} /> {h}</p>)}
                      {used < 2 && (
                        <button className="link small" onClick={() => takeHint(a.id)}>
                          {used === 0 ? "Demander un indice" : "Indice plus précis"}
                        </button>
                      )}
                    </>
                  )}
                </li>
              );
            })}
          </ol>
          {state.reports.length > 0 && (
            <>
              <h2 className="panel-title spaced">Historique des signalements</h2>
              <ul className="history mono small">
                {[...state.reports].reverse().slice(0, 8).map(r => (
                  <li key={r.at} className={r.ok ? "ok-text" : "dim"}>
                    {fmtTime(r.at)} · {r.suspect} · {r.ok ? `confirmé ${r.ref}` : "rejeté"}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
