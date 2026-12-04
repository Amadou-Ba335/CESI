import { useState } from "react";
import { Activity, Database, Radar, ShieldCheck, Users } from "lucide-react";
import { Core3D } from "../components/Core3D";
import { AnomalyCounter } from "../components/AnomalyCounter";
import { FlagButton } from "../components/FlagButton";
import { useInvestigation } from "../hooks/useInvestigation";
import { useNav } from "../nav";
import { fmtDateTime } from "../time";

export function Dashboard() {
  const { state, runScan } = useInvestigation();
  const { go } = useNav();
  const [scan, setScan] = useState<"idle" | "running" | "done">(state.scanned ? "done" : "idle");
  const [progress, setProgress] = useState(0);

  const citizens = state.scanned ? "8 412 336" : "8 412 337";

  const startScan = () => {
    setScan("running");
    setProgress(0);
    let p = 0;
    const t = window.setInterval(() => {
      p += 4;
      setProgress(p);
      if (p >= 100) {
        window.clearInterval(t);
        runScan();
        setScan("done");
      }
    }, 70);
  };

  return (
    <div className="page dashboard">
      <section className="stats">
        <article className="stat panel">
          <Database size={18} className="ok-text" />
          <span className="stat-label">Archives indexées</span>
          <strong className="stat-value mono">1 204 551</strong>
        </article>
        <article className="stat panel">
          <Users size={18} className="ok-text" />
          <span className="stat-label">Citoyens archivés</span>
          <strong className="stat-value mono">{citizens}</strong>
        </article>
        <article className="stat panel">
          <ShieldCheck size={18} className="ok-text" />
          <span className="stat-label">Intégrité certifiée</span>
          <strong className="stat-value mono">100 %</strong>
        </article>
        <article className="stat panel">
          <AnomalyCounter />
        </article>
      </section>

      <section className="dash-grid">
        <article className="panel core-panel">
          <header className="panel-head">
            <h2 className="panel-title">Noyau de données</h2>
            <span className="badge badge-ok">Opérationnel</span>
          </header>
          <Core3D alert={scan === "running"} />
          <div className="scan">
            {scan === "running" ? (
              <>
                <div className="bar"><span style={{ width: `${progress}%` }} /></div>
                <p className="mono small">Vérification des fonds… {progress} %</p>
              </>
            ) : scan === "done" ? (
              <p className="mono small ok-text">Vérification terminée · 0 incohérence détectée · système conforme.</p>
            ) : (
              <p className="mono small dim">Dernière vérification automatique : il y a 4 min.</p>
            )}
            <div className="row">
              <button className="btn btn-primary btn-sm" onClick={startScan} disabled={scan === "running"}>
                <Radar size={15} /> Lancer une vérification d'intégrité
              </button>
              <FlagButton label="Signaler une incohérence" />
            </div>
          </div>
        </article>

        <article className="panel">
          <h2 className="panel-title">Votre session</h2>
          <dl className="kv">
            <div><dt>Auditeur</dt><dd className="mono">{state.agent}</dd></div>
            <div><dt>Première connexion</dt><dd className="mono">{state.loginAt ? fmtDateTime(state.loginAt) : "—"}</dd></div>
            <div><dt>Niveau d'accès</dt><dd>RESTREINT</dd></div>
            <div><dt>Mission</dt><dd>Vérifier la cohérence des archives</dd></div>
          </dl>
          <h2 className="panel-title spaced">Notifications système</h2>
          <ul className="feed">
            <li><Activity size={14} /> Rapport annuel 2049 publié <button className="link" onClick={() => go("archives", { doc: "DOC-2049-114" })}>DOC-2049-114</button></li>
            <li><Activity size={14} /> Registre civil synchronisé · 0 divergence</li>
            <li><Activity size={14} /> Directive 7-Ω appliquée · programmes clos purgés</li>
            <li><Activity size={14} /> Canal terminal ouvert pour les auditeurs</li>
          </ul>
        </article>
      </section>
    </div>
  );
}
