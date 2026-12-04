import { useEffect, useRef, useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlowCard } from "@/components/aceternity/GlowCard";

const BOOT = [
  "Initialisation du canal sécurisé…",
  "Vérification de l'identifiant AUD-7731… OK",
  "Chargement des fonds archivés : 1 204 551 documents",
  "Chargement du registre civil : 8 412 337 citoyens",
  "Contrôle d'intégrité : 100 %",
  "Accès temporaire accordé.",
];

export function Login({ onLogin }: { onLogin: (pseudo: string) => Promise<void> }) {
  const [step, setStep] = useState(-1);
  const [pseudo, setPseudo] = useState("");
  const fired = useRef(false);

  useEffect(() => {
    if (step < 0) return;
    if (step >= BOOT.length) {
      const t = window.setTimeout(() => {
        if (fired.current) return;
        fired.current = true;
        void onLogin(pseudo);
      }, 500);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setStep(s => s + 1), 380);
    return () => window.clearTimeout(t);
  }, [step, onLogin, pseudo]);

  const submit = (e: FormEvent) => { e.preventDefault(); if (step < 0) setStep(0); };

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <GlowCard className="p-7">
          <form className="grid gap-5" onSubmit={submit}>
            <div>
              <p className="eyebrow mb-2">CENTRAL · Accès auditeur</p>
              <h1 className="text-3xl font-semibold tracking-tight">Connexion</h1>
            </div>
            <label className="grid gap-2 text-sm text-muted-foreground">Nom de code (affiché au classement)
              <Input value={pseudo} onChange={e => setPseudo(e.target.value.slice(0, 24))} placeholder="ex. Nyx" className="font-mono" aria-label="Nom de code" autoFocus disabled={step >= 0} />
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">Identifiant attribué
              <Input value="AUD-7731" readOnly className="font-mono" />
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">Clé de session
              <Input value="••••••••••••" readOnly className="font-mono" />
            </label>
            <Button type="submit" disabled={step >= 0}><KeyRound /> Ouvrir la session</Button>
            <AnimatePresence>
              {step >= 0 && (
                <motion.ol initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="grid gap-1 overflow-hidden rounded-md border bg-background/80 p-3 font-mono text-xs text-primary" aria-live="polite">
                  {BOOT.slice(0, step + 1).map(l => (
                    <motion.li key={l} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}>› {l}</motion.li>
                  ))}
                </motion.ol>
              )}
            </AnimatePresence>
            <p className="text-xs text-muted-foreground">Toute activité est journalisée à partir de votre première connexion.</p>
          </form>
        </GlowCard>
      </motion.div>
    </div>
  );
}
