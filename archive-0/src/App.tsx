import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { PageId } from "./types";
import { NavContext, type NavOptions } from "./nav";
import { InvestigationContext, useInvestigationState } from "./hooks/useInvestigation";
import { GameDataContext, useGameDataState } from "./hooks/useGameData";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { SystemAlertsProvider } from "./components/SystemAlerts";
import { GridBackground } from "./components/aceternity/GridBackground";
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
  const gameData = useGameDataState();
  const { state, login } = investigation;
  const [started, setStarted] = useState(state.agent !== null);
  const [page, setPage] = useState<PageId>("dashboard");
  const [options, setOptions] = useState<NavOptions>({});
  const [menu, setMenu] = useState(false);

  useEffect(() => { if (state.agent === null) { setStarted(false); setPage("dashboard"); } }, [state.agent]);

  const go = useCallback((p: PageId, o: NavOptions = {}) => {
    setPage(p);
    setOptions(o);
    window.scrollTo({ top: 0 });
  }, []);
  const nav = useMemo(() => ({ page, options, go }), [page, options, go]);
  const Page = PAGES[page];
  const screen = !started ? "welcome" : !state.agent ? "login" : "app";

  return (
    <GameDataContext.Provider value={gameData}>
    <InvestigationContext.Provider value={investigation}>
      <NavContext.Provider value={nav}>
        <SystemAlertsProvider>
          <div className="crt relative isolate min-h-screen">
            <GridBackground />
            <AnimatePresence mode="wait">
              <motion.div key={screen} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, filter: "blur(6px)" }} transition={{ duration: 0.35 }}>
                {screen === "welcome" && <Welcome onStart={() => setStarted(true)} />}
                {screen === "login" && <Login onLogin={login} />}
                {screen === "app" && (
                  <div className="md:grid md:grid-cols-[264px_1fr]">
                    <Sidebar open={menu} onClose={() => setMenu(false)} />
                    <AnimatePresence>
                      {menu && (
                        <motion.div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)} />
                      )}
                    </AnimatePresence>
                    <div className="flex min-w-0 flex-col">
                      <Header title={TITLES[page]} onMenu={() => setMenu(true)} />
                      <AnimatePresence mode="wait">
                        <motion.main
                          key={page + JSON.stringify(options)}
                          className="p-4 pb-16 md:p-8"
                          initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <Page />
                        </motion.main>
                      </AnimatePresence>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </SystemAlertsProvider>
      </NavContext.Provider>
    </InvestigationContext.Provider>
    </GameDataContext.Provider>
  );
}
