import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Send, XCircle } from "lucide-react";
import { SUSPECTS, TYPES, type Verdict } from "../data/anomalies";
import { useInvestigation } from "../hooks/useInvestigation";

const GROUPS = [...new Set(SUSPECTS.map(s => s.group))];

const REJECT: Record<string, string> = {
  suspect: "Signalement rejeté. Aucune incohérence vérifiable sur cet élément.",
  type: "Signalement rejeté. L'élément est peut-être suspect, mais pas pour cette raison.",
  explanation: "Signalement incomplet. Précisez ce qui se contredit : dates, identifiants, chiffres, références…",
  already: "Cette incohérence est déjà enregistrée dans votre dossier d'enquête.",
};

export function InvestigationForm({ initialSuspect }: { initialSuspect?: string }) {
  const { report } = useInvestigation();
  const [suspect, setSuspect] = useState(initialSuspect ?? "");
  const [type, setType] = useState("");
  const [explanation, setExplanation] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (initialSuspect) setSuspect(initialSuspect); }, [initialSuspect]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!suspect || !type || busy) return;
    setBusy(true);
    setVerdict(null);
    // Petite latence : CENTRAL "vérifie" le raisonnement
    window.setTimeout(() => {
      const v = report(suspect, type, explanation);
      setVerdict(v);
      setBusy(false);
      if (v.ok) { setExplanation(""); setType(""); setSuspect(""); }
    }, 900);
  };

  return (
    <form className="panel form" onSubmit={submit}>
      <h2 className="panel-title">Nouveau signalement</h2>
      <label>
        <span>1 · Élément concerné</span>
        <select value={suspect} onChange={e => setSuspect(e.target.value)} required>
          <option value="">Sélectionner un élément…</option>
          {GROUPS.map(g => (
            <optgroup key={g} label={g}>
              {SUSPECTS.filter(s => s.group === g).map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      <label>
        <span>2 · Nature de l'incohérence</span>
        <select value={type} onChange={e => setType(e.target.value)} required>
          <option value="">Sélectionner une nature…</option>
          {TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
      </label>
      <label>
        <span>3 · Votre raisonnement</span>
        <textarea
          value={explanation}
          onChange={e => setExplanation(e.target.value)}
          rows={4}
          placeholder="Expliquez ce qui ne peut pas être vrai, en citant les éléments que vous avez comparés."
          required
        />
      </label>
      <button className="btn btn-primary" type="submit" disabled={busy || !suspect || !type}>
        <Send size={16} /> {busy ? "Vérification en cours…" : "Soumettre le signalement"}
      </button>
      {verdict && (
        <div className={`verdict ${verdict.ok ? "verdict-ok" : "verdict-ko"}`} role="status">
          {verdict.ok ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
          <div>
            {verdict.ok ? (
              <>
                <strong>Incohérence confirmée. Référence {verdict.anomaly.ref} enregistrée.</strong>
                <p>{verdict.anomaly.title} · fragment récupéré : <b className="mono">{verdict.anomaly.fragment.char}</b> (position {verdict.anomaly.fragment.position})</p>
              </>
            ) : (
              <strong>{REJECT[verdict.reason]}</strong>
            )}
          </div>
        </div>
      )}
    </form>
  );
}
