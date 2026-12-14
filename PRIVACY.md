# Vie privée

Quinquet ne collecte **aucune** donnée : pas de compte, pas de statistiques d'usage, pas de rapport de plantage envoyé, pas de publicité.

## Ce que Quinquet lit

Seulement ce qu'il affiche, et seulement sur ton ordinateur :

- les chiffres que Claude Code donne à ses plugins : limites d'usage, contexte, coût estimé, cache, heure de début de la session ;
- l'état Git du dossier ouvert (branche, nombre de fichiers modifiés, commits à pousser) ;
- la dernière réponse de Claude, uniquement quand tu cliques sur **Copier la réponse**, pour la mettre dans ton presse-papiers.

## Ce que Quinquet enregistre

Dans le stockage local des plugins de Claude Code, sur ton ordinateur :

- tes réglages (thème, taille du texte, jauge, blocs, chiffres, raccourcis, alertes) ;
- tes profils et le profil par défaut ;
- tes prompts favoris.

Aucun contenu de conversation n'est enregistré.

## Connexions réseau

**Aucune.** Quinquet ne se connecte jamais à internet.

## Supprimer les données de Quinquet

Désinstalle le plugin, puis supprime son fichier de réglages :

```bash
claude plugin uninstall quinquet@quinquet
```

```bash
rm ~/.claude/plugins/store/quinquet_quinquet-*.json
```

---

## In English

Quinquet collects **nothing**: no account, no usage statistics, no crash reports and no ads. It reads only the figures Claude Code gives its plugins and the Git status of the open folder. It reads Claude's last answer only when you click **Copy the answer**. It stores your settings, profiles and favourite prompts in Claude Code's local plugin storage, and never any conversation content. It makes **no network connection**. To remove its data, uninstall the plugin and delete `~/.claude/plugins/store/quinquet_quinquet-*.json`.
