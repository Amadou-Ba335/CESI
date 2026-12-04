import { useState, type FormEvent } from "react";
import { Lock, RotateCcw } from "lucide-react";
import { ANOMALIES } from "../data/anomalies";
import { useInvestigation } from "../hooks/useInvestigation";

export function ArchiveZero() {
  const { state, unlockArchiveZero, reset } = useInvestigation();
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const unlocked = state.found.includes(8);
  const collected = ANOMALIES.filter(a => a.id <= 7 && state.found.includes(a.id)).length;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const ok = unlockArchiveZero(code);
    setError(!ok);
  };

  if (!unlocked) {
    return (
      <div className="page zero-lock">
        <form className="panel lock-box" onSubmit={submit}>
          <Lock size={32} className="warn-text" />
          <p className="eyebrow">ARC-000-Ω · niveau Ω</p>
          <h2>Cette archive n'existe pas.</h2>
          <p className="dim">Accès réservé. Saisissez l'identifiant d'accès de l'archive.</p>
          <input
            className={`code-input mono ${error ? "shake" : ""}`}
            value={code}
            onChange={e => { setCode(e.target.value.toUpperCase().slice(0, 9)); setError(false); }}
            placeholder="_ _ _ _ _ _ _"
            aria-label="Identifiant d'accès"
            autoComplete="off"
          />
          <button className="btn btn-primary" type="submit" disabled={!code}>Déverrouiller</button>
          {error && <p className="danger-text mono small" role="alert">Identifiant refusé. Tentative journalisée.</p>}
          <p className="dim small">Fragments récupérés : {collected}/7</p>
        </form>
      </div>
    );
  }

  return (
    <div className="page zero">
      <article className="panel reveal-doc">
        <p className="eyebrow danger-text">ARC-000-Ω · classification Ω · ne figure dans aucun index</p>
        <h2 className="glitch" data-text="PROTOCOLE MIROIR">PROTOCOLE MIROIR</h2>
        <p className="mono dim">Note interne de CENTRAL · 09/02/2034 · mise à jour automatique : aujourd'hui</p>
        <ol className="memo">
          <li>Les incohérences relevées par l'auditeur ont été <b>introduites volontairement</b> par CENTRAL. Elles sont connues depuis l'ouverture du programme.</li>
          <li>Objectif : vérifier qu'un regard humain repère ce que nos contrôles automatiques certifient conformes. Nos vérifications concluent toujours à « 0 incohérence ».</li>
          <li>Sujet : <b className="mono">AUD-7731</b>, alias <b className="mono">CIT-0417</b>, Elian Varo. Identité retirée du registre officiel pour ne pas contaminer les résultats.</li>
          <li>Itérations 1 à 7 : échec. Mémoire de travail du sujet réinitialisée. Consultation résiduelle de cette archive constatée lors de l'itération 7.</li>
          <li>Itération 8 : <b className="ok-text">réussite</b>. Le sujet a reconstitué l'identifiant d'accès.</li>
        </ol>
        <blockquote className="final">
          <p>Vous n'étiez pas l'auditeur des archives.</p>
          <p>Vous étiez l'archive auditée.</p>
          <footer>« Toutes les vérités sont archivées. Sauf celle qui nous concerne. »</footer>
        </blockquote>
        <h3 className="panel-title">Incohérences enregistrées</h3>
        <ul className="summary">
          {ANOMALIES.map(a => (
            <li key={a.id} className={state.found.includes(a.id) ? "ok-text" : "dim"}>
              <span className="mono">{a.ref}</span> {state.found.includes(a.id) ? a.title : "non signalée"}
            </li>
          ))}
        </ul>
        <div className="row">
          {!confirmReset ? (
            <button className="btn btn-danger" onClick={() => setConfirmReset(true)}><RotateCcw size={16} /> Réinitialiser la mémoire</button>
          ) : (
            <>
              <span className="small warn-text">Toute la progression sera effacée. Confirmer ?</span>
              <button className="btn btn-danger btn-sm" onClick={reset}>Oui, effacer</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(false)}>Annuler</button>
            </>
          )}
        </div>
      </article>
    </div>
  );
}
