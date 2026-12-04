import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "ok" | "warn" | "info";
interface Alert { id: number; tone: Tone; title: string; body?: string }

const AlertContext = createContext<(a: Omit<Alert, "id">) => void>(() => {});
export const useAlert = () => useContext(AlertContext);

const TONE: Record<Tone, { icon: typeof Info; cls: string }> = {
  ok: { icon: CheckCircle2, cls: "border-primary/50 text-primary shadow-[0_0_40px_-8px_hsl(var(--primary)/.7)]" },
  warn: { icon: AlertTriangle, cls: "border-warn/50 text-warn shadow-[0_0_40px_-8px_hsl(var(--warn)/.7)]" },
  info: { icon: Info, cls: "border-info/50 text-info shadow-[0_0_40px_-8px_hsl(var(--info)/.6)]" },
};

let uid = 0;

/** Alertes système lumineuses, empilées en bas à droite. */
export function SystemAlertsProvider({ children }: { children: ReactNode }) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const push = useCallback((a: Omit<Alert, "id">) => {
    const id = ++uid;
    setAlerts(list => [...list.slice(-2), { ...a, id }]);
    window.setTimeout(() => setAlerts(list => list.filter(x => x.id !== id)), 4200);
  }, []);
  return (
    <AlertContext.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[250] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2" role="status" aria-live="polite">
        <AnimatePresence>
          {alerts.map(a => {
            const { icon: Icon, cls } = TONE[a.tone];
            return (
              <motion.div
                key={a.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40 }}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                className={cn("pointer-events-auto flex gap-3 rounded-lg border bg-popover/95 p-4 backdrop-blur", cls)}
              >
                <Icon className="mt-0.5 h-5 w-5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{a.title}</p>
                  {a.body && <p className="mt-0.5 text-[13px] text-foreground/80">{a.body}</p>}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </AlertContext.Provider>
  );
}
