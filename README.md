# Grimoria — Le Donjon des Mots Perdus

Dungeon crawler éducatif heroic fantasy kawaii pour réviser trois leçons de CE1/CE2 :
**nom commun / nom propre**, **passé, présent, futur** et **sujet, verbe, infinitif**.

Chaque salle du donjon est une énigme tirée de la leçon (briser les vases qui disent faux, couronner les noms propres, allumer les torches des noms, passer par la porte du bon temps, sonner les cloches dans l'ordre…). Plume, un bébé dragon, explique les règles, corrige chaque erreur et donne des indices. La difficulté s'adapte aux réussites et aux erreurs. À la fin, un duel de rapidité contre le mage Zarbor : chaque notion devient un pouvoir (Couronne, Bouclier, Pierre, Vent, Flamme), et les questions sur le sujet, le verbe et l'infinitif se répondent en touchant le bon mot.

## Jouer

Ouvrir `index.html` dans un navigateur (PC, tablette, téléphone en paysage). Aucune installation.

- Déplacement : toucher/cliquer une case, ou flèches / ZQSD / WASD. On agit en avançant sur un objet.
- `H` : aide de Plume · `Échap` : menu · `1` à `5` : pouvoirs pendant le duel.
- La progression est sauvegardée dans le navigateur. L'**Espace parent** (menu ou écran titre) montre la maîtrise de chaque notion et les dernières erreurs.

## Documentation

- [`docs/GDD.md`](docs/GDD.md) : Game Design Document complet et bible narrative.

## Structure

| Fichier | Rôle |
|---|---|
| `index.html`, `css/style.css` | Structure et style |
| `js/art.js` | Tous les sprites (SVG vectoriel) |
| `js/content.js` | Banques de mots, phrases et générateurs d'énigmes |
| `js/audio.js` | Sons synthétisés et lecture à voix haute |
| `js/game.js` | Moteur du donjon, système adaptatif, interface |
| `js/boss.js` | Duel contre Zarbor et Arène |

Mode test : ajouter `?debug` à l'URL (`N` résout la salle, `B` va au duel).
