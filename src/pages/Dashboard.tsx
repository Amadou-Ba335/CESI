import { useState } from "react";
import { Activity, Database, Radar, ShieldCheck, Users } from "lucide-react";
import { motion } from "motion/react";
import { Core3D } from "@/components/Core3D";
import { AnomalyCounter } from "@/components/AnomalyCounter";
import { FlagButton } from "@/components/FlagButton";
import { GlowCard } from "@/components/aceternity/GlowCard";
import { Item, Stagger } from "@/components/motion/Reveal";
import { useAlert } from "@/components/SystemAlerts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useInvestigation } from "@/hooks/useInvestigation";
import { useNav } from "@/nav";
import { fmtDateTime } from "@/time";

function Stat({ icon: Icon, label, value }: { icon: typeof Database; label: string; value: string }) {
  return (
    <GlowCard className="h-full p-5">
      <Icon className="mb-3 h-5 w-5 text-primary" />
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-white sm:text-3xl" data-testid="stat-value">{value}</p>
    </GlowCard>
  );
}

export function Dashboard() {
  const { state, runScan } = useInvestigation();
  const { go } = useNav();
  const alert = useAlert();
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
        alert({ tone: "ok", title: "Vérification terminée", body: "0 incohérence détectée · système conforme." });
      }
    }, 70);
  };

  return (
    <Stagger className="grid gap-5">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Item><Stat icon={Database} label="Archives indexées" value="1 204 551" /></Item>
        <Item><Stat icon={Users} label="Citoyens archivés" value={citizens} /></Item>
        <Item><Stat icon={ShieldCheck} label="Intégrité certifiée" value="100 %" /></Item>
        <Item><GlowCard className="h-full p-5"><AnomalyCounter /></GlowCard></Item>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Item>
          <Card className="overflow-hidden">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>Noyau de données</CardTitle>
              <Badge variant={scan === "running" ? "warn" : "default"}>{scan === "running" ? "Analyse" : "Opérationnel"}</Badge>
            </CardHeader>
            <div className="relative">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,hsl(var(--primary)/.12),transparent_60%)]" />
              <Core3D alert={scan === "running"} />
            </div>
            <CardContent className="grid gap-3 border-t pt-4">
              {scan === "running" ? (
                <div className="grid gap-2">
                  <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                    <motion.div className="h-full bg-warn shadow-[0_0_12px_hsl(var(--warn))]" animate={{ width: `${progress}%` }} transition={{ ease: "linear", duration: 0.07 }} />
                  </div>
                  <p className="font-mono text-xs text-warn">Vérification des fonds… {progress} %</p>
                </div>
              ) : scan === "done" ? (
                <p className="font-mono text-xs text-primary">Vérification terminée · 0 incohérence détectée · système conforme.</p>
              ) : (
                <p className="font-mono text-xs text-muted-foreground">Dernière vérification automatique : il y a 4 min.</p>
              )}
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={startScan} disabled={scan === "running"}><Radar /> Lancer une vérification d'intégrité</Button>
                <FlagButton label="Signaler une incohérence" />
              </div>
            </CardContent>
          </Card>
        </Item>

        <Item>
          <Card className="h-full">
            <CardHeader><CardTitle>Votre session</CardTitle></CardHeader>
            <CardContent className="grid gap-6">
              <dl className="grid gap-3 text-sm">
                {[
                  ["Auditeur", state.agent ?? "—", true],
                  ["Première connexion", state.loginAt ? fmtDateTime(state.loginAt) : "—", true],
                  ["Niveau d'accès", "RESTREINT", false],
                  ["Mission", "Vérifier la cohérence des archives", false],
                ].map(([k, v, mono]) => (
                  <div key={k as string} className="flex justify-between gap-4 border-b border-dashed pb-3">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className={mono ? "text-right font-mono" : "text-right"}>{v}</dd>
                  </div>
                ))}
              </dl>
              <div>
                <p className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">Notifications système</p>
                <ul className="grid gap-3 text-sm">
                  <li className="flex flex-wrap items-center gap-2"><Activity className="h-4 w-4 text-primary" /> Rapport annuel 2049 publié <button className="font-mono text-primary underline underline-offset-4" onClick={() => go("archives", { doc: "DOC-2049-114" })}>DOC-2049-114</button></li>
                  <li className="flex items-center gap-2"><Activity className="h-4 w-4 text-primary" /> Registre civil synchronisé · 0 divergence</li>
                  <li className="flex items-center gap-2"><Activity className="h-4 w-4 text-primary" /> Directive 7-Ω appliquée · programmes clos purgés</li>
                  <li className="flex items-center gap-2"><Activity className="h-4 w-4 text-primary" /> Canal terminal ouvert pour les auditeurs</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </Item>
      </div>
    </Stagger>
  );
}
