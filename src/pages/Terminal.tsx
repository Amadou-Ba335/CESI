import { useEffect, useRef, useState, type FormEvent } from "react";
import { ANOMALIES } from "../data/anomalies";
import { ARCHIVES } from "../data/archives";
import { CITIZENS } from "../data/citizens";
import { FlagButton } from "../components/FlagButton";
import { useInvestigation } from "../hooks/useInvestigation";
import { useNav } from "../nav";
import { DAY, fmtDateTime } from "../time";

interface Line { id: number; text: string; tone?: "dim" | "ok" | "warn" | "danger" | "input" | "ghost" }

let uid = 0;
const L = (text: string, tone?: Line["tone"]): Line => ({ id: ++uid, text, tone });

const GHOST = "[canal non identifié] ils savent que vous êtes revenu · REF ARC-000-Ω";

export function Terminal() {
  const { state } = useInvestigation();
  const { go } = useNav();
  const [lines, setLines] = useState<Line[]>(() => [
    L("CENTRAL · terminal auditeur · v4.9.2049", "dim"),
    L(`Session ${state.agent ?? "—"} ouverte. Tapez « aide » pour la liste des commandes.`, "dim"),
  ]);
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
    <div className="page">
      <div className="row between">
        <p className="lead">Canal de commande réservé aux auditeurs. Tout ce que vous tapez est journalisé.</p>
        <FlagButton label="Signaler" />
      </div>
      <section className="panel terminal" onClick={() => field.current?.focus()}>
        <div className="term-out mono" role="log" aria-live="polite">
          {lines.map(l => <div key={l.id} className={`tl tl-${l.tone ?? "plain"}`}>{l.text}</div>)}
          <div ref={bottom} />
        </div>
        <form className="term-in mono" onSubmit={submit}>
          <span className="ok-text">AUD@central:~$</span>
          <input ref={field} value={input} onChange={e => setInput(e.target.value)} onKeyDown={onKey} aria-label="Commande" autoComplete="off" spellCheck={false} autoFocus />
        </form>
      </section>
      <div className="quick">
        {["aide", "statut", "journal", "archives"].map(c => (
          <button key={c} className="chip mono" onClick={() => { print(L(`› ${c}`, "input")); run(c); }}>{c}</button>
        ))}
      </div>
    </div>
  );
}
