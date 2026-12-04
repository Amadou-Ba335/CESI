import { Archive, Clock3, FolderSearch, LayoutDashboard, Lock, LockOpen, SquareTerminal, Users, X } from "lucide-react";
import type { PageId } from "../types";
import { useNav } from "../nav";
import { useInvestigation } from "../hooks/useInvestigation";
import { AnomalyCounter } from "./AnomalyCounter";

const ITEMS: { id: PageId; label: string; icon: typeof Archive }[] = [
  { id: "dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { id: "archives", label: "Archives", icon: Archive },
  { id: "citizens", label: "Citoyens", icon: Users },
  { id: "timeline", label: "Chronologie", icon: Clock3 },
  { id: "terminal", label: "Terminal", icon: SquareTerminal },
  { id: "investigation", label: "Enquête", icon: FolderSearch },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { page, go } = useNav();
  const { state } = useInvestigation();
  const unlocked = state.found.includes(8);
  const nav = (id: PageId) => { go(id); onClose(); };
  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <div className="brand">
        <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
          <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="20" cy="20" r="10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="20" cy="20" r="3.5" fill="currentColor" />
        </svg>
        <div>
          <strong>ARCHIVE 0</strong>
          <span>Central Intelligence Archive</span>
        </div>
        <button className="icon-btn only-mobile" onClick={onClose} aria-label="Fermer la navigation"><X size={18} /></button>
      </div>
      <nav className="side-nav" aria-label="Espaces">
        {ITEMS.map(({ id, label, icon: Icon }) => (
          <button key={id} className={page === id ? "active" : ""} onClick={() => nav(id)} aria-current={page === id ? "page" : undefined}>
            <Icon size={18} /> {label}
          </button>
        ))}
        <button className={`side-zero ${page === "archive0" ? "active" : ""}`} onClick={() => nav("archive0")}>
          {unlocked ? <LockOpen size={18} /> : <Lock size={18} />} Archive 0
        </button>
      </nav>
      <div className="side-foot">
        <AnomalyCounter />
        <p className="dim small">Accès temporaire · niveau RESTREINT</p>
      </div>
    </aside>
  );
}
