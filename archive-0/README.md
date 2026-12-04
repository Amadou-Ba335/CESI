# ARCHIVE 0

**CENTRAL Intelligence Archive · système classifié**

> « Toutes les vérités sont archivées. Sauf celle qui nous concerne. »

Projet pour le défi **« Bug dans la matrice »** de la Nuit de l'Info (hub CESI Saint-Nazaire, thème « Créativité humaine »).

## Le projet

2049. Une organisation, CENTRAL, conserve la mémoire numérique de l'humanité et certifie que chaque donnée est fiable. Le visiteur reçoit un accès temporaire d'**auditeur** (AUD-7731) pour vérifier la cohérence des archives. En explorant librement les archives, les dossiers des citoyens, la chronologie et le terminal, il repère des contradictions, les signale avec un raisonnement argumenté et reconstitue peu à peu l'identifiant d'une archive qui n'est censée pas exister : **ARCHIVE 0**.

Sept espaces : Tableau de bord (avec un noyau de données en 3D), Archives, Citoyens, Chronologie, Terminal, Enquête, Archive 0.

## Lancer le projet

**Sans rien installer :** ouvrir `docs/index.html` par double-clic. Tout le site (code, style, 3D) est contenu dans ce seul fichier et fonctionne hors ligne.

**En ligne avec Vercel :** importer le dépôt sur vercel.com. Le fichier `vercel.json` règle tout : build `npm run build`, dossier de sortie `docs`.

**En ligne avec GitHub Pages :** Settings → Pages → *Deploy from a branch* → branche `main`, dossier `/docs`.

**Avec Supabase (progression, signalements vérifiés côté serveur, classement) :**

1. Dans Supabase → *SQL Editor*, coller tout le contenu de `supabase/schema.sql` puis *Run*. Le script crée les tables, les politiques RLS, les fonctions de vérification et insère les données du jeu. Il peut être relancé sans risque.
2. Dans Supabase → *Project Settings* → *API*, relever l'**URL du projet** et la clé **publishable** (ou *anon public*). Ne jamais utiliser ni partager la clé `service_role` / `secret`.
3. En local, copier `.env.example` en `.env.local` et y mettre ces deux valeurs. Sur Vercel : *Settings* → *Environment Variables* → `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`, puis redéployer.

Sans ces variables, ou sans réseau, le jeu passe en **mode local** : tout reste jouable, la progression est gardée dans le navigateur et seul le classement disparaît.

**Pour développer :**

```bash
npm install
npm run dev      # serveur de développement
npm run build    # régénère docs/index.html
node supabase/build-sql.mjs   # régénère supabase/schema.sql à partir de src/data
```

## Technique

- React 18 + TypeScript, Vite 5
- Tailwind CSS pour la mise en forme, thème sombre en variables CSS
- shadcn/ui (Button, Card, Badge, Input, Textarea, Select, Tabs, sur Radix UI) pour les composants
- Effets façon Aceternity UI : Spotlight, grille de fond, cartes lumineuses sous le pointeur, texte qui apparaît mot à mot
- Motion pour les animations : transitions entre pages, sidebar animée, apparition progressive des cartes, compteur animé, alertes système
- Three.js pour le noyau 3D du tableau de bord
- Lucide React pour les icônes
- `vite-plugin-singlefile` : le build produit un seul fichier HTML, ouvrable par double-clic
- Supabase (PostgreSQL) : contenu du jeu, joueurs, signalements, classement. Les réponses ne sont jamais envoyées au navigateur : la table des anomalies est privée et les signalements sont vérifiés par des fonctions SQL (`submit_report`, `unlock_archive_zero`). RLS activé sur toutes les tables, lecture publique limitée aux archives, citoyens et événements, 20 signalements par minute au maximum.
- LocalStorage pour garder la session et la progression, avec vérification locale si Supabase est injoignable

```
src/
├── components/   Sidebar, Header, StatusBadge, ArchiveCard, AnomalyCounter, InvestigationForm, FlagButton, Core3D, SystemAlerts, Leaderboard
│   ├── ui/          composants shadcn/ui
│   ├── aceternity/  Spotlight, GridBackground, GlowCard, TextGenerate
│   └── motion/      AnimatedNumber, Reveal
├── lib/          utils (cn)
├── pages/        Welcome, Login, Dashboard, Archives, Citizens, Timeline, Terminal, Investigation, ArchiveZero
├── data/         archives, citizens, events, anomalies
├── hooks/        useInvestigation, useGameData
├── services/     storageService, supabase, api
└── types/
supabase/
├── schema.sql        script complet à exécuter dans le SQL Editor (généré)
├── schema.head.sql   tables et politiques RLS
├── schema.functions.sql  fonctions de vérification et classement
└── build-sql.mjs     génère schema.sql avec les données de src/data
```

