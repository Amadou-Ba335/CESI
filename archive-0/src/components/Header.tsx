import { useEffect, useState } from "react";
import { Menu, ShieldCheck } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { useInvestigation } from "@/hooks/useInvestigation";
import { fmtDateTime } from "@/time";

const CONN = {
  online: { label: "Connecté à CENTRAL", dot: "bg-primary", help: "Progression et signalements enregistrés sur Supabase." },
  offline: { label: "Hors ligne", dot: "bg-warn", help: "Supabase est configuré mais ne répond pas : réseau coupé, ou script supabase/schema.sql non exécuté." },
  local: { label: "Mode local", dot: "bg-info", help: "Site construit sans VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY : progression gardée dans ce navigateur." },
} as const;

export function Header({ title, onMenu }: { title: string; onMenu: () => void }) {
  const { state, connection } = useInvestigation();
  const conn = CONN[connection];
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-background/75 px-4 py-3 backdrop-blur-xl md:px-8">
      <Button variant="outline" size="icon" className="md:hidden" onClick={onMenu} aria-label="Ouvrir la navigation"><Menu /></Button>
      <div className="flex min-w-0 items-baseline gap-2">
        <span className="hidden font-mono text-sm text-muted-foreground sm:inline">CENTRAL /</span>
        <AnimatePresence mode="wait">
          <motion.h1 key={title} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }} className="truncate text-lg font-semibold tracking-tight md:text-xl">
            {title}
          </motion.h1>
        </AnimatePresence>
      </div>
      <div className="ml-auto flex items-center gap-3 whitespace-nowrap text-[13px]">
        <span className="relative flex h-2 w-2">
          <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${conn.dot}`} />
          <span className={`relative inline-flex h-2 w-2 rounded-full ${conn.dot}`} />
        </span>
        <span className="hidden font-mono text-xs text-muted-foreground md:inline" data-testid="connection" title={conn.help}>{conn.label}</span>
        <span className="font-mono">{state.pseudo ? `${state.agent ?? "—"} · ${state.pseudo}` : state.agent ?? "—"}</span>
        <span className="hidden font-mono text-muted-foreground lg:inline">{fmtDateTime(now)}</span>
        <ShieldCheck className="hidden h-4 w-4 text-primary sm:block" aria-label="Session sécurisée" />
      </div>
    </header>
  );
}
