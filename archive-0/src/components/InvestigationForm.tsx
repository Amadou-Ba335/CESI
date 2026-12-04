import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Loader2, Send, XCircle } from "lucide-react";
import { SUSPECTS, TYPES, type Verdict } from "@/data/anomalies";
import { useInvestigation } from "@/hooks/useInvestigation";
import { useAlert } from "./SystemAlerts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const GROUPS = [...new Set(SUSPECTS.map(s => s.group))];

const REJECT: Record<string, string> = {
  suspect: "Signalement rejeté. Aucune incohérence vérifiable sur cet élément.",
  type: "Signalement rejeté. L'élément est peut-être suspect, mais pas pour cette raison.",
  explanation: "Signalement incomplet. Précisez ce qui se contredit : dates, identifiants, chiffres, références…",
  already: "Cette incohérence est déjà enregistrée dans votre dossier d'enquête.",
};

export function InvestigationForm({ initialSuspect }: { initialSuspect?: string }) {
  const { report } = useInvestigation();
  const alert = useAlert();
  const [suspect, setSuspect] = useState(initialSuspect ?? "");
  const [type, setType] = useState("");
  const [explanation, setExplanation] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!suspect || !type || busy) return;
    setBusy(true);
    setVerdict(null);
    const [v] = await Promise.all([report(suspect, type, explanation), new Promise(r => window.setTimeout(r, 900))]);
    {
      setVerdict(v);
      setBusy(false);
      if (v.ok) {
        alert({ tone: "ok", title: `Incohérence confirmée · ${v.anomaly.ref}`, body: `Fragment récupéré : ${v.anomaly.fragment.char} (position ${v.anomaly.fragment.position})` });
        setExplanation(""); setType(""); setSuspect("");
      }
    }
  };

  return (
    <Card>
      <CardHeader><CardTitle>Nouveau signalement</CardTitle></CardHeader>
      <CardContent>
        <form className="grid gap-5" onSubmit={submit}>
          <div className="grid gap-2">
            <label className="text-sm text-muted-foreground" id="lbl-suspect">1 · Élément concerné</label>
            <Select value={suspect} onValueChange={setSuspect}>
              <SelectTrigger aria-labelledby="lbl-suspect" data-testid="suspect"><SelectValue placeholder="Sélectionner un élément…" /></SelectTrigger>
              <SelectContent>
                {GROUPS.map(g => (
                  <SelectGroup key={g}>
                    <SelectLabel>{g}</SelectLabel>
                    {SUSPECTS.filter(s => s.group === g).map(s => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <label className="text-sm text-muted-foreground" id="lbl-type">2 · Nature de l'incohérence</label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger aria-labelledby="lbl-type" data-testid="type"><SelectValue placeholder="Sélectionner une nature…" /></SelectTrigger>
              <SelectContent>
                {TYPES.map(t => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <label className="text-sm text-muted-foreground" htmlFor="explanation">3 · Votre raisonnement</label>
            <Textarea
              id="explanation"
              value={explanation}
              onChange={e => setExplanation(e.target.value)}
              rows={4}
              placeholder="Expliquez ce qui ne peut pas être vrai, en citant les éléments que vous avez comparés."
              required
            />
          </div>
          <Button type="submit" disabled={busy || !suspect || !type} className="justify-self-start">
            {busy ? <Loader2 className="animate-spin" /> : <Send />} {busy ? "Vérification en cours…" : "Soumettre le signalement"}
          </Button>
          <AnimatePresence mode="wait">
            {verdict && (
              <motion.div
                key={verdict.ok ? "ok" : verdict.reason}
                role="status"
                data-testid="verdict"
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className={cn(
                  "flex gap-3 rounded-lg border p-4",
                  verdict.ok ? "border-primary/50 bg-primary/10 text-primary shadow-[0_0_40px_-10px_hsl(var(--primary)/.8)]" : "border-destructive/40 bg-destructive/10 text-destructive",
                )}
              >
                {verdict.ok ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <XCircle className="h-5 w-5 shrink-0" />}
                <div className="text-sm">
                  {verdict.ok ? (
                    <>
                      <strong>Incohérence confirmée. Référence {verdict.anomaly.ref} enregistrée.</strong>
                      <p className="mt-1 text-foreground/85">{verdict.anomaly.title} · fragment récupéré : <b className="font-mono text-primary">{verdict.anomaly.fragment.char}</b> (position {verdict.anomaly.fragment.position})</p>
                    </>
                  ) : (
                    <strong>{REJECT[verdict.reason]}</strong>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </CardContent>
    </Card>
  );
}
