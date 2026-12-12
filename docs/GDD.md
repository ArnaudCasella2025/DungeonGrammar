# GRIMORIA — Le Donjon des Mots Perdus
### Game Design Document & Bible narrative — v1.1

> Dungeon crawler éducatif, heroic fantasy kawaii, pour réviser trois leçons de CE1/CE2 :
> **G06 – Nom commun et nom propre**, **Passé, présent, futur** et **Le sujet, le verbe et l'infinitif** (ajoutée en v1.1).

---

## Sommaire

1. Vision
2. Objectifs pédagogiques (alignement sur les leçons)
3. Piliers de design
4. Boucles de jeu
5. Structure du donjon & progression crescendo
6. Catalogue des énigmes
7. Système adaptatif
8. Plume, le compagnon : aide, indices, explications
9. Épreuve finale : le duel contre Zarbor
10. Économie, récompenses & rétention (le « addictif » bienveillant)
11. Direction artistique : heroic fantasy kawaii
12. UI / UX, contrôles, accessibilité
13. Audio
14. Espace parent
15. Technique
16. Bible narrative
17. Annexes : banques de contenu, formules, glossaire mnémotechnique

---

## 1. Vision

**Pitch.** Le Grand Sablier du Temps a été brisé et les couronnes des noms propres ont été volées par Zarbor, un apprenti mage farceur. L'enfant incarne un(e) apprenti(e) Gardien(ne) du Grimoire et descend, salle après salle, dans un donjon où **chaque porte ne s'ouvre qu'en résolvant une énigme de grammaire**. Plume, un bébé dragon né d'une goutte d'encre, l'accompagne, explique et encourage. Au bout du donjon : un duel de rapidité contre Zarbor, où **chaque notion de la leçon devient un pouvoir magique**.

**Promesse.** « Réviser sans s'en rendre compte, et vouloir faire *encore une salle*. »

**Cible.** 7–9 ans (CE1–CE2), lecteur débutant à intermédiaire. Session idéale : 15–25 min, rejouable plusieurs jours avant un contrôle.

**Plateformes.** Navigateur (tablette, PC, téléphone en paysage). Aucune installation, aucune connexion requise une fois chargé.

---

## 2. Objectifs pédagogiques

Le contenu reprend **mot pour mot** les définitions et exemples des leçons, pour que l'enfant retrouve au contrôle exactement ce qu'il a vu en jeu.

