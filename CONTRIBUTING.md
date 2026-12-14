# Contribuer à Quinquet

Quinquet est créé et maintenu par T0rjant.

Merci de ton intérêt ! Les corrections, idées de raccourcis, nouveaux thèmes, traductions et retours de bugs sont bienvenus.

## Mettre en place

```bash
git clone https://github.com/T0rjant/Quinquet.git && cd Quinquet
```

```bash
claude plugin marketplace add "$PWD"
```

```bash
claude plugin install quinquet@quinquet
```

Le plugin installé lit directement ton dossier. Après une modification, tape `/reload-plugins` dans une conversation. Il n'y a aucune dépendance et rien à compiler.

## Avant d'ouvrir une pull request

1. Vérifie le plugin :
   ```bash
   claude plugin validate .
   ```
2. Lance les tests :
   ```bash
   claude plugin test .
   ```
3. Regarde ta modification dans l'app Claude, onglet Code, avec au moins deux thèmes (un clair et un sombre).

## Règles d'or

- **Aucun accès réseau.** Pas de `fetch`, pas de connexion, pas de service externe. La vérification automatique refuse la pull request sinon.
- **Rien n'est envoyé à la place de l'utilisateur.** Un bouton remplit la barre de saisie avec `fillPrompt`, il n'envoie jamais.
- **Pas de nouveau programme.** Seules les trois commandes Git en lecture seule existantes sont permises.
- **L'état passe par `hooks/state.ts`.** Un fichier ne lit ou n'écrit l'état que par les fonctions de `state.ts`, et une fonction importée qui reçoit `$` doit être une déclaration `function`, pas une fonction fléchée (règle du moteur de plugins).
- **Accessible à tous.** Des mots simples, jamais la couleur comme seule information, tout faisable à la souris.

## Style

- TypeScript, un fichier par domaine dans `hooks/`.
- L'interface est en français, avec accents et typographie française (« 42 % », « ≈ 1,24 $ »).
- Ne modifie pas `hooks/make-colors.js` : il est fourni par Claude Code.
