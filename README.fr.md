<p align="center">
  <img src="assets/banner.svg" alt="Quinquet, une petite lampe mascotte aux grands yeux, à côté du texte : Garde un œil sur tes limites Claude Code" width="100%">
</p>

<p align="center">
  <b>Tes limites 5 h et hebdo bien en vue, une mascotte qui y réagit, sept thèmes et des raccourcis en un clic pour Claude Code.</b><br>
  Réalisé par <a href="https://github.com/T0rjant">T0rjant</a> ·
  <a href="README.md">Read in English</a> ·
  <a href="#installation">Installation</a> ·
  <a href="#vie-privée-et-sécurité">Vie privée et sécurité</a>
</p>

---

La barre d'utilisation de Claude Code est petite et passe facilement inaperçue. **Quinquet** met l'essentiel sous la conversation, en grand et lisible. Tu vois ce qu'il reste de ton forfait, quand il se réinitialise et où en est le contexte, sans ouvrir de menu. Tout se règle à la souris, aucune commande à retenir.

> Un *quinquet*, c'est une vieille lampe à huile, et « ouvrir ses quinquets », c'est ouvrir les yeux. La mascotte est une petite lampe qui garde un œil sur tes limites pour toi.

## Ce que tu as

<p align="center">
  <img src="assets/band.svg" alt="La bande Quinquet : grandes jauges pour la limite 5 h, la limite hebdo et le contexte, puis le coût, le cache et la durée de session, la mascotte, les raccourcis et les réglages" width="100%">
</p>

- **Les limites en premier.** Les limites 5 h et hebdo ont chacune une jauge, un pourcentage et l'heure de réinitialisation, visibles sans cliquer.
- **Une mascotte qui réagit.** La flamme et la tête de Quinquet changent avec ton utilisation, et il te le dit en une phrase.
- **Le contexte d'un coup d'œil.** La jauge change de couleur *et* de mot (large, se remplit, presque plein), et un bouton **Compacter** apparaît dès 70 %.
- **Coût, cache et durée de session** en petites pastilles. Passe la souris sur une pastille pour avoir son explication en clair.
- **Des raccourcis en un clic.** Continuer, Plus simple, Résumer, Vérifier, Faire un plan, Lancer les tests, Copier la réponse. Ils écrivent dans la barre de saisie *sans envoyer* : tu gardes la main.
- **Tes prompts favoris.** Tu écris un prompt une fois, il devient un bouton (8 au maximum).
- **Git d'un coup d'œil.** Ta branche, les fichiers à valider et les commits à pousser.
- **Tes profils.** Enregistre ta config sous « Profil 1 », ou sous le nom de ton choix, et recharge-la en un clic. Mets-en un **par défaut** et toutes tes sessions démarrent avec.
- **Synchronisé partout.** Un changement fait dans une session arrive dans tes autres sessions ouvertes en moins de 30 secondes.
- **Des alertes discrètes.** Une notification une seule fois quand le contexte atteint 80 %, quand une limite atteint 90 % ou quand le cache va expirer.
- **Un clic droit utile.** Sur du texte sélectionné : Expliquer, Traduire, Citer. Sur du code : Expliquer ce code.
- **Le clavier.** `1` à `9` pour les raccourcis, `c` pour compacter, `y` pour copier, `t` pour le thème suivant, `r` pour les réglages.

## La mascotte

<p align="center">
  <img src="assets/moods.svg" alt="Les quatre humeurs de Quinquet : en attente, tout roule sous 60 %, ça chauffe entre 60 et 85 %, doucement au-delà de 85 %" width="100%">
</p>

Quinquet est tout en haut de la bande. Il surveille d'abord tes limites, puis le contexte. Sa flamme devient orange dès 60 % et rouge dès 85 %, et il cligne des yeux de temps en temps. Tu peux le masquer dans Réglages > Afficher > Mascotte.

## Sept thèmes

<p align="center">
  <img src="assets/themes.svg" alt="Les sept thèmes côte à côte : Dev, Encre, Néon, Sauge, Ambre, Glacier et Focus" width="100%">
