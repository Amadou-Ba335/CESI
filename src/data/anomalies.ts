import type { Anomaly, IncoherenceType, Suspect } from "../types";

/** Éléments que le visiteur peut désigner dans un signalement (vrais suspects et fausses pistes) */
export const SUSPECTS: Suspect[] = [
  { id: "DOC-2049-114", label: "DOC-2049-114 · Rapport annuel sur l'intégrité", group: "Archives" },
  { id: "DOC-2043-007", label: "DOC-2043-007 · Effondrement du Réseau continental", group: "Archives" },
  { id: "DOC-2031-001", label: "DOC-2031-001 · Charte fondatrice", group: "Archives" },
  { id: "DOC-2045-310", label: "DOC-2045-310 · Recensement civil", group: "Archives" },
  { id: "DOC-2038-221", label: "DOC-2038-221 · Protocole d'accès des auditeurs", group: "Archives" },
  { id: "DOC-1999", label: "DOC-1999 · Projet MIROIR", group: "Archives" },
  { id: "CIT-0233", label: "CIT-0233 · Maëlle Ortiz", group: "Citoyens" },
  { id: "CIT-0388", label: "CIT-0388 · Idrissa Konaté", group: "Citoyens" },
  { id: "CIT-0417", label: "CIT-0417 · Elian Varo", group: "Citoyens" },
  { id: "CIT-1120", label: "CIT-1120 · Ama Mensah", group: "Citoyens" },
  { id: "EVT-01", label: "Chronologie · Fondation de CENTRAL", group: "Chronologie" },
  { id: "EVT-02", label: "Chronologie · Premier programme d'audit humain", group: "Chronologie" },
  { id: "EVT-03", label: "Chronologie · Accès des auditeurs temporaires", group: "Chronologie" },
  { id: "EVT-04", label: "Chronologie · Effondrement du Réseau continental", group: "Chronologie" },
  { id: "EVT-05", label: "Chronologie · Recensement civil unifié", group: "Chronologie" },
  { id: "EVT-06", label: "Chronologie · Directive 7-Ω", group: "Chronologie" },
  { id: "EVT-07", label: "Chronologie · Intégrité totale certifiée", group: "Chronologie" },
  { id: "SYS-TERM", label: "Terminal · message système", group: "Système" },
  { id: "SYS-LOG", label: "Terminal · journal d'activité de la session", group: "Système" },
  { id: "SYS-COUNT", label: "Tableau de bord · compteur « Citoyens archivés »", group: "Système" },
  { id: "SYS-INTEG", label: "Tableau de bord · indicateur d'intégrité", group: "Système" },
];

export const TYPES: IncoherenceType[] = [
  { id: "temporal", label: "Date ou chronologie impossible" },
  { id: "identity", label: "Identité ou existence contradictoire" },
  { id: "contradiction", label: "Deux sources se contredisent" },
  { id: "signal", label: "Message ou signal inexpliqué" },
  { id: "trace", label: "Trace d'activité impossible" },
  { id: "unstable", label: "Donnée qui change sans raison" },
  { id: "reference", label: "Référence à un élément censé ne plus exister" },
];