| Leçon | Notion | Compétence en jeu (id) | Ce que l'enfant doit savoir faire |
|---|---|---|---|
| G06 | Le nom désigne une personne, un animal ou une chose | `nom_def` | Reconnaître une affirmation vraie/fausse sur le nom |
| G06 | Nom commun (général, pas de majuscule) vs nom propre (précis, toujours une majuscule) | `nom_type` | Classer *une fille, un garçon, un livre, un chat* / *Lisa, Arthur, Cap Maths, Moustik* |
| G06 | La majuscule du nom propre | `majuscule` | Savoir quel mot doit porter une majuscule (*lisa → Lisa*, *chat* reste *chat*) |
| G06 | Repérer les noms dans une phrase | `nom_phrase` | « Arthur et Lisa comptent des cubes… » : trouver noms communs et propres |
| Temps | Passé = l'action a déjà eu lieu ; présent = maintenant ; futur = plus tard | `temps_def` | Reconnaître les définitions |
| Temps | Les mots du temps (Hier, Jadis, Auparavant, Il y a longtemps, Le mois dernier / Maintenant, Pour l'instant, Immédiatement, En ce moment / Bientôt, L'année prochaine, Demain, Plus tard, Dans un jour) | `temps_mots` | Classer et ordonner ces indicateurs |
| Temps | Situer une phrase (Autrefois, on voyageait en calèche / Aujourd'hui, on roule en voiture / Bientôt, on voyagera en soucoupe volante) | `temps_phrase` | Dire si une phrase est au passé, présent ou futur |
| Temps (prolongement) | Le verbe est le mot qui change avec le temps (*voyageait / roule / voyagera*) | `temps_verbe` | Trouver le verbe ; situer une phrase **sans** mot indicateur |

| Sujet & verbe | Le sujet est QUI fait l'action (« Qui est-ce qui … ? ») ; peut être un nom ou un pronom (je, tu, il, nous…) | `sujet` | Trouver le sujet d'une phrase, même quand un complément de temps ou de lieu est placé devant |
| Sujet & verbe | Le verbe dit ce que fait le sujet ; il change avec la personne et le temps ; *ne … pas* l'encadre | `verbe` | Trouver le verbe conjugué, y compris dans une phrase négative ou à l'imparfait / au futur |
| Sujet & verbe | L'infinitif est le nom du verbe (astuce « il faut … ») | `infinitif` | *je pars → partir*, *nous sommes → être*, *ils vont → aller* |

`temps_verbe` n'apparaît qu'au 4ᵉ étage : c'est le niveau « expert » qui prépare aux questions pièges du contrôle.

---

## 3. Piliers de design

1. **L'énigme est la serrure.** Aucune énigme « plaquée » : on casse, on allume, on couronne, on porte, on traverse. Le geste de jeu *est* l'acte grammatical (couronner = mettre la majuscule).
2. **L'erreur est un indice, jamais une punition.** Pas de game over dans le donjon. Chaque erreur déclenche une explication *spécifique à l'élément touché* (« *chat* désigne n'importe quel chat : c'est un nom commun, pas de couronne ! »).
3. **Toujours à la bonne hauteur.** Le jeu mesure en continu la maîtrise de chaque notion et ajuste la difficulté, revient sur ce qui coince, accélère sur ce qui est su.
4. **Juteux et gratifiant.** Particules, sons, étoiles, gemmes, séries, cosmétiques : chaque bonne réponse *fait plaisir*.
5. **Les mots de la leçon.** Tout le vocabulaire et les exemples viennent des fiches de classe.

---

## 4. Boucles de jeu

**Micro-boucle (10–40 s) — la salle**
Entrer → Plume annonce la consigne → explorer / agir → feedback immédiat (juste : effet + son ; faux : explication) → salle résolue → étoiles + gemmes → porte de sortie.

**Boucle moyenne (5–8 min) — l'étage**
Salles adaptatives → la jauge du **Sceau** se remplit avec la maîtrise → page du Grimoire débloquée à chaque nouvelle notion → **Camp de repos** (boutique, Grimoire, résumé) → étage suivant.

**Macro-boucle (20–40 min) — l'aventure**
4 étages → Porte du Sceau (vérifie la maîtrise) → duel contre Zarbor → diplôme → **Arène** (duel infini, record à battre) pour les révisions des jours suivants.

---

## 5. Structure du donjon & progression crescendo

| Étage | Nom | Notions | Palier mini | Fin d'étage |
|---|---|---|---|---|
| 1 | Les Catacombes des Noms | `nom_def`, `nom_type`, `majuscule`, `nom_phrase` | Niveau 1 | ≥ 5 salles **et** toutes les notions ≥ 60 %, ou 10 salles |
| 2 | La Tour du Sablier | `temps_def`, `temps_mots`, `temps_phrase` | Niveau 1 | ≥ 5 salles **et** toutes ≥ 60 %, ou 9 salles |
| 3 | La Forge des Verbes | `sujet`, `verbe`, `infinitif` | Niveau 1 | ≥ 5 salles **et** toutes ≥ 60 %, ou 9 salles |
| 4 | Le Labyrinthe Mêle-Tout | Toutes + `temps_verbe` | Niveau 2 | ≥ 5 salles **et** toutes ≥ 70 %, ou 12 salles |
| ★ | Le Trône de Zarbor | Tout | — | Duel en 4 phases |

**Crescendo.**
- Chaque notion est **présentée** (page du Grimoire) avant d'être testée.
- 3 niveaux par notion : **1 – Découverte** (indices visuels forts : majuscules visibles, déterminants « un/une »), **2 – Entraînement** (indices retirés, nouveaux mots du temps), **3 – Expert** (pièges : majuscule de début de phrase, phrase sans mot du temps, consigne inversée « brise les vases VRAIS »).
- Le 3ᵉ étage impose au minimum le niveau 2 et mélange les deux leçons.
- Le nombre d'éléments par salle augmente avec le niveau (4 → 6 → 8).

---

## 6. Catalogue des énigmes

Quatre mécaniques génériques, habillées de plusieurs façons :

| Mécanique | Habillages | Règle | Exemple |
|---|---|---|---|
| **Tout sélectionner** | Vases à briser, torches à allumer, statues à couronner | Toucher toutes les cibles, aucune autre | « Brise tous les vases dont l'affirmation est FAUSSE » — *Tous les noms commencent par une majuscule* |
| **Choisir une porte** | Portes dans le mur du fond | Une seule bonne porte | « Passe par la porte du temps de la phrase : *Demain, Lisa jouera au ballon.* » / « Passe par la porte du VERBE » |
| **Trier** | Orbes à porter sur des autels | Porter chaque orbe sur le bon autel | Autel Couronne (nom propre) / Bouclier (nom commun) ; autels Pierre / Vent / Flamme (passé / présent / futur) |
| **Ordonner** | Cloches à sonner | Sonner dans l'ordre du temps | *Il y a longtemps → Hier → Maintenant → Demain → L'année prochaine* |

**Énigmes par notion**

| Notion | Niv. 1 | Niv. 2 | Niv. 3 |
|---|---|---|---|
| `nom_def` | Vases V/F sur les définitions | V/F appliqués (« *Moustik* est un nom propre ») | Pièges + consigne inversée |
| `nom_type` | Trier avec déterminant (« un chat » / « Moustik ») | Porte du nom propre parmi des noms communs | Trier des paires (*chat/Moustik, ville/Paris, chien/Médor*) |
| `majuscule` | Couronner des prénoms écrits en minuscules | + villes, animaux | Paires mélangées (*pays / france*) |
| `nom_phrase` | Allumer les noms d'une phrase courte | Phrase longue (lieu, plusieurs noms) | Phrase de la leçon, « seulement les noms propres », piège *Le* en début de phrase |
| `temps_def` | V/F définitions | V/F sur les mots du temps et les exemples | Pièges + consigne inversée |
| `temps_mots` | Briser les vases d'un temps (2 temps mélangés) | Trier sur 3 autels | Sonner les cloches dans l'ordre |
| `temps_phrase` | Porte Passé/Présent/Futur, mot du temps courant | Mots rares (*Jadis, Dans un jour*) ; ordonner 3 phrases | Phrase **sans** mot du temps : seul le verbe indique |
| `temps_verbe` | — | Porte du verbe | Briser les verbes conjugués à un temps donné |
| `sujet` | Porte du sujet (sujet – verbe – complément) | Complément placé en tête (« Ce matin, … ») ; ou trier les morceaux de la phrase sur les autels Sujet / Verbe / Le reste | Sujets composés (*Lisa et Arthur*), pronoms |
| `verbe` | Porte du verbe | Deux phrases : allumer les torches des deux verbes | Phrase négative (*ne … pas*), imparfait, futur |
| `infinitif` | « Quel est l'infinitif de *tu chantes* ? » : 3 portes (bon infinitif, forme conjuguée, faux infinitif) | Trier des verbes conjugués sur les autels de leur infinitif (*être / avoir / aller*…) | Verbe pris dans une phrase, 4 portes |

Chaque élément porte sa **justification** (`why`), affichée par Plume en cas d'erreur.

---

## 7. Système adaptatif

**Modèle de maîtrise.** Pour chaque notion, une valeur `m ∈ [0 ; 1]`, initialisée à 0,25.

À la fin d'une salle :
```
si 0 erreur et 0 indice :  m += 0,20 + 0,05 × (niveau − 1)
si 0 erreur avec indices : m += 0,08
si 1 erreur :              m += 0,04
si ≥ 2 erreurs :           m −= 0,08 × (erreurs − 1)   (borné à −0,25)
chaque indice :            m −= 0,03
```

**Choix du niveau** : `m < 0,45` → niveau 1 ; `m < 0,75` → niveau 2 ; sinon niveau 3 (min. 2 au 3ᵉ étage).

**Choix de la prochaine salle.**
1. Si une notion de l'étage n'a jamais été vue → on la présente (dans l'ordre de la leçon).
2. Si la salle précédente a coûté ≥ 2 erreurs → **salle de rattrapage** : même notion, niveau 1, page du Grimoire relue avec Plume avant l'énigme.
3. Sinon, parmi les notions encore sous le seuil de l'étage (ou toutes si aucune) : 75 % du temps la moins maîtrisée (hors celle de la salle précédente) ; 25 % du temps : tirage pondéré par `(1 − m)² + 0,05`. On évite de répéter la même notion plus de deux fois de suite.

Un joueur sans faute valide une notion en 2 salles (0,25 → 0,45 → 0,70) : environ 18 salles pour tout le donjon, davantage en cas d'erreurs.

**Garde-fous.** Plafond de salles par étage pour éviter l'enlisement ; au-delà, Plume encourage et ouvre la voie. Toutes les erreurs sont journalisées pour l'espace parent et la revue d'après-duel.

**Duel adaptatif.** Temps de base par question : 16 s (noms), 18 s (temps), 20 s (sujets et verbes), 18 s (grand mélange), plus 0,08 s par caractère au-delà de 30 pour laisser le temps de lire. Le temps diminue de 5 % après une réponse très rapide (< 35 % du temps), sans descendre sous 75 % du temps de base, et augmente de 20 % après une erreur (jusqu'à +6 s). L'arène reste un défi de vitesse pur.

---

## 8. Plume, le compagnon

**Rôles.** Narratrice des consignes, professeure bienveillante, mascotte.

**Aide graduée (bouton Plume / touche H)**
1. **Rappel de la règle** : la phrase exacte de la leçon (« Le nom propre désigne quelqu'un ou quelque chose de précis. Il porte toujours une majuscule. »).
2. **Indice ciblé** : un élément correct se met à briller + conseil précis (« Cherche le mot qui dit *quand*… ici, *Demain* ! »).
3. Brillance maintenue sur la cible suivante.

**Explication d'erreur automatique** liée à l'élément touché.
**Relance d'inactivité** : après 25 s sans progrès, Plume propose son aide (sans pénalité).
**Salle de rattrapage** : Plume relit la page du Grimoire avant l'énigme.
**Lecture à voix haute** (synthèse vocale française, désactivable) pour les lecteurs fragiles.

---

## 9. Épreuve finale : le duel contre Zarbor

Accessible seulement quand le niveau est validé (fin du 3ᵉ étage).

**Les 5 pouvoirs = les 5 notions**

| Pouvoir | Élément | Notion | Moyen mnémotechnique |
|---|---|---|---|
| Couronne d'or | Lumière | Nom propre | « Les noms propres portent une couronne : la majuscule. » |
| Bouclier d'argent | Métal | Nom commun | « Le nom commun est un nom de tous les jours, solide et simple. » |
| Pierre ancienne | Terre | Passé | « Les vieilles pierres ont vu le passé. » |
| Souffle du vent | Air | Présent | « On respire *maintenant*. » |
| Flamme future | Feu | Futur | « La fusée s'allume pour partir *plus tard*. » |

**Déroulé**
- **Phase 1 – Les noms** : Zarbor lance des mots (*Moustik*, *un livre*, *paris* privé de sa majuscule…) → Couronne ou Bouclier.
- **Phase 2 – Les temps** : Zarbor parle en phrases → Pierre, Vent ou Flamme.
- **Phase 3 – Sujets et verbes** : Zarbor lance une phrase et demande le sujet, le verbe ou l'infinitif ; l'enfant touche directement le bon mot (« Éclair du Verbe »).
- **Phase 4 – Le Grand Mélange** : toutes les questions alternent, plus vite, phrases sans mot du temps.

5 sorts réussis par phase (6 pour la dernière) vident la barre de vie de Zarbor. L'enfant a 5 cœurs. Défaite = revue des erreurs avec Plume, puis revanche immédiate (pas besoin de refaire le donjon).

**Victoire** : cinématique de rédemption de Zarbor, diplôme de Gardien(ne) du Grimoire, déblocage de l'**Arène**.

---

## 10. Économie, récompenses & rétention

Objectif : motiver la *répétition* (clé de la mémorisation) sans frustration ni manipulation.

| Levier | Mécanisme | Effet recherché |
|---|---|---|
| **Étoiles** | 3 ★ sans erreur ni indice, 2 ★ avec 1 erreur ou indice, 1 ★ sinon | Viser la perfection |
| **Gemmes** | 5 × étoiles + bonus de série | Monnaie de la boutique |
| **Série (flamme)** | Salles parfaites consécutives, bonus croissant | Concentration |
| **XP / niveaux** | 10 XP par étoile ; montée de niveau avec fanfare | Progression visible |
| **Jauge du Sceau** | Se remplit avec la maîtrise de l'étage | Voir son apprentissage avancer |
| **Grimoire** | Cartes-leçons à collectionner, relisibles à tout moment | Collection = fiche de révision |
| **Boutique du Marchand Champi** | Chapeaux pour le héros, accessoires pour Plume | Personnalisation, attachement |
| **Arène** | Duel infini, record personnel | Rejouabilité les jours suivants |
| **Coffres** | Coffre qui s'ouvre à chaque salle résolue | Petite surprise régulière |

**Garde-fous éthiques** : pas de pub, pas d'achat réel, pas de perte de récompense, pas de minuteur dans le donjon (seulement dans le duel, assumé comme un jeu de rapidité).

---

## 11. Direction artistique : heroic fantasy kawaii

**Mots-clés** : donjon pastel, chibi, joues roses, grands yeux brillants, objets « vivants » (vases avec un petit visage), magie scintillante.

**Palette**
- Fond nuit prune `#2b1d3f`, pierre lavande `#b9a7d9`
- Menthe `#7fe0c3` (Plume, réussite), rose bonbon `#ff8fb8` (accent), or `#ffd166` (couronnes, gemmes)
- Couleurs d'étage : catacombes lavande-menthe, tour sable-pêche, labyrinthe rose-violet
- Couleurs des pouvoirs : or, argent-bleu, brun-terre, blanc-ciel, orange-feu

**Personnages** : têtes = 50 % de la hauteur, contour doux, pas de noir pur, ombres en violet.
**Typographie** : *Cherry Bomb One* (titres ronds), *Fredoka* (texte, très lisible pour jeunes lecteurs), corps ≥ 16 px.
**Tout est dessiné en SVG vectoriel** dans le code : net sur tous les écrans, léger, personnalisable (chapeaux).

---

## 12. UI / UX, contrôles, accessibilité

- **Contrôles** : toucher/clic sur une case (déplacement automatique), flèches, ZQSD ou WASD. On interagit en « cognant » l'objet. Touches 1–5 dans le duel.
- **HUD** : étage, jauge du Sceau, gemmes, niveau, série ; boutons Plume (aide), Grimoire, son, voix, menu.
- **Bandeau de consigne** toujours visible, avec bouton « Lire à voix haute ».
- Le libellé de l'objet le plus proche s'affiche en grand en bas de l'écran.
- Accessibilité : grosses cibles (≥ 44 px), contrastes forts, mouvements réduits si le système le demande, voix off.

---

## 13. Audio

Synthé généré en direct (Web Audio) : pas, bris de vase, flamme, couronne, cloche, porte, gemmes, montée de niveau, sorts élémentaires. Sons courts et doux, volume modéré, coupure possible.

---

## 14. Espace parent

Accessible depuis le menu : maîtrise par notion (barres), réussites/erreurs, 15 dernières erreurs avec la bonne réponse, temps de jeu, réinitialisation de la sauvegarde. Permet de cibler les dernières révisions avant le contrôle.

---

## 15. Technique

- HTML/CSS/JavaScript sans dépendance ni build. Ouvrir `index.html` suffit.
- Fichiers : `js/art.js` (sprites SVG), `js/content.js` (banques & générateurs d'énigmes), `js/audio.js`, `js/game.js` (moteur, adaptatif, UI), `js/boss.js` (duel & arène).
- Sauvegarde automatique dans le navigateur (`localStorage`), tolérante à l'absence de stockage.
- Mode debug : `?debug` dans l'URL ajoute des raccourcis (résoudre la salle, aller au boss).

---

# 16. Bible narrative

## 16.1 Le monde : Grimoria

Grimoria est un royaume né des pages d'un livre géant, le **Grand Grimoire**. Chaque habitant est un mot vivant. Deux trésors y maintiennent l'ordre :

- **Les Couronnes de Majuscule** : chaque nom propre (Lisa, Arthur, Moustik, Paris…) porte une petite couronne d'or, sa majuscule, qui dit au monde : « Moi, je suis *unique*. » Les noms communs (une fille, un chat, un livre) n'en ont pas besoin : ils sont les noms de *tout le monde*.
- **Le Grand Sablier du Temps** : ses trois bulbes rangent chaque action à sa place. Le bulbe de **Pierre** garde le *passé* (ce qui a déjà eu lieu), le bulbe de **Vent** souffle le *présent* (ce qui se passe maintenant), le bulbe de **Flamme** brûle vers le *futur* (ce qui se passera plus tard).

## 16.2 L'incident

**Zarbor le Mage-Mélangeur** a raté pour la troisième fois l'examen des Grands Sorciers : il confondait toujours *hier* et *demain* et écrivait « paris » sans majuscule. Vexé, il a brisé le Sablier et volé les Couronnes. Depuis, c'est la pagaille : les gens disent « Demain, je mangeais une pomme hier », la petite lisa a perdu sa majuscule et Moustik ne sait plus s'il est *un chat* ou *Moustik*.

## 16.3 Les personnages

**Le héros / l'héroïne** — Apprenti(e) Gardien(ne) du Grimoire, porte le prénom de la joueuse ou du joueur. Quatre apparences : Chevalière, Magicienne, Chevalier, Magicien. Courageux(se), curieux(se), apprend en faisant.

**Plume** — Bébé dragon couleur menthe, né d'une goutte d'encre tombée du Grimoire. Sa queue se termine par une plume d'écrivain. Enthousiaste, un peu gaffeur, ne dit jamais « c'est nul » mais « on réfléchit ensemble ». Adore les biscuits en forme de lettres.
*Tics de langage* : « Plume de plume ! » (joie), « Pas de panique, on réfléchit ensemble ! » (erreur), « Je sens un indice qui chatouille… » (indice).

**Zarbor le Mage-Mélangeur** — Petit mage rond à grosse moustache en spirale, lunettes rondes, immense chapeau étoilé qui lui tombe sur les yeux. Pas méchant : jaloux et vexé. Rit en « Hé hé hé ! ». Il finit par avouer qu'il n'a jamais compris la leçon parce que personne n'avait pris le temps de la lui expliquer.

**Le Marchand Champi** — Champignon marchand ambulant qui tient boutique dans chaque camp de repos. Parle en vendant : « Un chapeau ? Un chapeau, c'est un nom commun, mais *ton* chapeau, il sera unique ! »

**Les mots-habitants** — Lisa, Arthur et Moustik (de la leçon), Médor le chien, la princesse, le dragon… Ils apparaissent dans les phrases-énigmes.

## 16.4 Les lieux

1. **Les Catacombes des Noms** — Galeries lavande où dorment les noms qui ont perdu leur couronne. Vases bavards, statues qui attendent leur majuscule, torches éteintes.
2. **La Tour du Sablier** — Tour couleur sable couverte de cadrans ; les éclats du Sablier flottent partout. Cloches du temps, autels de Pierre, de Vent et de Flamme.
3. **La Forge des Verbes** — Atelier bleu acier où l'on forge les phrases. Chaque phrase y a un sujet (qui agit) et un verbe (l'action) ; chaque verbe garde son nom de famille, l'infinitif, gravé sur un autel.
4. **Le Labyrinthe Mêle-Tout** — Couloirs roses et violets où Zarbor a tout mélangé : noms, temps, sujets et verbes.
5. **Le Trône de Zarbor** — Salle ronde sous un ciel d'étoiles, où trône le Sablier brisé.

## 16.5 Script des scènes clés

**Prologue (4 vignettes)**
1. « Au royaume de Grimoria, les mots vivaient heureux. Les noms propres portaient fièrement leur couronne : la majuscule. Et le Grand Sablier rangeait chaque action à sa place : passé, présent, futur. »
2. « Mais Zarbor le Mage-Mélangeur brisa le Sablier et vola les couronnes ! — Hé hé hé ! Plus personne ne saura qui est qui… ni quand se passent les choses ! »
3. « Depuis, c'est la pagaille : on dit "Demain, je mangeais hier" et la petite lisa a perdu sa majuscule ! »
4. « Le Grand Grimoire t'a choisi(e), [Prénom]. Avec Plume, descends dans le Donjon des Mots Perdus et rends au royaume ses couronnes et son Sablier ! »

**Étage 1** — Plume : « Ici dorment les noms qui ont oublié qui ils sont. Rappelons-leur ! Un nom, c'est un mot qui désigne une personne, un animal ou une chose. »
**Étage 2** — Plume : « Les éclats du Sablier sont partout ! Passé, présent, futur… tout est mélangé. On remet de l'ordre ? »
**Étage 3** — Plume : « Ça chauffe ! Voici la Forge des Verbes. Chaque phrase a un sujet, qui fait l'action, et un verbe, l'action. Et chaque verbe a un nom de famille : son infinitif. Je pars → partir ! »
**Étage 4** — Plume : « Le Labyrinthe Mêle-Tout ! Zarbor a tout mélangé ici. Montre-lui tout ce que tu sais ! »
**Porte du Sceau** — Plume : « Le Sceau brille… tu es prêt(e) ! Zarbor nous attend. »

**Duel**
- Zarbor : « Hé hé hé ! Tu crois connaître tes noms ? Pare donc ceci ! »
- Phase 2 : « Grrr… Et le temps ? Hier, demain, tout ça, c'est pareil ! »
- Phase 3 : « Hmpf ! Et mes phrases ? Tu sauras dire QUI fait l'action, et QUELLE est l'action ? »
- Phase 4 : « Assez ! Le Grand Mélange ! »
- Victoire : Zarbor : « Snif… En fait… je n'ai jamais compris la différence… » Héros : « Je vais t'expliquer ! » Zarbor : « Alors… *plus tard*, je serai un gentil mage ! … C'est du futur, ça ? » Plume : « Plume de plume ! C'est du futur ! »

**Épilogue** — Le Sablier se reforme, les couronnes retournent sur les noms propres, Zarbor devient l'apprenti de Plume. « Et toi, Gardien(ne) du Grimoire, tu pourras revenir t'entraîner dans l'Arène quand tu veux. »

## 16.6 Ton & règles d'écriture

- Phrases courtes (≤ 15 mots), vocabulaire de CE1, tutoiement.
- Toujours positif ; l'erreur est expliquée, jamais moquée.
- Les exemples de la leçon (Lisa, Arthur, Moustik, Cap Maths, calèche, voiture, soucoupe volante) reviennent souvent : l'enfant les retrouvera au contrôle.
- Humour doux : Zarbor rate ses sorts, Plume trébuche sur sa queue.

---

# 17. Annexes

## 17.1 Glossaire mnémotechnique (affiché dans le Grimoire)

- **Nom** : désigne une personne, un animal ou une chose.
- **Nom commun** : nom général, *pas* de majuscule — *une fille, un garçon, un livre, un chat*.
- **Nom propre** : désigne quelqu'un ou quelque chose de précis, *toujours* une majuscule — *Lisa, Arthur, Cap Maths, Moustik*. 👑
- **Passé** : l'action a déjà eu lieu — *Hier, Auparavant, Jadis, Il y a longtemps, Le mois dernier, Autrefois*. 🪨
- **Présent** : l'action se passe maintenant — *Maintenant, Pour l'instant, Immédiatement, En ce moment, Aujourd'hui*. 🌬️
- **Futur** : l'action se passera plus tard — *Bientôt, L'année prochaine, Demain, Plus tard, Dans un jour*. 🔥
- **Le verbe** change avec le temps — *on voyageait / on roule / on voyagera*.
- **Le sujet** : QUI fait l'action — « Qui est-ce qui chante ? Lisa. »
- **Le verbe** : l'action ; il change avec le sujet — *je chante, nous chantons*. *Ne … pas* l'encadre.
- **L'infinitif** : le nom du verbe (« il faut … ») — *je pars → partir, nous sommes → être*.

## 17.2 Exemples de contenus

- V/F : « Tous les noms commencent par une majuscule. » → **Faux**.
- Phrase-leçon : « Arthur et Lisa comptent des cubes. Ils jouent sur le tapis de la chambre. Mais leur chat, qui s'appelle Moustik, renverse tout ! » → propres : Arthur, Lisa, Moustik ; communs : cubes, tapis, chambre, chat.
- Porte du temps : « Bientôt, on voyagera en soucoupe volante. » → **Futur**.
- Porte du verbe : « Autrefois, on voyageait en calèche. » → **voyageait**.

## 17.3 Indicateurs de réussite (playtest)

- 90 % des salles de niveau 1 réussies sans indice après la page du Grimoire.
- Erreurs par salle en baisse entre le 1ᵉʳ et le 3ᵉ passage sur une notion.
- L'enfant demande à rejouer l'Arène le lendemain.
