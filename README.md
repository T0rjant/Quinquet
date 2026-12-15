<p align="center">
  <img src="docs/banner.svg" alt="Quinquet, une petite lampe mascotte aux grands yeux : garde un œil sur tes limites Claude Code" width="100%">
</p>

<p align="center"><b>by <a href="https://github.com/T0rjant">Torjant</a></b></p>

<p align="center">
  <b>Tes limites Claude Code bien en vue, une mascotte qui veille, sept thèmes et des raccourcis en un clic. Gratuit, sans pistage.</b><br>
  <i>Your Claude Code limits in plain sight, a mascot that keeps watch, seven themes and one-click shortcuts. Free, no tracking.</i>
</p>

<p align="center">
  <a href="https://github.com/T0rjant/Quinquet/releases/latest"><img src="https://img.shields.io/github/v/release/T0rjant/Quinquet?label=version&color=e5a740" alt="Version"></a>
  <a href="https://github.com/T0rjant/Quinquet/actions/workflows/checks.yml"><img src="https://github.com/T0rjant/Quinquet/actions/workflows/checks.yml/badge.svg" alt="Vérifications"></a>
  <img src="https://img.shields.io/badge/Claude%20Code-plugin-d97757" alt="Plugin Claude Code">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-GPL--3.0-e5a740" alt="Licence GPL-3.0"></a>
  <img src="https://img.shields.io/badge/pistage-aucun-2fd18b" alt="Aucun pistage">
  <img src="https://img.shields.io/badge/r%C3%A9seau-aucun-2fd18b" alt="Aucun accès réseau">
</p>

