import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { ANOMALIES } from "@/data/anomalies";
import { useGameData } from "@/hooks/useGameData";
import { FlagButton } from "@/components/FlagButton";
import { useInvestigation } from "@/hooks/useInvestigation";
import { useNav } from "@/nav";
import { DAY, fmtDateTime } from "@/time";
import { cn } from "@/lib/utils";

interface Line { id: number; text: string; tone?: "dim" | "ok" | "warn" | "danger" | "input" | "ghost"; typed?: boolean }

let uid = 0;
const L = (text: string, tone?: Line["tone"]): Line => ({ id: ++uid, text, tone });

const TONES: Record<string, string> = {
  dim: "text-muted-foreground",
  ok: "text-primary",
  warn: "text-warn",
  danger: "text-destructive",
  input: "text-white",
  ghost: "ghost-line",
  plain: "text-foreground/90",
};

/** Ligne qui s'écrit caractère par caractère (effet machine à écrire). */
function TypedLine({ line, onDone }: { line: Line; onDone: (id: number) => void }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= line.text.length) { onDone(line.id); return; }
    const t = window.setTimeout(() => setN(v => Math.min(line.text.length, v + 3)), 12);
    return () => window.clearTimeout(t);
  }, [n, line, onDone]);
  return <>{line.text.slice(0, n)}<span className="ml-px inline-block h-[1.05em] w-[7px] translate-y-[2px] animate-blink bg-primary" /></>;
}

const GHOST = "[canal non identifié] ils savent que vous êtes revenu · REF ARC-000-Ω";