## Mécanique d'enquête

Il n'y a pas de bouton « découvrir l'anomalie ». Pour faire confirmer une incohérence, le visiteur ouvre l'espace **Enquête** et remplit un signalement :

1. l'élément concerné (archive, citoyen, événement ou élément du système, parmi de nombreuses fausses pistes) ;
2. la nature de l'incohérence ;
3. son raisonnement, en texte libre.

CENTRAL vérifie que l'élément, la nature et le raisonnement concordent, puis répond « Incohérence confirmée. Référence ANM-00X enregistrée. » et le compteur avance. Chaque anomalie confirmée libère un **fragment** de l'identifiant d'ARCHIVE 0 avec sa position. Chaque anomalie dispose de deux indices progressifs. Toutes les anomalies sont reproductibles : rien n'est aléatoire.

---

## Document explicatif des incohérences

> ⚠️ À consulter uniquement après l'évaluation.

### Présentation rapide

**ARCHIVE 0** est une enquête interactive dans l'interface sombre de CENTRAL, l'organisation qui, en 2049, conserve et certifie les archives de l'humanité. Le visiteur y entre comme auditeur. Les huit incohérences ne sont pas des erreurs isolées : chacune est une pièce d'un même récit, et les sept premières livrent chacune un fragment de l'identifiant qui ouvre la dernière, ARCHIVE 0. Le défi « Bug dans la matrice » rejoint ainsi le thème « Créativité humaine » : la machine certifie que tout est conforme, seul un regard humain voit ce qui cloche.

### Nombre d'incohérences

**8 incohérences** : 7 à découvrir librement, dans n'importe quel ordre, et 1 finale qui les relie toutes. La difficulté progresse du niveau 1 (facile) au niveau 4 (très difficile).

| # | Incohérence | Type | Emplacement | Fragment |
|---|---|---|---|---|
| ANM-001 | Le document impossible | Temporelle / documentaire | Archives · DOC-2049-114 | O (pos. 4) |
| ANM-002 | Le citoyen inexistant | Identité | Citoyens · dossier CIT-0417 vs registre | 0 (pos. 7) |
| ANM-003 | L'événement qui n'a jamais eu lieu | Contradiction entre sources | Chronologie vs DOC-2043-007 | M (pos. 1) |
| ANM-004 | Le message fantôme | Comportementale / visuelle | Terminal | R (pos. 6) |
| ANM-005 | La surveillance inversée | Temporelle / traçabilité | Tableau de bord vs commande `journal` | I (pos. 2) |
| ANM-006 | L'interface instable | Comportementale | Tableau de bord · compteur de citoyens | I (pos. 5) |
| ANM-007 | Le dossier supprimé | Référence fantôme | DOC-1999, cité dans 3 autres endroits | R (pos. 3) |
| ANM-008 | ARCHIVE 0 | Narrative (révélation) | Espace Archive 0 · identifiant `MIROIR0` | — |

### Détail de chaque incohérence

#### ANM-001 · Le document impossible (niveau 1)
- **Description :** le rapport annuel sur l'intégrité des archives a été créé le 14/03/2049 mais sa dernière modification date du 02/11/2047, avant sa création.
- **Emplacement :** Archives → DOC-2049-114, tableau des métadonnées.
- **Intention :** premier indice que l'organisation qui certifie « 100 % d'intégrité » falsifie ses propres documents.

#### ANM-002 · Le citoyen inexistant (niveau 1)
- **Description :** Elian Varo (CIT-0417) possède un dossier complet, mais le registre officiel, qui « fait foi », passe de CIT-0416 à CIT-0418. Une recherche de 0417 (ou `citoyen 0417` dans le terminal) répond « aucun enregistrement ».
- **Emplacement :** Citoyens → onglet Dossiers détaillés vs onglet Registre officiel.
- **Intention :** introduire le personnage central. Son dossier mentionne le programme MIROIR, sept audits sans rapport et une mémoire réinitialisée.

