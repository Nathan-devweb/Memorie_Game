# Modifications du jeu Memory

Cette note présente les changements apportés au jeu et les raisons de ces choix.

## Interface et performances

- **Nouvelle présentation responsive** (`index.html`, `style.css`) : l'ancienne page a été remplacée par une interface plus lisible, avec un panneau de jeu compact, des statistiques regroupées et une grille qui s'adapte aux petits écrans.
- **Suppression des polices chargées depuis Google Fonts** : le jeu n'envoie plus de requête à un service externe pour afficher ses textes. Les polices système accélèrent l'affichage, permettent de jouer hors ligne et évitent une dépendance réseau.
- **Réduction des animations selon les préférences du système** : les utilisateurs ayant activé la réduction des animations sont respectés.
- **Images fiables et décorations CSS** : les images locales sont chargées dès le départ pour qu'elles soient toujours prêtes au retournement des cartes ; les dos des cartes sont dessinés en CSS. Les huit images pèsent environ 360 Ko au total.
- **Respect du format original des images** : les huit fichiers sont des portraits d'environ 338–736 × 600–1436 px. Les images utilisent `object-fit: contain` au lieu d'être recadrées ; elles restent entières et leur ratio naturel est conservé.
- **Affichage adaptatif sans défilement** : le plateau s'ajuste à la hauteur disponible et les cartes gardent leur format portrait.

## Fiabilité du jeu

- **Gestion des cartes centralisée** (`script.js`) : les cartes sont créées dans une seule fonction et les clics sont traités par le plateau. Cela remplace les écouteurs individuels qui étaient attachés à chaque carte.
- **Protection contre les clics pendant une paire incorrecte** : le plateau est verrouillé pendant le délai de fermeture. On ne peut donc pas retourner une troisième carte ni interrompre la vérification en cours.
- **Compteur de coups et progression** : un coup compte une sélection de deux cartes ; les paires trouvées restent retournées.
- **Résolution automatique** : la fonction `solveGame()` retourne toutes les paires restantes et n'améliore pas le record d'une partie assistée.
- **Chronomètre à démarrage différé** : il démarre à la première carte et s'arrête à la fin de la partie ou lors d'une nouvelle partie.
- **Résultats cohérents** : le dernier temps et le meilleur temps de la session sont mis à jour uniquement lorsqu'une partie est terminée. Une nouvelle partie conserve ces résultats.
- **Commande de nouvelle partie** : le plateau est remélangé et les statistiques de partie sont réinitialisées sans perdre le record.

## Accessibilité

- Les cartes et la commande de redémarrage sont de vrais boutons : ils sont utilisables au clavier.
- Les cartes exposent leur état (« cachée », « révélée » ou « paire trouvée ») aux technologies d'assistance.
- Les messages de progression sont annoncés avec une région `aria-live`, et les commandes disposent d'un indicateur de focus visible.

## Vérification

Des tests automatisés couvrent la création des 16 cartes et leurs paires, le premier clic, la détection des paires, la fermeture des cartes différentes, la résolution automatique et le redémarrage.

```powershell
node --test
```

Les tests nécessitent `jsdom` dans l'environnement Node. Le jeu reste utilisable directement en ouvrant `index.html` dans un navigateur, sans installation ni backend.
