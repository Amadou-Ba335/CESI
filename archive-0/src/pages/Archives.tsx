import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useGameData } from "@/hooks/useGameData";
import { ArchiveCard } from "@/components/ArchiveCard";
import { StatusBadge } from "@/components/StatusBadge";
import { FlagButton } from "@/components/FlagButton";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNav } from "@/nav";
import { cn } from "@/lib/utils";

type Filter = "all" | "active" | "deleted";

export function Archives() {
  const { options } = useNav();
  const { archives: ARCHIVES } = useGameData();
  const [selected, setSelected] = useState(options.doc ?? ARCHIVES[0].id);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARCHIVES.filter(a =>
      (filter === "all" || (filter === "active" ? a.status === "ACTIF" : a.status === "SUPPRIMÉ")) &&
      (!q || `${a.id} ${a.title} ${a.category}`.toLowerCase().includes(q)));
  }, [filter, query, ARCHIVES]);

  const doc = ARCHIVES.find(a => a.id === selected);
  const deleted = doc?.status === "SUPPRIMÉ";

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(280px,360px)_1fr]">
      <Card className="grid gap-3 p-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher une archive (ID, titre…)" aria-label="Rechercher une archive" className="pl-9" />
        </div>
        <Tabs value={filter} onValueChange={v => setFilter(v as Filter)}>
          <TabsList className="w-full">
            <TabsTrigger value="all" className="flex-1">Toutes</TabsTrigger>
            <TabsTrigger value="active" className="flex-1">Actives</TabsTrigger>
            <TabsTrigger value="deleted" className="flex-1">Supprimées</TabsTrigger>
          </TabsList>
        </Tabs>
        <LayoutGroup>
          <motion.div layout className="grid max-h-[300px] gap-1 overflow-auto lg:max-h-[62vh]">
            <AnimatePresence initial={false}>
              {list.map(a => (
                <motion.div key={a.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <ArchiveCard doc={a} active={a.id === selected} onOpen={() => setSelected(a.id)} />
                </motion.div>
              ))}
            </AnimatePresence>
            {!list.length && <p className="p-3 text-sm text-muted-foreground">Aucune archive ne correspond à cette recherche.</p>}
          </motion.div>
        </LayoutGroup>
      </Card>

      <AnimatePresence mode="wait">
        {doc && (
          <motion.div key={doc.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
            <Card className={cn("grid gap-5 p-6", deleted && "border-destructive/40 bg-[repeating-linear-gradient(135deg,hsl(var(--destructive)/.05)_0_10px,transparent_10px_20px)]")}>
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-sm text-muted-foreground">{doc.id}</p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight">{doc.title}</h2>
                </div>
                <FlagButton suspect={doc.id} />
              </header>
              <dl className="grid grid-cols-1 overflow-hidden rounded-lg border bg-border sm:grid-cols-2 xl:grid-cols-3 [&>div]:bg-background/80 gap-px">
                {[
                  ["Catégorie", doc.category],
                  ["Classification", <StatusBadge key="c" value={doc.classification} />],
                  ["Auteur", doc.author],
                  ["Créé le", <span key="cr" className="font-mono">{doc.createdAt}</span>],
                  ["Dernière modification", <span key="m" className="font-mono">{doc.modifiedAt}</span>],
                  ["Statut", <StatusBadge key="s" value={doc.status} />],
                ].map(([k, v]) => (
                  <div key={k as string} className="p-3">
                    <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{k}</dt>
                    <dd className="mt-1 text-sm">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-base text-white">{doc.summary}</p>
              <div className="grid gap-3 text-foreground/75">
                {doc.body.map((p, i) => <p key={i}>{p}</p>)}
              </div>
              {doc.references.length > 0 && (
                <footer className="flex flex-wrap items-center gap-2 border-t pt-4">
                  <span className="text-xs text-muted-foreground">Références croisées</span>
                  {doc.references.map(r => (
                    <button key={r} onClick={() => setSelected(r)} className="rounded-full border bg-secondary/60 px-3 py-1 font-mono text-xs transition-colors hover:border-primary/60 hover:text-primary">{r}</button>
                  ))}
                </footer>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