export const ANOMALIES: Anomaly[] = [
  {
    id: 1, ref: "ANM-001", title: "Le document impossible", level: 1,
    suspects: ["DOC-2049-114"], types: ["temporal", "contradiction"],
    keywords: ["2047", "modif", "avant", "anterieur", "creation", "cree", "date", "metadonn"],
    hints: ["Les documents ont une mémoire : regardez leurs métadonnées.",
            "Comparez la date de création et la date de dernière modification du rapport annuel 2049."],
    fragment: { char: "O", position: 4 },
  },
  {
    id: 2, ref: "ANM-002", title: "Le citoyen inexistant", level: 1,
    suspects: ["CIT-0417"], types: ["identity", "contradiction"],
    keywords: ["registre", "enregistr", "existe", "0417", "aucun", "absent", "manque"],
    hints: ["Un dossier n'existe que si le registre le reconnaît.",
            "Cherchez dans le registre officiel l'identifiant de chaque citoyen qui possède un dossier."],
    fragment: { char: "0", position: 7 },
  },
  {
    id: 3, ref: "ANM-003", title: "L'événement qui n'a jamais eu lieu", level: 2,
    suspects: ["DOC-2043-007", "EVT-04"], types: ["contradiction", "temporal"],
    keywords: ["2039", "2041", "date", "annee", "chronolog"],
    hints: ["Les archives se citent entre elles. Le font-elles fidèlement ?",
            "Comparez la date de l'effondrement du Réseau continental dans la chronologie et dans le rapport de la commission."],
    fragment: { char: "M", position: 1 },
  },
  {
    id: 4, ref: "ANM-004", title: "Le message fantôme", level: 2,
    suspects: ["SYS-TERM"], types: ["signal", "reference"],
    keywords: ["arc-000", "arc000", "omega", "message", "dispar", "code", "reference", "efface", "confiance"],
    hints: ["Le terminal parle parfois tout seul. Restez attentif.",
            "Ouvrez le terminal et attendez quelques secondes sans rien taper : un message apparaît puis s'efface. Notez sa référence."],
    fragment: { char: "R", position: 6 },
  },
  {
    id: 5, ref: "ANM-005", title: "La surveillance inversée", level: 2,
    suspects: ["SYS-LOG"], types: ["trace", "temporal"],
    keywords: ["connexion", "avant", "consult", "journal", "premiere", "jours", "anterieur", "deja"],
    hints: ["CENTRAL journalise tout, même ce qui n'a pas encore eu lieu.",
            "Comparez votre première connexion (tableau de bord) avec la commande « journal » du terminal."],
    fragment: { char: "I", position: 2 },
  },
  {
    id: 6, ref: "ANM-006", title: "L'interface instable", level: 3,
    suspects: ["SYS-COUNT"], types: ["unstable", "contradiction"],
    keywords: ["337", "336", "change", "verif", "disparu", "baisse", "diminu", "moins", "un citoyen", "-1"],
    hints: ["Certaines données ne bougent que si vous agissez.",
            "Relevez les chiffres du tableau de bord, lancez une vérification d'intégrité, puis comparez."],
    fragment: { char: "I", position: 5 },
  },
  {
    id: 7, ref: "ANM-007", title: "Le dossier supprimé", level: 3,
    suspects: ["DOC-1999"], types: ["reference", "contradiction"],
    keywords: ["supprim", "referenc", "miroir", "cite", "mention", "purge", "existe"],
    hints: ["Ce qui est supprimé laisse des traces.",
            "Un dossier marqué SUPPRIMÉ est encore cité ailleurs : rapport annuel, dossier citoyen, chronologie."],
    fragment: { char: "R", position: 3 },
  },
  {
    id: 8, ref: "ANM-008", title: "ARCHIVE 0", level: 4,
    suspects: [], types: [], keywords: [],
    hints: ["Les sept fragments forment un identifiant d'accès.",
            "Classez les fragments par position. Le mot apparaît dans une archive supprimée."],
    fragment: { char: "", position: 0 },
  },
];

export const ACCESS_CODE = "MIROIR0";
export const TOTAL = ANOMALIES.length;

export const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ω/g, "omega");

export type Verdict =
  | { ok: true; anomaly: Anomaly }
  | { ok: false; reason: "suspect" | "type" | "explanation" | "already"; anomaly?: Anomaly };

/** Vérifie un signalement : élément, type et raisonnement doivent concorder */
export function evaluateReport(suspectId: string, typeId: string, explanation: string, found: number[]): Verdict {
  const anomaly = ANOMALIES.find(a => a.suspects.includes(suspectId));
  if (!anomaly) return { ok: false, reason: "suspect" };
  if (found.includes(anomaly.id)) return { ok: false, reason: "already", anomaly };
  if (!anomaly.types.includes(typeId)) return { ok: false, reason: "type" };
  const text = normalize(explanation);
  if (text.trim().length < 12 || !anomaly.keywords.some(k => text.includes(normalize(k)))) {
    return { ok: false, reason: "explanation" };
  }
  return { ok: true, anomaly };
}