**Quinquet** est un plugin pour Claude Code créé par [**T0rjant**](https://github.com/T0rjant). J'en avais marre de la petite barre d'utilisation, trop discrète et trop basique. Quinquet met l'essentiel juste sous la conversation, en grand : ce qu'il reste de ton forfait, quand il se réinitialise, où en est le contexte. Tout se règle à la souris, sans commande à retenir. Il est **gratuit, libre et open source**, sans compte et sans pistage.

> Un *quinquet*, c'est une vieille lampe à huile, et « ouvrir ses quinquets », c'est ouvrir les yeux. La mascotte est une petite lampe qui garde un œil sur tes limites pour toi.

<p align="center"><a href="#installer">Installer</a> · <a href="#fonctions">Fonctions</a> · <a href="#sécurité-et-vie-privée">Sécurité</a> · <a href="#in-english">English</a></p>

<p align="center">
  <img src="docs/band.svg" alt="La bande Quinquet : les grandes jauges des limites 5 h et hebdo et du contexte, le coût, le cache et la durée de session, les raccourcis et les réglages. À droite, hors de la bande, la mascotte Quinquet dans sa petite bulle, tournée vers la bande" width="100%">
</p>

## Installer

Ça prend 2 minutes. Il te faut juste l'**app Claude** sur ton ordinateur (Mac ou Windows), avec son onglet **Code**.

### La méthode la plus simple : demande-le à Claude

1. Ouvre l'app **Claude** et clique sur l'onglet **Code**.
2. Ouvre une conversation, n'importe laquelle.
3. Copie cette phrase, colle-la dans la barre de saisie et envoie-la :

   ```
   Installe le plugin Quinquet avec cette commande : claude plugin install quinquet --marketplace T0rjant/Quinquet
   ```

4. Claude te demande s'il peut lancer la commande : accepte.
5. Quand c'est fini, tape `/reload-plugins` puis Entrée. Tu peux aussi simplement ouvrir une nouvelle conversation.
6. C'est tout : la bande Quinquet apparaît juste au-dessus de la barre de saisie, avec la mascotte dans sa petite bulle, juste à droite.

### Les autres méthodes

- **Dans une conversation**, tape cette commande puis Entrée :

  ```
  /plugin install quinquet --marketplace T0rjant/Quinquet
  ```

- **Dans un terminal :**

  ```bash
  claude plugin install quinquet --marketplace T0rjant/Quinquet
  ```

Il faut Claude Code 2.1.275 ou plus récent. L'app Claude se met à jour toute seule.

### Tes premiers pas

1. **Regarde la bande.** Tes limites 5 h et hebdo apparaissent avec la première réponse de Claude. Passe la souris sur un chiffre pour avoir son explication.
2. **Clique sur Réglages** (ou appuie sur `r`). Tout se fait en cliquant.
3. **Choisis un thème.** Au départ, Quinquet garde le look d'origine de l'app : à toi d'essayer Dev, Néon, Glacier...
4. **Enregistre ta config.** En haut des réglages, dans **Mes profils**, clique sur **Enregistrer**. Mets-le **par défaut** et toutes tes conversations démarrent avec.

### Mettre à jour ou désinstaller

Demande-le à Claude (« Mets à jour le plugin Quinquet », « Désinstalle le plugin Quinquet »), ou dans un terminal :

```bash
claude plugin update quinquet@quinquet
```

```bash
claude plugin uninstall quinquet@quinquet
```

### Rien ne s'affiche ?

- Tape `/reload-plugins`, ou ouvre une nouvelle conversation.
- Tu as masqué la bande ? Clique sur le petit bouton **Quinquet › afficher**, ou tape `/quinquet on`.
- Ça ne marche toujours pas ? Ouvre une [issue](../../issues) avec ta version de Claude Code (`claude --version`).

## Fonctions

| Partie | Ce que ça fait |
| --- | --- |
| Mascotte | Quinquet a sa petite bulle à lui, juste à droite de la bande, hors du cadre des chiffres, et tournée vers elle. Sa flamme et sa tête changent avec ton utilisation, et il te dit en un mot où tu en es |
| Limites | Limite 5 h et limite hebdo : jauge, pourcentage et heure de réinitialisation, visibles sans cliquer |
| Contexte | Jauge qui change de couleur **et** de mot (large, se remplit, presque plein). Un bouton **Compacter** apparaît dès 70 % |
| Petits chiffres | Coût estimé, cache, durée de la session. Une explication en clair au survol |
| Raccourcis | Continuer, Plus simple, Résumer, Vérifier, Faire un plan, Lancer les tests, Copier la réponse. Ils écrivent dans la barre **sans envoyer** |
| Favoris | Écris un prompt une fois, il devient un bouton (8 au maximum) |
| Git | Ta branche, les fichiers à valider, les commits à pousser |
| Disposition | **Chaque module se déplace** : à gauche, à droite, sur la ligne du dessus ou du dessous. Retire ce qui ne te sert pas, remets-le en un clic depuis « Retirés » |
| Profils | Enregistre ta config (« Profil 1 » ou le nom de ton choix), recharge-la en un clic, mets-en une par défaut |
| Synchro | Un changement fait dans une conversation arrive dans les autres en moins de 30 secondes |
| Alertes | Une notification, une seule fois : contexte à 80 %, limite à 90 %, cache qui va expirer |
| Clic droit | Sur du texte : Expliquer, Traduire, Citer. Sur du code : Expliquer ce code |
| Clavier | `1` à `9` raccourcis · `c` compacter · `y` copier · `t` thème suivant · `r` réglages |

### La mascotte

<p align="center">
  <img src="docs/moods.svg" alt="Les quatre humeurs de Quinquet : en attente, tout roule sous 60 %, ça chauffe entre 60 et 85 %, doucement au-delà de 85 %" width="100%">
</p>

Quinquet surveille d'abord tes limites, puis le contexte. Sa flamme devient orange dès 60 % et rouge dès 85 %, et il cligne des yeux de temps en temps. Il parle depuis une petite bulle à lui, juste à droite de la bande, en dehors du cadre des chiffres, sa pointe tournée vers elle. À cet endroit, l'app n'affiche pas d'image : la lampe y est redessinée en petits blocs de couleur, à partir du même dessin. Dans **Réglages > Mascotte**, tu peux aussi la mettre **dans la bande, en haut à droite**, avec son dessin d'origine et sa phrase complète, ou la **masquer**.

### Mets chaque module où tu veux

Ouvre **Réglages**, puis la partie **Disposition**. Chaque ligne de la bande y est listée avec ses modules : limite 5 h, limite hebdo, contexte, coût, cache, session, raccourcis, favoris, Git, et les boutons Thème et réglages.

1. Clique sur un module : il s'allume, dans la liste et dans la bande.
2. Utilise **◀ Avant** et **Après ▶** pour le décaler sur sa ligne, **▲ Ligne du dessus** et **▼ Ligne du dessous** pour le changer de ligne (une nouvelle ligne s'ouvre en haut ou en bas si besoin).
3. **Retirer de la bande** le range dans **Retirés**. Un clic sur **+ Cache** (par exemple) le remet à sa place.
4. **Disposition d'origine** remet tout comme au premier jour.

Ta disposition est gardée pour les prochaines sessions et rangée dans tes profils. Seuls les boutons Thème et réglages ne se retirent pas, pour que tu aies toujours un chemin vers les réglages.

### Sept thèmes

<p align="center">
  <img src="docs/themes.svg" alt="Les sept thèmes côte à côte : Dev, Encre, Néon, Sauge, Ambre, Glacier et Focus" width="100%">
</p>

| Thème | Ambiance |
| --- | --- |
| **Dev** | graphite et vert menthe, grille de points, tes messages en police de code |
| **Encre** | papier crème le jour, bleu nuit le soir, serif pour lire longtemps |
| **Néon** | nuit violette, horizon animé, bulles lumineuses |
| **Sauge** | vert doux et calme, bulles très arrondies |
| **Ambre** | vieux terminal ambre, tout en monospace, lignes de balayage |
| **Glacier** | bleu froid, cartes nettes, dégradé |
| **Focus** | noir et blanc à fort contraste, zéro décor |

Chaque thème règle les couleurs, les polices, la forme des messages, un fond et de petits sons. La taille du texte se règle en trois crans : petit, normal ou grand.

## Sécurité et vie privée

Quinquet sert juste à rendre Claude Code plus agréable. Il ne prend rien.

- **Aucun accès réseau.** Le code n'appelle jamais internet, une API ou un serveur. Une vérification automatique le contrôle à chaque modification du code.
- **Aucun pistage.** Pas de compte, pas de statistiques, pas de télémétrie.
- **Tes données restent chez toi.** Réglages, profils et favoris sont rangés dans le stockage local des plugins de Claude Code, sur ton ordinateur.
- **Git en lecture seule.** Les seuls programmes lancés sont trois commandes Git qui ne font que lire (`git rev-parse`, `git status`, `git rev-list`). Les boutons Commit et Pousser écrivent seulement une suggestion dans ta barre de saisie.
- **Rien n'est envoyé à ta place.** Les raccourcis remplissent la barre de saisie et n'appuient jamais sur Entrée.
- **Le coût est une estimation** calculée sur ton ordinateur avec les prix publics. Ce n'est pas ta facture.
- **Un code lisible.** Environ 2 200 lignes de TypeScript, sans dépendance ni compilation. Tout est dans [`hooks/`](hooks).

Les détails sont dans [SECURITY.md](SECURITY.md) et [PRIVACY.md](PRIVACY.md).

## Commandes (pour qui préfère taper)

```
/quinquet                              ouvre les réglages
/quinquet <thème>                      ex. /quinquet glacier
/quinquet suivant | aucun              thème suivant | look d'origine de l'app
/quinquet taille petit|normal|grand
/quinquet jauge natif|blocs|fin|points|carres
/quinquet on | masquer                 affiche ou masque la bande
/quinquet bande complet|compact|masque
/quinquet favori <texte>               ajoute un prompt favori
/quinquet profil <nom>                 charge un profil
/quinquet profil sauver <nom>          enregistre tes réglages actuels
/quinquet profil supprimer <nom>
/quinquet profil defaut <nom>          chaque conversation démarre avec ce profil
/quinquet reset                        tout remettre par défaut
```

## Structure

```
.claude-plugin/   manifeste, catalogue d'installation, icône
hooks/            le plugin : register.tsx (branchements), band.tsx (la bande),
                  mascot.ts (la mascotte), layout.ts (la disposition),
                  state.ts (réglages et profils),
                  themes.ts (les thèmes), format.ts, actions.ts, look.ts
types/            types de l'état
tests/            tests (claude plugin test .)
docs/             bannière, logo, illustrations
```

## Feuille de route

- Interface en anglais
- Rythme d'utilisation : « à ce rythme, tu atteins 100 % vers 23 h »
- Une astuce du jour en cliquant sur la mascotte

Les idées sont bienvenues dans les [Issues](../../issues).

## Contribuer

Lis [CONTRIBUTING.md](CONTRIBUTING.md). En bref : aucun accès réseau, aucune action envoyée à la place de l'utilisateur, et `claude plugin test .` doit passer. Merci de respecter le [code de conduite](CODE_OF_CONDUCT.md).

## Créateur

Quinquet est conçu et maintenu par [**T0rjant**](https://github.com/T0rjant). Les contributions sont les bienvenues, voir ci-dessus.

## Licence

© 2026 T0rjant. Le code est sous [GNU GPL v3](LICENSE). Tu peux l'utiliser, l'étudier, le modifier et le redistribuer, à condition de garder la même licence et de publier tes modifications. Le nom et la mascotte sont décrits dans [TRADEMARK.md](TRADEMARK.md), et les mentions sont dans [NOTICE](NOTICE).

Quinquet est un projet indépendant. Il n'est ni créé, ni approuvé, ni soutenu par Anthropic. Claude et Claude Code sont des marques d'Anthropic.

---

### In English

**Quinquet** is a free, open-source plugin for Claude Code by [**T0rjant**](https://github.com/T0rjant). It shows what matters under the conversation, big and readable:

- your **5-hour and weekly limits**, each with a gauge, a percentage and the reset time;
- the **context**, with a Compact button from 70 %, plus the cost, cache and session time;
- **Quinquet**, a little lamp mascot in a small speech bubble of its own, right of the band, whose flame and face react to your usage;
- a **layout you choose**: move every module left, right, up or down a row, take it off the band and put it back in one click;
- **seven themes**, saved **profiles** with a default one, **one-click shortcuts**, favourite prompts, Git status, gentle alerts and right-click helpers.

**Install in two minutes.** Open the Claude app, go to the **Code** tab, open any conversation and send:

```
Install the Quinquet plugin with this command: claude plugin install quinquet --marketplace T0rjant/Quinquet
```

Accept when Claude asks to run it, then type `/reload-plugins`. You can also type `/plugin install quinquet --marketplace T0rjant/Quinquet` in a conversation, or run `claude plugin install quinquet --marketplace T0rjant/Quinquet` in a terminal. Claude Code 2.1.275 or later is required.

**Private by design.** No network access, no tracking and no account. Your data stays on your computer. The only programs it runs are three read-only Git commands. See [SECURITY.md](SECURITY.md) and [PRIVACY.md](PRIVACY.md).

The interface is in French for now, and an English interface is on the roadmap. © 2026 T0rjant, licensed under GPL-3.0. Quinquet is an independent project, not affiliated with or endorsed by Anthropic.

<sub>Keywords: Claude Code plugin, Claude Code theme, Claude Code usage limits, 5-hour limit, weekly limit, rate limit tracker, context window, token usage, status bar, dashboard, mascot, productivity, prompt shortcuts, Claude desktop app customization, plugin Claude Code français.</sub>
