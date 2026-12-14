# Sécurité

## Signaler une faille

Merci de **ne pas** ouvrir d'issue publique pour une faille. Utilise l'onglet **Security > Report a vulnerability** du dépôt GitHub (signalement privé). Décris :

- la version de Quinquet et de Claude Code (`claude --version`) ;
- les étapes pour reproduire ;
- l'impact (donnée envoyée, commande lancée sans accord, texte envoyé à la place de l'utilisateur...).

Une réponse est visée sous 7 jours. Le correctif est publié dans une nouvelle version, puis la faille est rendue publique avec ton accord et une mention dans les notes de version.

## Versions suivies

Seule la dernière version publiée reçoit des correctifs.

## Ce qui compte comme une faille

- Quinquet envoie une donnée hors de l'ordinateur, de quelque façon que ce soit.
- Quinquet lance un programme autre que les trois commandes Git en lecture seule listées ci-dessous.
- Un bouton envoie un message à Claude sans que l'utilisateur appuie lui-même sur Entrée.
- Un texte venu de la conversation (une réponse, une sélection) déclenche une action.

## Principes de conception

| Risque | Protection |
| --- | --- |
| Fuite de données | Aucun appel réseau dans le code. La vérification automatique (`.github/workflows/checks.yml`) refuse toute modification qui en ajoute un. |
| Programme inattendu | Seules trois commandes Git en lecture seule sont lancées, chacune limitée à 5 secondes : `git rev-parse --abbrev-ref HEAD`, `git status --porcelain`, `git rev-list --count @{u}..HEAD`. La vérification automatique refuse tout autre programme. |
| Action à la place de l'utilisateur | Les raccourcis, favoris, boutons Git et le clic droit écrivent seulement dans la barre de saisie. Ils n'appuient jamais sur Entrée. |
| Commande de Claude Code | Une seule est lancée, `/compact`, et uniquement quand tu cliques sur Compacter. |
| Données stockées | Réglages, profils et favoris, dans le stockage local des plugins de Claude Code. Aucun mot de passe, aucune clé, aucun contenu de conversation n'y est gardé. |
| Dépendances | Aucune. Pas de `npm install`, pas de compilation : le code publié est le code qui tourne. |

---

## In English

Please do **not** open a public issue for a security problem. Use **Security > Report a vulnerability** on this repository. Include your Quinquet and Claude Code versions, the steps to reproduce and the impact. An answer is aimed for within 7 days. Only the latest release receives fixes.

Quinquet makes no network calls, runs only three read-only Git commands, never sends a message for you and has no dependencies. An automated check on every change rejects network calls and any other program.
