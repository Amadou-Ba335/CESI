import { useEffect, useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";

const BOOT = [
  "Initialisation du canal sécurisé…",
  "Vérification de l'identifiant AUD-7731… OK",
  "Chargement des fonds archivés : 1 204 551 documents",
  "Chargement du registre civil : 8 412 337 citoyens",
  "Contrôle d'intégrité : 100 %",
  "Accès temporaire accordé.",
];

export function Login({ onLogin }: { onLogin: (agent: string) => void }) {
  const [step, setStep] = useState(-1);

  useEffect(() => {
    if (step < 0) return;
    if (step >= BOOT.length) {
      const t = window.setTimeout(() => onLogin("AUD-7731"), 500);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setStep(s => s + 1), 380);
    return () => window.clearTimeout(t);
  }, [step, onLogin]);

  const submit = (e: FormEvent) => { e.preventDefault(); setStep(0); };

  return (
    <div className="screen login">
      <form className="login-box panel" onSubmit={submit}>
        <p className="eyebrow">CENTRAL · Accès auditeur</p>
        <h1>Connexion</h1>
        <label>
          <span>Identifiant attribué</span>
          <input value="AUD-7731" readOnly className="mono" />
        </label>
        <label>
          <span>Clé de session</span>
          <input value="••••••••••••" readOnly className="mono" type="text" />
        </label>
        <button className="btn btn-primary" type="submit" disabled={step >= 0}>
          <KeyRound size={16} /> Ouvrir la session
        </button>
        {step >= 0 && (
          <ol className="boot mono" aria-live="polite">
            {BOOT.slice(0, step + 1).map(l => <li key={l}>› {l}</li>)}
          </ol>
        )}
        <p className="dim small">Toute activité est journalisée à partir de votre première connexion.</p>
      </form>
    </div>
  );
}
