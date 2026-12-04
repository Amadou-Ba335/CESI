import { useMemo, useState } from "react";
import { Search, UserRound } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useGameData } from "@/hooks/useGameData";
import { FlagButton } from "@/components/FlagButton";
import { GlowCard } from "@/components/aceternity/GlowCard";
import { Item, Stagger } from "@/components/motion/Reveal";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNav } from "@/nav";
import { cn } from "@/lib/utils";

const initials = (name: string) => name.split(" ").map(p => p[0]).join("").slice(0, 2);

function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  return (
    <span className={cn("grid shrink-0 place-items-center rounded-full border border-primary/40 bg-primary/10 font-mono font-bold text-primary shadow-[0_0_20px_-6px_hsl(var(--primary)/.8)]", large ? "h-14 w-14 text-lg" : "h-11 w-11")}>
      {initials(name)}
    </span>
  );
}

export function Citizens() {
  const { options, go } = useNav();
  const { citizens: CITIZENS } = useGameData();
  const [open, setOpen] = useState<string | null>(options.citizen ?? null);
  const [query, setQuery] = useState("");

  const dossiers = CITIZENS.filter(c => c.hasDossier);
  const registry = useMemo(() => CITIZENS.filter(c => c.registered), [CITIZENS]);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return registry.filter(c => !q || `${c.id} ${c.name} ${c.city}`.toLowerCase().includes(q));
  }, [query, registry]);
  const current = CITIZENS.find(c => c.id === open && c.hasDossier);

  return (
    <Tabs defaultValue="dossiers">
      <TabsList>
        <TabsTrigger value="dossiers">Dossiers détaillés</TabsTrigger>
        <TabsTrigger value="registre">Registre officiel</TabsTrigger>
      </TabsList>

      <TabsContent value="dossiers">
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(260px,340px)_1fr]">
          <Stagger className="grid gap-3">
            {dossiers.map(c => (
              <Item key={c.id}>
                <button className="w-full text-left" onClick={() => setOpen(c.id)}>
                  <GlowCard className={cn("flex items-center gap-4 p-4", open === c.id && "border-primary/50")}>
                    <div className="flex items-center gap-4">
                      <Avatar name={c.name} />
                      <span className="grid">
                        <strong className="text-sm">{c.name}</strong>
                        <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
                        <span className="text-xs text-foreground/70">{c.occupation}</span>
                      </span>
                    </div>
                  </GlowCard>
                </button>
              </Item>
            ))}
          </Stagger>
          <AnimatePresence mode="wait">
            {current ? (
              <motion.div key={current.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <Card className="grid gap-5 p-6">
                  <header className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <Avatar name={current.name} large />
                      <div>
                        <p className="font-mono text-sm text-muted-foreground">{current.id}</p>
                        <h2 className="text-2xl font-semibold tracking-tight">{current.name}</h2>
                      </div>
                    </div>
                    <FlagButton suspect={current.id} />
                  </header>
                  <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2 xl:grid-cols-3 [&>div]:bg-background/80">
                    {[
                      ["Né(e) le", current.born],
                      ["Ville", current.city],
                      ["Profession", current.occupation],
                      ["Statut", current.status],
                      ["Habilitation", current.clearance],
                    ].map(([k, v]) => (
                      <div key={k} className="p-3">
                        <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{k}</dt>
                        <dd className="mt-1 text-sm">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  {current.notes.length > 0 && (
                    <div>
                      <p className="mb-2 text-xs text-muted-foreground">Notes du dossier</p>
                      <ul className="grid list-disc gap-2 pl-5 text-foreground/80">{current.notes.map(n => <li key={n}>{n}</li>)}</ul>
                    </div>
                  )}
                  <footer className="flex flex-wrap items-center gap-2 border-t pt-4">
                    <span className="text-xs text-muted-foreground">Source</span>
                    <button className="rounded-full border bg-secondary/60 px-3 py-1 font-mono text-xs hover:border-primary/60 hover:text-primary" onClick={() => go("archives", { doc: "DOC-2045-310" })}>DOC-2045-310</button>
                  </footer>
                </Card>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Card className="grid min-h-[260px] place-items-center p-6 text-center text-muted-foreground">
                  <div className="grid justify-items-center gap-3"><UserRound className="h-8 w-8" /><p>Sélectionnez un dossier pour le consulter.</p></div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </TabsContent>

      <TabsContent value="registre">
        <Card className="grid gap-3 p-5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher un identifiant CIT, un nom, une ville…" aria-label="Rechercher dans le registre" className="pl-9" />
          </div>
          <p className="text-xs text-muted-foreground">Extrait du registre officiel · le registre fait foi (DOC-2045-310)</p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                  {["Identifiant", "Nom", "Naissance", "Ville", "Statut"].map(h => <th key={h} className="whitespace-nowrap border-b px-3 py-2 font-medium">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {results.map((c, i) => (
                  <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="hover:bg-secondary/50">
                    <td className="whitespace-nowrap border-b px-3 py-2.5 font-mono">{c.id}</td>
                    <td className="whitespace-nowrap border-b px-3 py-2.5">{c.name}</td>
                    <td className="whitespace-nowrap border-b px-3 py-2.5 font-mono">{c.born}</td>
                    <td className="whitespace-nowrap border-b px-3 py-2.5">{c.city}</td>
                    <td className="whitespace-nowrap border-b px-3 py-2.5">{c.status}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          {!results.length && <p className="px-1 py-3 font-mono text-sm text-warn">Aucun citoyen enregistré sous « {query} ».</p>}
        </Card>
      </TabsContent>
    </Tabs>
  );
}
