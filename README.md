# Memory

Un jeu de memory en JavaScript : retrouvez les huit paires d'images en retournant les cartes deux par deux.

## Lancer le jeu

Aucune installation n'est nécessaire. Ouvrez simplement `index.html` dans un navigateur récent.

## Règles

- Retournez deux cartes pour trouver une paire. Les cartes correspondantes restent visibles.
- Les cartes différentes se retournent après un court délai ; les clics sont bloqués pendant ce temps.
- Le chronomètre démarre à la première carte. Le nombre de coups, le dernier temps et le meilleur temps sont affichés.
- La fonction `solveGame()` de `script.js` permet de terminer automatiquement sans modifier le record.
- Utilisez « Nouvelle partie » pour mélanger et recommencer.
- Le jeu se joue à la souris ou au clavier.

## Tests

Lancez les tests avec `node --test` dans un environnement où `jsdom` est disponible.
Voir [MODIFICATIONS.md](./MODIFICATIONS.md) pour le détail des changements et leur justification.

## Fichiers

- `index.html` : structure de la page.
- `style.css` : styles adaptatifs et états visuels.
- `script.js` : mélange des cartes, déroulement de la partie et chronomètre.
- `test/` : tests du jeu.
- `img/` : images utilisées pour former les paires.