#### ANM-003 · L'événement qui n'a jamais eu lieu (niveau 2)
- **Description :** la chronologie place l'effondrement du Réseau continental le 17 octobre 2041, alors que le rapport de la commission d'enquête (DOC-2043-007), cité comme source, le date du 17 octobre 2039.
- **Emplacement :** Chronologie (EVT-04) et Archives → DOC-2043-007.
- **Intention :** montrer que même l'histoire « certifiée » est réécrite ; c'est cet événement qui a justifié l'extension du pouvoir de CENTRAL.

#### ANM-004 · Le message fantôme (niveau 2)
- **Description :** 6 secondes après l'ouverture du terminal (puis toutes les 40 s), une ligne rouge apparaît 1,8 s puis s'efface sans laisser de trace : « [canal non identifié] ils savent que vous êtes revenu · REF ARC-000-Ω ». La commande `recherche ARC-000` répond que l'archive n'existe pas.
- **Emplacement :** Terminal.
- **Intention :** quelqu'un (Varo lui-même, lors d'une itération précédente) tente de prévenir l'auditeur. Le code ARC-000-Ω mène à l'espace Archive 0.

#### ANM-005 · La surveillance inversée (niveau 2)
- **Description :** le tableau de bord indique la date et l'heure de la première connexion. La commande `journal` du terminal montre une consultation d'ARC-000-Ω par AUD-7731 trois jours **avant** cette première connexion.
- **Emplacement :** Tableau de bord (« Première connexion ») et Terminal (`journal`).
- **Intention :** suggérer que le visiteur est déjà venu, et qu'on lui a fait oublier.

#### ANM-006 · L'interface instable (niveau 3)
- **Description :** le compteur « Citoyens archivés » affiche 8 412 337. Après « Lancer une vérification d'intégrité », qui conclut « 0 incohérence détectée », il affiche 8 412 336. Rien d'autre ne change.
- **Emplacement :** Tableau de bord (et commande `statut` du terminal).
- **Intention :** la machine efface un citoyen pendant qu'elle certifie que tout est conforme. Seul un humain attentif qui a relevé le chiffre avant peut le voir.

#### ANM-007 · Le dossier supprimé (niveau 3)
- **Description :** DOC-1999 « Projet MIROIR » est marqué SUPPRIMÉ, « toutes les références ont été purgées ». Il reste pourtant cité dans le rapport annuel DOC-2049-114, dans le dossier d'Elian Varo et dans la chronologie (premier programme d'audit humain, 2034).
- **Emplacement :** Archives → filtre Supprimées, et les trois références croisées.
- **Intention :** donner au visiteur le mot-clé MIROIR, qui est aussi l'identifiant d'ARCHIVE 0.

#### ANM-008 · ARCHIVE 0 (niveau 4)
- **Description :** les sept fragments, classés par position, forment l'identifiant `MIROIR0`. Saisi dans l'espace Archive 0, il ouvre le « Protocole MIROIR » : CENTRAL a introduit volontairement ces incohérences pour tester si un humain voit ce que ses contrôles automatiques certifient conformes. Le sujet AUD-7731 est Elian Varo (CIT-0417), retiré du registre ; les sept itérations précédentes ont échoué et sa mémoire a été réinitialisée.
- **Emplacement :** espace Archive 0 (menu latéral).
- **Intention :** révélation finale qui relie les sept anomalies : le visiteur n'était pas l'auditeur des archives, il était l'archive auditée. Le bouton « Réinitialiser la mémoire » permet de recommencer, comme les itérations précédentes.

### Récapitulatif au regard des critères

- **Pertinence (30 %) :** chaque anomalie est une pièce du même récit (CENTRAL, MIROIR, Varo) et fait avancer l'enquête.
- **Qualité d'intégration (30 %) :** les anomalies sont des données plausibles dans une interface crédible (métadonnées, registre, journal, compteur) ; aucune n'est signalée visuellement.
- **Originalité (20 %) :** anomalies documentaires, temporelles, comportementales (compteur qui change après une action), visuelles (message éphémère) et narratives (le visiteur est le sujet).
- **Jouabilité (20 %) :** exploration libre, signalement argumenté, retours clairs, deux indices progressifs par anomalie, fragments qui guident vers la conclusion, progression sauvegardée.
