import { useState, type FormEvent } from "react";
import { Lock, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { ANOMALIES } from "@/data/anomalies";
import { useInvestigation } from "@/hooks/useInvestigation";
import { Spotlight } from "@/components/aceternity/Spotlight";
import { TextGenerate } from "@/components/aceternity/TextGenerate";
import { useAlert } from "@/components/SystemAlerts";
import { Leaderboard } from "@/components/Leaderboard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function ArchiveZero() {
  const { state, unlockArchiveZero, reset } = useInvestigation();
  const alert = useAlert();
  const [code, setCode] = useState("");
  const [error, setError] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const unlocked = state.found.includes(8);
  const collected = ANOMALIES.filter(a => a.id <= 7 && state.found.includes(a.id)).length;

  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const ok = await unlockArchiveZero(code);
    setBusy(false);
    if (ok) alert({ tone: "warn", title: "ARC-000-Ω déverrouillée", body: "Accès niveau Ω accordé à AUD-7731." });
    else setError(n => n + 1);
  };

  if (!unlocked) {
    return (
      <div className="grid min-h-[65vh] place-items-center">
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md">
          <Card className="relative overflow-hidden border-warn/40 p-8 shadow-[0_0_80px_-30px_hsl(var(--warn)/.7)]">
            <form className="grid justify-items-center gap-4 text-center" onSubmit={submit}>
              <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 2.4, repeat: Infinity }}>
                <Lock className="h-9 w-9 text-warn" />
              </motion.div>
              <p className="eyebrow text-warn">ARC-000-Ω · niveau Ω</p>
              <h2 className="text-2xl font-semibold">Cette archive n'existe pas.</h2>
              <p className="text-sm text-muted-foreground">Accès réservé. Saisissez l'identifiant d'accès de l'archive.</p>
              <Input
                key={error}
                className={cn("h-14 text-center font-mono text-2xl tracking-[0.4em] text-primary", error > 0 && "shake border-destructive")}
                value={code}
                onChange={e => setCode(e.target.value.toUpperCase().slice(0, 9))}
                placeholder="_ _ _ _ _ _ _"
                aria-label="Identifiant d'accès"
                autoComplete="off"
              />
              <Button type="submit" disabled={!code || busy} className="w-full">{busy ? "Vérification…" : "Déverrouiller"}</Button>
              {error > 0 && <p className="font-mono text-xs text-destructive" role="alert">Identifiant refusé. Tentative journalisée.</p>}
              <p className="text-xs text-muted-foreground">Fragments récupérés : {collected}/7</p>
            </form>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative">
      <Spotlight className="-left-20 -top-40" fill="hsl(354 100% 68%)" />
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative z-10 max-w-4xl">
        <Card className="grid gap-6 border-destructive/40 p-6 sm:p-8">
          <p className="eyebrow text-destructive">ARC-000-Ω · classification Ω · ne figure dans aucun index</p>
          <h2 className="glitch font-mono text-3xl font-bold text-white sm:text-5xl" data-text="PROTOCOLE MIROIR">PROTOCOLE MIROIR</h2>
          <p className="font-mono text-sm text-muted-foreground">Note interne de CENTRAL · 09/02/2034 · mise à jour automatique : aujourd'hui</p>
          <ol className="grid list-decimal gap-3 pl-5 text-foreground/80 [&_b]:text-white">
            {[
              <>Les incohérences relevées par l'auditeur ont été <b>introduites volontairement</b> par CENTRAL. Elles sont connues depuis l'ouverture du programme.</>,
              <>Objectif : vérifier qu'un regard humain repère ce que nos contrôles automatiques certifient conformes. Nos vérifications concluent toujours à « 0 incohérence ».</>,
              <>Sujet : <b className="font-mono">AUD-7731</b>, alias <b className="font-mono">CIT-0417</b>, Elian Varo. Identité retirée du registre officiel pour ne pas contaminer les résultats.</>,
              <>Itérations 1 à 7 : échec. Mémoire de travail du sujet réinitialisée. Consultation résiduelle de cette archive constatée lors de l'itération 7.</>,
              <>Itération 8 : <b className="text-primary">réussite</b>. Le sujet a reconstitué l'identifiant d'accès.</>,
            ].map((li, i) => (
              <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.25 }}>{li}</motion.li>
            ))}
          </ol>
          <motion.blockquote initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }} className="border-l-2 border-destructive bg-destructive/5 px-6 py-5 text-xl text-white shadow-[0_0_60px_-20px_hsl(var(--destructive)/.6)] sm:text-2xl">
            <TextGenerate text="Vous n'étiez pas l'auditeur des archives." delay={2} />
            <TextGenerate text="Vous étiez l'archive auditée." delay={2.6} className="mt-1" />
            <footer className="mt-4 text-sm italic text-primary">« Toutes les vérités sont archivées. Sauf celle qui nous concerne. »</footer>
          </motion.blockquote>
          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">Incohérences enregistrées</p>
            <ul className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
              {ANOMALIES.map(a => (
                <li key={a.id} className={state.found.includes(a.id) ? "text-primary" : "text-muted-foreground"}>
                  <span className="mr-2 font-mono">{a.ref}</span>{state.found.includes(a.id) ? a.title : "non signalée"}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {!confirmReset ? (
              <Button variant="destructive" onClick={() => setConfirmReset(true)}><RotateCcw /> Réinitialiser la mémoire</Button>
            ) : (
              <>
                <span className="text-sm text-warn">Toute la progression sera effacée. Confirmer ?</span>
                <Button variant="destructive" size="sm" onClick={reset}>Oui, effacer</Button>
                <Button variant="outline" size="sm" onClick={() => setConfirmReset(false)}>Annuler</Button>
              </>
            )}
          </div>
        </Card>
        <div className="mt-5"><Leaderboard /></div>
      </motion.div>
    </div>
  );
}
