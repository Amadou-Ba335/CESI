# Le Hub, 1987 · CESI Saint-Nazaire

Projet pour le défi **« Bug dans la matrice »** (Nuit de l'Info, hub CESI Saint-Nazaire, thème « Créativité humaine »).

Le site se présente comme la brochure du hub CESI de Saint-Nazaire, édition 1987 : esthétique rétro imprimée, illustrations au trait, maquette 3D du campus et des chantiers navals. Quelque chose cloche dans cette brochure. Le visiteur dispose d'un **carnet d'enquête** (bouton en bas à droite) : il active la loupe, clique sur ce qui lui paraît anormal, et peut demander des indices.

## Lancer le site

Aucune installation ni compilation : HTML, CSS et JavaScript, avec Three.js inclus dans `vendor/`.

- **En ligne** : activer GitHub Pages sur la branche `main` (Settings → Pages → Deploy from a branch → `main` / root).
- **En local** : il faut un petit serveur, car les modules JavaScript ne se chargent pas en `file://`.
  - VS Code : extension « Live Server », clic droit sur `index.html` → *Open with Live Server*.
  - ou `python -m http.server 8000` dans ce dossier, puis http://localhost:8000

## Structure

| Fichier | Rôle |
|---|---|
| `index.html` | Contenu de la brochure |
| `style.css` | Style rétro (papier, encre, jaune CESI) |
| `main.js` | Scène 3D, illustrations de l'équipe, carnet d'enquête |
| `vendor/three.module.js` | Three.js r160 (copie locale, fonctionne hors ligne) |

## Document explicatif des incohérences

> ⚠️ **À l'attention du jury : à consulter uniquement après l'évaluation**, pour préserver l'effet de découverte.

### Présentation rapide

**Le Hub, 1987** est la fausse brochure du hub CESI de Saint-Nazaire, telle qu'elle aurait été imprimée en 1987 : papier jauni, encre gris anthracite, jaune CESI, illustrations au trait et maquette 3D du campus face aux chantiers navals. Tout y paraît sérieux et rassurant. Pourtant, la matrice qui a « imprimé » cette brochure dysfonctionne : le temps recule, des visages se dupliquent, la devise se réécrit.

Le parti pris répond au thème **« Créativité humaine »** : à l'heure où l'IA uniformise les interfaces, nous proposons un objet fait main, imparfait, où l'on ne trouve les failles qu'en **regardant vraiment**. Le message final du site le résume : *« Aucune machine ne remplace un regard humain. »*

**Mécanique d'enquête.** Un carnet d'enquête (bouton en bas à droite) permet d'activer une loupe : le visiteur clique sur ce qui lui paraît anormal. Une vraie anomalie est consignée dans le carnet avec son titre et son emplacement ; un clic ailleurs affiche « R.A.S. ». Le bouton « Un indice ? » donne, une par une, des pistes sur les anomalies restantes. La progression s'affiche sous la forme « x anomalie(s) sur 8 » et reste enregistrée dans le navigateur.

### Nombre d'incohérences

**8 incohérences**, plus un indice bonus non compté.

| # | Incohérence | Type | Emplacement |
|---|---|---|---|
| 1 | L'horloge remonte le temps | Dysfonctionnement de la réalité | En-tête, « Heure locale » |
| 2 | Les ombres fuient vers le soleil | Incohérence visuelle (3D) | Maquette 3D de l'accueil |
| 3 | Un 31 novembre au calendrier | Contradiction d'information | Agenda de la saison |
| 4 | Un code QR dans une brochure de 1987 | Anachronisme | Contact, coupon-réponse |
| 5 | Deux professeurs, un seul visage | Incohérence visuelle et narrative | L'équipe pédagogique |
| 6 | La devise s'inverse | Dysfonctionnement de la réalité | Accueil, après la visite |
| 7 | Le S du logo en miroir | Incohérence visuelle (identité) | Pied de page |
| 8 | 600 apprenants… ou 60 ? | Contradiction d'information | Campus et Contact |

### Détail de chaque incohérence

#### 1. L'horloge remonte le temps
- **Description :** l'horloge « Heure locale, Saint-Nazaire » affiche l'heure réelle au chargement de la page, puis décompte au lieu d'avancer : 14:32:10, 14:32:09, 14:32:08…
- **Emplacement :** en-tête, en haut à droite, visible sur toute la visite.
- **Intention :** c'est le premier signe, toujours sous les yeux, que le temps de la matrice déraille. Il pose aussi la question centrale du site : on est en 1987, mais l'horloge connaît l'heure d'aujourd'hui.
- **Indice du carnet :** « Le temps, ici, va-t-il vraiment dans le bon sens ? »

#### 2. Les ombres fuient vers le soleil
- **Description :** dans la maquette 3D, le soleil est dessiné en haut à gauche, au fond de la scène. Mais la lumière réelle vient de l'avant-droite : toutes les ombres des bâtiments et des grues tombent donc **vers** le soleil au lieu de s'en éloigner.
- **Emplacement :** maquette 3D de l'accueil. Avec la loupe, cliquer sur le soleil ou sur un objet qui projette une ombre.
- **Intention :** une contradiction physique que l'on ressent avant de pouvoir la nommer. La scène paraît juste au premier regard ; il faut relier deux éléments éloignés pour comprendre ce qui cloche.
- **Indice du carnet :** « Regardez d'où vient la lumière, puis où tombent les ombres. »

#### 3. Un 31 novembre au calendrier
- **Description :** le troisième événement de l'agenda, la « Nuit de la programmation : 12 heures pour coder un projet en équipe », est daté du **mardi 31 novembre 1987**. Novembre n'a que 30 jours. Toutes les autres dates de l'agenda sont exactes, jour de la semaine compris (et le 1ᵉʳ décembre 1987 était bien un mardi).
- **Emplacement :** section « Agenda de la saison », troisième ligne.
- **Intention :** une contradiction d'information cachée dans une liste où tout le reste est vérifiable. C'est aussi un clin d'œil à la Nuit de l'Info : la seule date impossible est celle de la nuit de code.
- **Indice du carnet :** « Trente jours ont septembre, avril, juin et… »

#### 4. Un code QR dans une brochure de 1987
- **Description :** les coordonnées du hub donnent un accès Minitel (« 3615 CESI »), ce qui est cohérent avec l'époque. Juste à côté, le coupon-réponse invite à « scanner le code ci-dessous » : un **code QR**, une technologie inventée en 1994 et popularisée bien plus tard.
- **Emplacement :** section « Nous rejoindre », coupon-réponse, à côté de l'adresse et du 3615.
- **Intention :** un anachronisme : le présent fuit dans le passé. Le placer à côté du 3615 rend le décalage lisible pour qui prend le temps de lire le coupon.
- **Indice du carnet :** « En 1987, on tapait 3615. Rien d'autre. »

#### 5. Deux professeurs, un seul visage
- **Description :** dans l'équipe pédagogique, **M. Yann Le Goff** (Informatique & réseaux) et **M. Pierre Moreau** (Industrie navale) ont exactement le même portrait : même coiffure, mêmes lunettes, même moustache, même grain de beauté, même pin's jaune. Seuls le nom et la discipline changent.
- **Emplacement :** section « L'équipe pédagogique ». Les deux portraits ne sont pas côte à côte.
- **Intention :** la machine duplique au lieu de créer. C'est l'incohérence la plus proche du thème : là où chaque visage humain est unique, la matrice recopie un modèle.
- **Indice du carnet :** « Chaque visage est unique. Normalement. »

#### 6. La devise s'inverse
- **Description :** sur l'accueil, la devise du hub est « L'humain avant la machine. ». Une fois que le visiteur a fait défiler la page jusqu'à la section Contact, puis est remonté, elle est devenue **« La machine avant l'humain. »**. Le changement se produit hors de l'écran, sans animation.
- **Emplacement :** accueil, sous le titre principal. Avant le changement, la loupe y affiche « R.A.S. ».
- **Intention :** la réalité se réécrit quand on ne la regarde pas. Seuls les visiteurs qui ont parcouru toute la brochure et qui relisent le début peuvent la remarquer. Elle récompense la visite complète et l'attention à ce qu'on croyait déjà connaître.
- **Indice du carnet :** « Relisez la devise… en remontant tout en haut. »

#### 7. Le S du logo en miroir
- **Description :** dans le logo du pied de page, le **S** de CESI est retourné horizontalement. Le logo de l'en-tête, lui, est correct.
- **Emplacement :** pied de page.
- **Intention :** un glitch sur l'identité de marque. Le logo est l'élément que l'œil ne lit plus, justement parce qu'il est partout ; l'altérer teste l'attention aux détails familiers.
- **Indice du carnet :** « Le logo du bas se regarde-t-il dans un miroir ? »

#### 8. 600 apprenants… ou 60 ?
- **Description :** la section Campus annonce **600** « apprenants chaque année ». La section Contact invite à rejoindre « nos **60** apprenants ».
- **Emplacement :** chiffres clés de la section « Le campus » et premier paragraphe de « Nous rejoindre ». La loupe accepte les deux emplacements.
- **Intention :** une contradiction chiffrée, qui demande de recouper deux passages éloignés. Elle fait écho à la démarche de l'ingénieur : vérifier une donnée plutôt que la croire.
- **Indice du carnet :** « Comptez les apprenants. Deux fois. »

#### Bonus (non compté) : la console
En ouvrant la console du navigateur, on lit : **« MATRICE v1.987 · 8 secteurs corrompus détectés. Ouvrez l'œil, pas le code. »** Ce message confirme le nombre d'anomalies aux plus curieux, tout en rappelant que l'enquête se joue à l'œil, pas en lisant le code source.

### Récapitulatif au regard des critères

| Critère | Réponse du projet |
|---|---|
| **Pertinence (30 %)** | Chaque anomalie découle de l'univers : brochure de 1987 (QR, 3615), territoire nazairien (maquette des chantiers), identité CESI (logo, devise), thème de la créativité humaine (visages dupliqués, devise inversée). |
| **Qualité d'intégration (30 %)** | Aucune anomalie n'est signalée visuellement. Plusieurs ne se voient qu'en comparant deux zones (ombres et soleil, 600 et 60, deux portraits) ou qu'après la visite complète (devise). |
| **Originalité (20 %)** | Des anomalies qui évoluent dans le temps (horloge, devise) et une 3D où l'erreur est dans la lumière elle-même. Ensemble, elles racontent une matrice qui dérape, plutôt qu'une liste de pièges. |
| **Jouabilité (20 %)** | Loupe et carnet d'enquête, retour immédiat (« Anomalie ! » ou « R.A.S. »), indices à la demande, compteur sur 8, progression sauvegardée, message final quand l'enquête est bouclée. |
