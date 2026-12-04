import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import { motion } from "motion/react";
import { api, type LeaderRow } from "@/services/api";
import { isOnlineConfigured } from "@/services/supabase";
import { useInvestigation } from "@/hooks/useInvestigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const fmtDuration = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60);
  return h ? `${h} h ${String(m).padStart(2, "0")}` : `${m} min ${String(sec).padStart(2, "0")}`;
};

/** Classement des auditeurs, calculé côté serveur (Supabase). Masqué en mode local. */
export function Leaderboard() {
  const { state, connection } = useInvestigation();
  const [rows, setRows] = useState<LeaderRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!isOnlineConfigured) return;
    let alive = true;
    api.leaderboard(10)
      .then(r => { if (alive) { setRows(r); setFailed(false); } })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, [state.found.length]);

  if (!isOnlineConfigured) return null;

  return (
    <Card data-testid="leaderboard">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Trophy className="h-4 w-4 text-warn" /> Classement des auditeurs</CardTitle>
        <p className="text-sm text-muted-foreground">Incohérences confirmées par CENTRAL, puis temps d'enquête.</p>
      </CardHeader>
      <CardContent>
        {failed || connection === "offline" ? (
          <p className="font-mono text-xs text-muted-foreground">Classement indisponible hors ligne.</p>
        ) : !rows ? (
          <p className="font-mono text-xs text-muted-foreground">Chargement…</p>
        ) : rows.length === 0 ? (
          <p className="font-mono text-xs text-muted-foreground">Aucun auditeur classé pour l'instant.</p>
        ) : (
          <ol className="grid gap-1.5">
            {rows.map((r, i) => {
              const me = r.pseudo === state.pseudo;
              return (
                <motion.li
                  key={`${r.rank}-${r.pseudo}`}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={cn("grid grid-cols-[2rem_1fr_auto_auto] items-baseline gap-3 rounded-md border px-3 py-2 text-sm", me && "border-primary/50 bg-primary/10")}
                >
                  <span className="font-mono text-muted-foreground">#{r.rank}</span>
                  <span className={cn("truncate", me && "text-primary")}>{r.pseudo}{r.finished && <span className="ml-2 font-mono text-[11px] text-warn">Ω</span>}</span>
                  <span className="font-mono">{r.found}/8</span>
                  <span className="font-mono text-xs text-muted-foreground">{fmtDuration(r.duration_seconds)}</span>
                </motion.li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
