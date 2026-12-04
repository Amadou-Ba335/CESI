import { motion } from "motion/react";
import { useGameData } from "@/hooks/useGameData";
import { FlagButton } from "@/components/FlagButton";
import { GlowCard } from "@/components/aceternity/GlowCard";
import { useNav } from "@/nav";

export function Timeline() {
  const { go } = useNav();
  const { events: EVENTS } = useGameData();
  return (
    <div className="grid gap-6">
      <p className="max-w-2xl text-muted-foreground">Chronologie officielle certifiée par CENTRAL. Chaque événement renvoie à son archive source.</p>
      <ol className="relative grid gap-4 pl-8">
        <motion.span
          aria-hidden="true"
          className="absolute left-[11px] top-2 w-px origin-top bg-gradient-to-b from-primary via-primary/40 to-transparent"
          style={{ bottom: 8 }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
        {EVENTS.map((e, i) => (
          <motion.li key={e.id} className="relative" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 * i + 0.2 }}>
            <span className="absolute -left-[27px] top-6 h-3 w-3 rounded-full border-2 border-primary bg-background shadow-[0_0_12px_hsl(var(--primary))]" />
            <GlowCard className="p-5">
              <div className="grid gap-2 sm:grid-cols-[84px_1fr] sm:gap-5">
                <span className="font-mono text-2xl text-primary">{e.year}</span>
                <div className="grid gap-2">
                  <p className="font-mono text-xs text-muted-foreground">{e.date}</p>
                  <h3 className="text-lg font-semibold">{e.title}</h3>
                  <p className="text-foreground/75">{e.description}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    {e.source !== "—" && (
                      <button className="rounded-full border bg-secondary/60 px-3 py-1 font-mono text-xs hover:border-primary/60 hover:text-primary" onClick={() => go("archives", { doc: e.source })}>Source : {e.source}</button>
                    )}
                    <FlagButton suspect={e.id} />
                  </div>
                </div>
              </div>
            </GlowCard>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
