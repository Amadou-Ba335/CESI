import { motion } from "motion/react";
import { TOTAL } from "@/data/anomalies";
import { useInvestigation } from "@/hooks/useInvestigation";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { cn } from "@/lib/utils";

export function AnomalyCounter({ large = false }: { large?: boolean }) {
  const { state } = useInvestigation();
  const n = state.found.length;
  return (
    <div className="grid gap-3" aria-label={`${n} anomalies confirmées sur ${TOTAL}`}>
      <div className={cn("flex justify-between gap-2", large ? "flex-col items-start gap-1" : "items-baseline")}>
        <span className={cn("text-muted-foreground", large ? "text-sm" : "text-xs")}>Anomalies confirmées</span>
        <span className={cn("font-mono text-primary glow-text", large ? "text-5xl font-semibold" : "text-lg")}>
          <AnimatedNumber value={n} />
          <span className="text-muted-foreground">/{TOTAL}</span>
        </span>
      </div>
      <div className="grid grid-cols-8 gap-1" aria-hidden="true">
        {Array.from({ length: TOTAL }, (_, i) => {
          const on = state.found.includes(i + 1);
          return (
            <div key={i} className={cn("overflow-hidden rounded-sm bg-secondary", large ? "h-3" : "h-1.5")}>
              <motion.div
                className="h-full bg-primary shadow-[0_0_10px_hsl(var(--primary))]"
                initial={false}
                animate={{ width: on ? "100%" : "0%" }}
                transition={{ duration: 0.6, delay: on ? 0.1 + i * 0.03 : 0, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
