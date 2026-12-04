import type { Citizen } from "../types";

export const CITIZENS: Citizen[] = [
  {
    id: "CIT-0233", name: "Maëlle Ortiz", born: "02/02/2011", city: "Lisbonne",
    occupation: "Ingénieure réseau", status: "Actif", clearance: "Niveau 2",
    notes: ["Témoin direct de l'effondrement du Réseau continental.", "Aucun signalement."],
    registered: true, hasDossier: true,
  },
  {
    id: "CIT-0388", name: "Idrissa Konaté", born: "19/07/2004", city: "Dakar",
    occupation: "Historien", status: "Actif", clearance: "Niveau 1",
    notes: ["Contributeur aux fonds historiques depuis 2036."],
    registered: true, hasDossier: true,
  },
  { id: "CIT-0412", name: "Hanna Weiss", born: "30/11/1998", city: "Vienne", occupation: "Juriste", status: "Actif", clearance: "Niveau 1", notes: [], registered: true, hasDossier: false },
  { id: "CIT-0415", name: "Tomás Rivera", born: "14/05/2019", city: "Valence", occupation: "Étudiant", status: "Actif", clearance: "—", notes: [], registered: true, hasDossier: false },
  { id: "CIT-0416", name: "Yuna Sato", born: "08/08/2001", city: "Osaka", occupation: "Archiviste", status: "Actif", clearance: "Niveau 2", notes: [], registered: true, hasDossier: false },
  {
    id: "CIT-0417", name: "Elian Varo", born: "21/03/2008", city: "Saint-Nazaire",
    occupation: "Auditeur indépendant", status: "Actif · dernière activité : aujourd'hui", clearance: "Niveau Ω (révoqué)",
    notes: [
      "Affectation antérieure : programme MIROIR (réf. DOC-1999).",
      "Sept audits menés pour CENTRAL. Aucun rapport final versé aux archives.",
      "Mémoire de travail réinitialisée après chaque mission (procédure standard).",
    ],
    registered: false, hasDossier: true,
  },
  { id: "CIT-0418", name: "Noor Haddad", born: "25/12/1995", city: "Amman", occupation: "Médecin", status: "Actif", clearance: "Niveau 1", notes: [], registered: true, hasDossier: false },
  { id: "CIT-0420", name: "Lars Eriksen", born: "03/03/1988", city: "Bergen", occupation: "Capitaine de navire", status: "Décédé (2044)", clearance: "—", notes: [], registered: true, hasDossier: false },
  {
    id: "CIT-1120", name: "Ama Mensah", born: "17/09/2015", city: "Accra",
    occupation: "Analyste de données", status: "Actif", clearance: "Niveau 3",
    notes: ["Rattachée au service du registre de CENTRAL.", "Habilitée à corriger les dossiers divergents."],
    registered: true, hasDossier: true,
  },
];
