import { useCallback, useEffect, useMemo, useState } from "react";
import type { PageId } from "./types";
import { NavContext, type NavOptions } from "./nav";
import { InvestigationContext, useInvestigationState } from "./hooks/useInvestigation";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { Welcome } from "./pages/Welcome";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Archives } from "./pages/Archives";
import { Citizens } from "./pages/Citizens";
import { Timeline } from "./pages/Timeline";
import { Terminal } from "./pages/Terminal";
import { Investigation } from "./pages/Investigation";
import { ArchiveZero } from "./pages/ArchiveZero";

const TITLES: Record<PageId, string> = {
  dashboard: "Tableau de bord",
  archives: "Archives",
  citizens: "Citoyens",
  timeline: "Chronologie",
  terminal: "Terminal",
  investigation: "Enquête",
  archive0: "Archive 0",
};

const PAGES: Record<PageId, () => JSX.Element> = {
  dashboard: Dashboard,
  archives: Archives,
  citizens: Citizens,
  timeline: Timeline,
  terminal: Terminal,
  investigation: Investigation,
  archive0: ArchiveZero,
};

export default function App() {
  const investigation = useInvestigationState();
  const { state, login } = investigation;
  const [started, setStarted] = useState(state.agent !== null);
  const [page, setPage] = useState<PageId>("dashboard");
  const [options, setOptions] = useState<NavOptions>({});
  const [menu, setMenu] = useState(false);

  // Après une réinitialisation, retour à l'écran d'accueil
  useEffect(() => { if (state.agent === null) { setStarted(false); setPage("dashboard"); } }, [state.agent]);

  const go = useCallback((p: PageId, o: NavOptions = {}) => {
    setPage(p);
    setOptions(o);
    window.scrollTo({ top: 0 });
  }, []);
  const nav = useMemo(() => ({ page, options, go }), [page, options, go]);

  const Page = PAGES[page];

  let content: JSX.Element;
  if (!started) content = <Welcome onStart={() => setStarted(true)} />;
  else if (!state.agent) content = <Login onLogin={login} />;
  else content = (
    <div className="shell">
      <Sidebar open={menu} onClose={() => setMenu(false)} />
      {menu && <div className="scrim" onClick={() => setMenu(false)} />}
      <div className="main">
        <Header title={TITLES[page]} onMenu={() => setMenu(true)} />
        <main className="content" key={page + JSON.stringify(options)}>
          <Page />
        </main>
      </div>
    </div>
  );

  return (
    <InvestigationContext.Provider value={investigation}>
      <NavContext.Provider value={nav}>
        {content}
        <div className="crt" aria-hidden="true" />
      </NavContext.Provider>
    </InvestigationContext.Provider>
  );
}
