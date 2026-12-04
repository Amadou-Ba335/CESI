import { Archive, Clock3, FolderSearch, LayoutDashboard, Lock, LockOpen, SquareTerminal, Users, X } from "lucide-react";
import { motion } from "motion/react";
import type { PageId } from "@/types";
import { useNav } from "@/nav";
import { useInvestigation } from "@/hooks/useInvestigation";
import { AnomalyCounter } from "./AnomalyCounter";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ITEMS: { id: PageId; label: string; icon: typeof Archive }[] = [
  { id: "dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { id: "archives", label: "Archives", icon: Archive },
  { id: "citizens", label: "Citoyens", icon: Users },
  { id: "timeline", label: "Chronologie", icon: Clock3 },
  { id: "terminal", label: "Terminal", icon: SquareTerminal },
  { id: "investigation", label: "Enquête", icon: FolderSearch },
];

function NavButton({ active, onClick, children, className }: { active: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn("relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors", active ? "text-primary" : "text-muted-foreground hover:text-foreground", className)}
    >
      {active && (
        <motion.span layoutId="nav-active" className="absolute inset-0 rounded-lg border border-primary/30 bg-primary/10 shadow-[0_0_24px_-6px_hsl(var(--primary)/.6)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
      )}
      <span className="relative flex items-center gap-3">{children}</span>
    </button>
  );
}

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { page, go } = useNav();
  const { state } = useInvestigation();
  const unlocked = state.found.includes(8);
  const nav = (id: PageId) => { go(id); onClose(); };
  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col gap-6 border-r bg-background/90 px-3 py-5 backdrop-blur-xl transition-transform duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div className="flex items-center gap-3 px-2 text-primary">
        <motion.svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }}>
          <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="20" cy="20" r="10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="20" cy="20" r="3.5" fill="currentColor" />
        </motion.svg>
        <div className="leading-tight">
          <strong className="block font-mono tracking-[0.12em] text-foreground">ARCHIVE 0</strong>
          <span className="text-[11px] text-muted-foreground">Central Intelligence Archive</span>
        </div>
        <Button variant="ghost" size="icon" className="ml-auto md:hidden" onClick={onClose} aria-label="Fermer la navigation"><X /></Button>
      </div>
      <nav className="grid gap-1" aria-label="Espaces">
        {ITEMS.map(({ id, label, icon: Icon }, i) => (
          <motion.div key={id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
            <NavButton active={page === id} onClick={() => nav(id)}><Icon size={18} /> {label}</NavButton>
          </motion.div>
        ))}
        <div className="my-2 border-t border-dashed" />
        <NavButton active={page === "archive0"} onClick={() => nav("archive0")} className="font-mono tracking-wider">
          {unlocked ? <LockOpen size={18} /> : <Lock size={18} />} Archive 0
        </NavButton>
      </nav>
      <div className="mt-auto grid gap-3 rounded-xl border bg-card/60 p-4">
        <AnomalyCounter />
        <p className="text-[11px] text-muted-foreground">Accès temporaire · niveau RESTREINT</p>
      </div>
    </aside>
  );
}
