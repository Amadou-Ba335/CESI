import { Lightbulb, Lock } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ANOMALIES } from "@/data/anomalies";
import { AnomalyCounter } from "@/components/AnomalyCounter";
import { InvestigationForm } from "@/components/InvestigationForm";
import { Leaderboard } from "@/components/Leaderboard";
import { GlowCard } from "@/components/aceternity/GlowCard";
import { Item, Stagger } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useInvestigation } from "@/hooks/useInvestigation";
import { useNav } from "@/nav";
import { fmtTime } from "@/time";
import { cn } from "@/lib/utils";

const LEVEL = ["", "Facile", "Moyen", "Difficile", "Très difficile"];
const LEVEL_VARIANT = ["outline", "outline", "info", "warn", "destructive"] as const;

export function Investigation() {
  const { state, takeHint } = useInvestigation();
  const { options, go } = useNav();
  const fragments = ANOMALIES.filter(a => a.id <= 7);

  return (
    <Stagger className="grid gap-5">
      <div className="grid gap-5 xl:grid-cols-[1fr_1.6fr]">
        <Item><GlowCard className="flex h-full items-center p-6"><div className="w-full"><AnomalyCounter large /></div></GlowCard></Item>
        <Item>
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Fragments d'identifiant</CardTitle>
              <p className="text-sm text-muted-foreground">Chaque incohérence confirmée libère un fragment et sa position.</p>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {fragments.map(a => {
                  const on = state.found.includes(a.id);
                  return (
                    <div key={a.id} className={cn("grid justify-items-center gap-1 rounded-lg border px-1 py-3 text-center transition-colors", on ? "border-primary/50 bg-primary/10" : "border-dashed")}>
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={on ? "on" : "off"}
                          initial={{ opacity: 0, scale: 0.4, rotateX: 90 }}
                          animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                          className={cn("font-mono text-xl sm:text-2xl", on ? "text-primary glow-text" : "text-muted-foreground")}
                        >
                          {on ? a.fragment.char : "·"}
                        </motion.span>
                      </AnimatePresence>
                      <span className="font-mono text-[10px] text-muted-foreground sm:text-[11px]">{on ? `pos. ${a.fragment.position}` : `ANM-00${a.id}`}</span>
                    </div>
                  );
                })}
              </div>
              <Button variant="outline" size="sm" className="justify-self-start" onClick={() => go("archive0")}><Lock /> Accéder à ARCHIVE 0</Button>
            </CardContent>
          </Card>
        </Item>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Item className="grid gap-5"><InvestigationForm initialSuspect={options.suspect} /><Leaderboard /></Item>
        <Item>
          <Card>
            <CardHeader><CardTitle>Dossier d'enquête</CardTitle></CardHeader>
            <CardContent className="grid gap-2">
              {ANOMALIES.map(a => {
                const solved = state.found.includes(a.id);
                const used = state.hints[a.id] ?? 0;
                return (
                  <motion.div layout key={a.id} className={cn("grid gap-2 rounded-lg border p-3", solved && "border-primary/40 bg-primary/5")} data-testid="case">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
                      <span className="font-mono text-xs text-muted-foreground">{a.ref}</span>
                      <strong className={solved ? "text-primary" : ""}>{solved ? a.title : "Incohérence non identifiée"}</strong>
                      <Badge variant={LEVEL_VARIANT[a.level]} className="ml-auto">Niv. {a.level} · {LEVEL[a.level]}</Badge>
                    </div>
                    {!solved && (
                      <>
                        <AnimatePresence>
                          {a.hints.slice(0, used).map((h, i) => (
                            <motion.p key={i} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="flex items-start gap-2 text-[13px] text-warn">
                              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" /> {h}
                            </motion.p>
                          ))}
                        </AnimatePresence>
                        {used < 2 && (
                          <button className="justify-self-start font-mono text-xs text-primary underline underline-offset-4" onClick={() => takeHint(a.id)}>
                            {used === 0 ? "Demander un indice" : "Indice plus précis"}
                          </button>
                        )}
                      </>
                    )}
                  </motion.div>
                );
              })}
              {state.reports.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">Historique des signalements</p>
                  <ul className="grid gap-1 font-mono text-xs">
                    {[...state.reports].reverse().slice(0, 8).map(r => (
                      <li key={r.at} className={r.ok ? "text-primary" : "text-muted-foreground"}>
                        {fmtTime(r.at)} · {r.suspect} · {r.ok ? `confirmé ${r.ref}` : "rejeté"}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </Item>
      </div>
    </Stagger>
  );
}