</p>

| Thème | Ambiance |
|---|---|
| **Dev** | graphite et vert menthe, grille de points, tes messages en police de code |
| **Encre** | papier crème le jour, bleu nuit le soir, serif pour lire longtemps |
| **Néon** | nuit violette, horizon animé, bulles lumineuses |
| **Sauge** | vert doux et calme, bulles très arrondies |
| **Ambre** | vieux terminal ambre, tout en monospace, lignes de balayage |
| **Glacier** | bleu froid, cartes nettes, dégradé |
| **Focus** | noir et blanc à fort contraste, zéro décor |

Chaque thème règle les couleurs, les polices, la forme des messages, un fond et de petits sons. La taille du texte se règle en trois crans : petit, normal ou grand. Quinquet démarre avec **le thème d'origine de l'app**, pour que tu découvres le reste à ton rythme.

## Installation

Il te faut l'app de bureau Claude Code, ou Claude Code dans un terminal, en version 2.1.275 ou plus récente.

Tape ceci dans Claude Code :

```
/plugin install quinquet --marketplace T0rjant/quinquet
```

Ou depuis un terminal :

```bash
claude plugin marketplace add T0rjant/quinquet
```

```bash
claude plugin install quinquet@quinquet
```

Ensuite, ouvre une nouvelle session, ou tape `/reload-plugins` dans une session ouverte. Clique sur **Réglages** dans la bande, ou tape `/quinquet`, pour tout régler.

Mettre à jour : `claude plugin update quinquet@quinquet`. Désinstaller : `claude plugin uninstall quinquet@quinquet`.

## Vie privée et sécurité

Quinquet sert juste à rendre Claude Code plus agréable. Il ne prend rien.

- **Aucun accès réseau.** Le code n'appelle jamais internet, une API ou un serveur. Pas de statistiques, pas de pistage, pas de télémétrie.
- **Tes données restent sur ton ordinateur.** Réglages, profils et favoris sont rangés dans le stockage local des plugins de Claude Code. Rien ne quitte ta machine.
- **Git en lecture seule.** Les seuls programmes que Quinquet lance sont trois commandes Git qui ne font que lire : `git rev-parse`, `git status` et `git rev-list`. Les boutons Commit et Pousser écrivent seulement une suggestion dans ta barre de saisie. Rien ne s'exécute tant que tu ne l'envoies pas toi-même.
- **Rien n'est envoyé à ta place.** Les raccourcis remplissent la barre de saisie et n'appuient jamais sur Entrée.
- **Le coût est une estimation.** Il est calculé sur ton ordinateur avec les prix publics. Ce n'est pas ta facture.
- **Un code lisible.** Environ 2 200 lignes de TypeScript, sans dépendance ni compilation. Tout est dans [`hooks/`](hooks).

Pour signaler un problème, voir [SECURITY.md](SECURITY.md).

## Commandes, pour qui préfère taper

```
/quinquet                              ouvre les réglages
/quinquet <thème>                      ex. /quinquet glacier
/quinquet suivant | aucun              thème suivant | thème d'origine de l'app
/quinquet taille petit|normal|grand
/quinquet jauge natif|blocs|fin|points|carres
/quinquet on | masquer                 affiche ou masque la bande
/quinquet bande complet|compact|masque
/quinquet favori <texte>               ajoute un prompt favori
/quinquet profil <nom>                 charge un profil
/quinquet profil sauver <nom>          enregistre tes réglages actuels
/quinquet profil supprimer <nom>
/quinquet profil defaut <nom>          chaque session démarre avec ce profil
/quinquet reset                        tout remettre par défaut
```

## Contribuer

Les issues et les pull requests sont les bienvenues. Avant d'ouvrir une pull request :

```bash
claude plugin validate .
```

```bash
claude plugin test .
```

Quinquet est un projet communautaire indépendant. Il n'est ni créé, ni approuvé, ni soutenu par Anthropic. « Claude » et « Claude Code » sont des marques d'Anthropic.

## Licence

[MIT](LICENSE) © [T0rjant](https://github.com/T0rjant)
