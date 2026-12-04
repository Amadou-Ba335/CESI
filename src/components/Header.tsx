import { useEffect, useState } from "react";
import { Menu, ShieldCheck } from "lucide-react";
import { useInvestigation } from "../hooks/useInvestigation";
import { fmtDateTime } from "../time";

export function Header({ title, onMenu }: { title: string; onMenu: () => void }) {
  const { state } = useInvestigation();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <header className="header">
      <button className="icon-btn only-mobile" onClick={onMenu} aria-label="Ouvrir la navigation"><Menu size={20} /></button>
      <div className="header-title">
        <span className="dim mono hide-sm">CENTRAL /</span> <h1>{title}</h1>
      </div>
      <div className="header-session">
        <span className="pulse" aria-hidden="true" />
        <span className="mono">{state.agent ?? "—"}</span>
        <span className="dim mono hide-sm">{fmtDateTime(now)}</span>
        <ShieldCheck size={16} className="ok-text hide-sm" aria-label="Session sécurisée" />
      </div>
    </header>
  );
}
