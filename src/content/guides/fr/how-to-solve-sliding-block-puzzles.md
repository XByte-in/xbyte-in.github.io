# Comment résoudre les puzzles de blocs à glisser

Un puzzle de blocs à glisser n'a qu'un but : faire sortir le bloc rouge. Les autres barres gênent, et chacune ne glisse que dans le sens de sa longueur. Le plus rapide est de raisonner à rebours depuis la sortie, au lieu de déplacer des barres au hasard.

## Raisonne à rebours depuis la sortie

1. Regarde les cases entre le bloc rouge et la sortie. Quelles barres les occupent ?
2. Prends la première de ces barres. Dans quel sens peut-elle bouger pour dégager la ligne du bloc rouge, et de combien de cases a-t-elle besoin ?
3. Si quelque chose bloque cette barre, pose-toi la même question pour ce qui la bloque.
4. Continue jusqu'à une barre qui peut bouger tout de suite. C'est ton premier coup.

Joue ensuite la chaîne dans l'ordre. Chaque coup fait de la place pour le suivant, et le bloc rouge part en dernier.

## Des astuces pour jouer moins de coups

- **Regarde dans les deux sens.** Une barre sur la ligne du bloc rouge peut souvent partir vers le haut ou vers le bas. Le côté qui demande le moins de place est souvent le plus court, mais pas toujours.
- **Attention aux longues barres.** Sur une petite grille, une barre verticale de trois n'a souvent qu'une seule place qui laisse la ligne de sortie libre. Trouve-la et organise le reste autour.
- **Garde les cases vides ensemble.** Deux cases libres côte à côte valent mieux que deux cases séparées, car une barre plus longue peut s'en servir.
- **Déplace une barre une seule fois, jusqu'au bout.** Glisser une barre de deux cases d'un trait compte pour un coup. En deux fois, cela fait deux coups.
- **Ne défais pas ce que tu as fait.** Si tu remets une barre à sa place, arrête-toi et cherche la barre qui t'a échappé.

## Quand tu es bloqué

Recommence et change ton premier coup. Une erreur fréquente est de remplir le seul espace dont une autre barre avait besoin. Demande-toi aussi quelles barres n'ont pas bougé du tout : l'une d'elles est souvent la clé.

## Les barres spéciales de Block Unblock

Dans le mode UnBlock de [Block Unblock](/games/block-unblock/), les mondes suivants ajoutent deux sortes de barres :

- **Les barres de glace** glissent jusqu'à ce que quelque chose les arrête : place donc d'abord ce qui va les arrêter.
- **Les barres de pierre** ne bougent jamais. Considère-les comme une partie du mur et contourne-les.

Le jeu indique le plus petit nombre de coups possible pour chaque niveau. Fais aussi bien pour gagner les trois étoiles. S'il y a un ou deux coups de trop, cherche une barre que tu as déplacée deux fois.