export function Terminal() {
  const { state } = useInvestigation();
  const { go } = useNav();
  const { archives: ARCHIVES, citizens: CITIZENS } = useGameData();
  const [lines, setLines] = useState<Line[]>(() => [
    L("CENTRAL · terminal auditeur · v4.9.2049", "dim"),
    L(`Session ${state.agent ?? "—"} ouverte. Tapez « aide » pour la liste des commandes.`, "dim"),
  ]);
  const [typedUpTo, setTypedUpTo] = useState(0);
  const markDone = (id: number) => setTypedUpTo(v => Math.max(v, id));
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const bottom = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => { bottom.current?.scrollIntoView({ block: "nearest" }); }, [lines]);

  // Le message fantôme : apparaît 6 s après l'ouverture puis toutes les 40 s, reste 1,8 s, et disparaît sans trace.
  useEffect(() => {
    const timers: number[] = [];
    const flash = () => {
      const ghost = L(GHOST, "ghost");
      setLines(ls => [...ls, ghost]);
      timers.push(window.setTimeout(() => setLines(ls => ls.filter(l => l.id !== ghost.id)), 1800));
    };
    timers.push(window.setTimeout(flash, 6000));
    const every = window.setInterval(flash, 40000);
    return () => { timers.forEach(t => window.clearTimeout(t)); window.clearInterval(every); };
  }, []);

  const print = (...ls: Line[]) => setLines(cur => [...cur, ...ls]);

  const run = (raw: string) => {
    const [cmd, ...args] = raw.trim().split(/\s+/);
    const arg = args.join(" ").toUpperCase();
    switch ((cmd || "").toLowerCase()) {
      case "":
        return;
      case "aide":
      case "help":
        return print(
          L("Commandes disponibles :", "dim"),
          L("  statut              état du système"),
          L("  journal             journal d'activité de votre session"),
          L("  archives            liste des archives actives"),
          L("  citoyen <CIT-XXXX>  fiche du registre officiel"),
          L("  recherche <REF>     rechercher une référence"),
          L("  ouvrir <REF>        ouvrir une archive dans l'explorateur"),
          L("  indices             rappel des pistes obtenues"),
          L("  effacer             vider l'écran"),
        );
      case "statut":
        return print(
          L("Intégrité des fonds ........ 100 %", "ok"),
          L(`Citoyens archivés ......... ${state.scanned ? "8 412 336" : "8 412 337"}`),
          L("Anomalies connues ......... 0", "ok"),
          L(`Signalements confirmés .... ${state.found.length}`),
        );
      case "journal": {
        const t0 = state.loginAt ?? Date.now();
        return print(
          L("Journal d'activité · auditeur " + (state.agent ?? "—"), "dim"),
          L(`${fmtDateTime(t0 - 3 * DAY - 8_237_000)}  CONSULTATION  ARC-000-Ω  (durée 00:41:12)`, "warn"),
          L(`${fmtDateTime(t0)}  PREMIÈRE CONNEXION  accès temporaire accordé`),
          L(`${fmtDateTime(t0 + 4_000)}  CONSULTATION  tableau de bord`),
          L(`${fmtDateTime(Date.now())}  CONSULTATION  terminal`),
        );
      }
      case "archives":
        return print(...ARCHIVES.filter(a => a.status === "ACTIF").map(a => L(`${a.id.padEnd(14)} ${a.title}`)));
      case "citoyen": {
        if (!arg) return print(L("Usage : citoyen CIT-XXXX", "warn"));
        const id = arg.startsWith("CIT-") ? arg : `CIT-${arg}`;
        const c = CITIZENS.find(x => x.id === id && x.registered);
        return c
          ? print(L(`${c.id}  ${c.name}  ·  ${c.born}  ·  ${c.city}  ·  ${c.status}`, "ok"))
          : print(L(`${id} : aucun enregistrement au registre officiel.`, "danger"));
      }
      case "recherche":
      case "ouvrir": {
        if (!arg) return print(L(`Usage : ${cmd} <référence>`, "warn"));
        if (arg.startsWith("ARC-000") || arg === "ARCHIVE 0" || arg === "ARCHIVE0") {
          return print(
            L("Référence ARC-000-Ω · niveau Ω.", "warn"),
            L("Cette archive n'existe pas.", "danger"),
            L("Accès auditeur refusé. Identifiant d'accès requis → espace ARCHIVE 0.", "dim"),
          );
        }
        const doc = ARCHIVES.find(a => a.id === arg);
        if (doc) {
          if (cmd.toLowerCase() === "ouvrir") { go("archives", { doc: doc.id }); return; }
          return print(L(`${doc.id} · ${doc.title} · statut ${doc.status}`, doc.status === "ACTIF" ? "ok" : "danger"));
        }
        return print(L(`Aucun résultat pour « ${arg} ».`, "warn"));
      }
      case "indices": {
        const got = ANOMALIES.filter(a => (state.hints[a.id] ?? 0) > 0);
        if (!got.length) return print(L("Aucun indice consulté. Voir l'espace Enquête.", "dim"));
        return print(...got.flatMap(a => a.hints.slice(0, state.hints[a.id]).map(h => L(`ANM-${String(a.id).padStart(3, "0")} · ${h}`))));
      }
      case "effacer":
      case "clear":
        setTypedUpTo(uid);
        return setLines([]);
      default:
        return print(L(`Commande inconnue : ${cmd}. Tapez « aide ».`, "warn"));
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    print(L(`› ${input}`, "input"));
    run(input);
    if (input.trim()) setHistory(h => [input, ...h].slice(0, 30));
    setHIdx(-1);
    setInput("");
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      const i = Math.min(hIdx + 1, history.length - 1);
      setHIdx(i); setInput(history[i]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const i = hIdx - 1;
      setHIdx(i); setInput(i >= 0 ? history[i] : "");
    }
  };

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-muted-foreground">Canal de commande réservé aux auditeurs. Tout ce que vous tapez est journalisé.</p>
        <FlagButton label="Signaler" />
      </div>
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-xl border bg-[#040607] shadow-[0_0_60px_-20px_hsl(var(--primary)/.45)]"
        onClick={() => field.current?.focus()}
      >
        <div className="flex items-center gap-2 border-b bg-card/60 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-destructive/80" /><span className="h-2.5 w-2.5 rounded-full bg-warn/80" /><span className="h-2.5 w-2.5 rounded-full bg-primary/80" />
          <span className="ml-auto font-mono text-[11px] tracking-widest text-muted-foreground">central://terminal</span>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,.55))]" />
        <div className="relative h-[min(56vh,520px)] overflow-auto whitespace-pre-wrap px-5 py-4 font-mono text-[12px] sm:text-[13.5px]" role="log" aria-live="polite" data-testid="term-out">
          {(() => {
            // Les lignes s'écrivent l'une après l'autre ; le message fantôme et la saisie s'affichent d'un coup.
            const pendingIdx = lines.findIndex(l => l.tone !== "ghost" && l.tone !== "input" && l.id > typedUpTo);
            return lines.map((l, i) => {
              if (pendingIdx !== -1 && i > pendingIdx && l.tone !== "ghost") return null;
              const typing = i === pendingIdx;
              return (
                <div key={l.id} className={cn("min-h-[1.5em]", TONES[l.tone ?? "plain"])}>
                  {typing ? <TypedLine line={l} onDone={markDone} /> : l.text}
                </div>
              );
            });
          })()}
          <div ref={bottom} />
        </div>
        <form className="relative flex items-center gap-3 border-t px-5 py-3 font-mono text-[12px] sm:text-[13.5px]" onSubmit={submit}>
          <span className="text-primary">AUD@central:~$</span>
          <input ref={field} value={input} onChange={e => setInput(e.target.value)} onKeyDown={onKey} aria-label="Commande" autoComplete="off" spellCheck={false} autoFocus className="min-w-0 flex-1 bg-transparent text-white caret-primary outline-none" />
        </form>
      </motion.section>
      <div className="flex flex-wrap gap-2">
        {["aide", "statut", "journal", "archives"].map(c => (
          <button key={c} className="rounded-full border bg-secondary/60 px-3 py-1 font-mono text-xs transition-colors hover:border-primary/60 hover:text-primary" onClick={() => { print(L(`› ${c}`, "input")); run(c); }}>{c}</button>
        ))}
      </div>
    </div>
  );
}
