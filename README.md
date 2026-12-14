<p align="center">
  <img src="assets/banner.svg" alt="Quinquet, a small lamp mascot with big eyes, next to the words: Keep an eye on your Claude Code limits" width="100%">
</p>

<p align="center">
  <b>Your 5-hour and weekly limits in plain sight, a mascot that reacts to them, seven themes and one-click shortcuts for Claude Code.</b><br>
  Made by <a href="https://github.com/T0rjant">T0rjant</a> ·
  <a href="README.fr.md">Lire en français</a> ·
  <a href="#install">Install</a> ·
  <a href="#privacy-and-security">Privacy and security</a>
</p>

<p align="center">
  <img alt="Claude Code plugin" src="https://img.shields.io/badge/Claude%20Code-plugin-d97757">
  <img alt="100% local" src="https://img.shields.io/badge/data-100%25%20local-2fd18b">
  <img alt="No network" src="https://img.shields.io/badge/network-none-2fd18b">
  <img alt="MIT license" src="https://img.shields.io/badge/license-MIT-blue">
</p>

---

The usage bar in Claude Code is small and easy to miss. **Quinquet** puts what matters under the conversation, big and readable. You see how much of your plan is left, when it resets and how full the context is, without opening a menu. Everything is changed with the mouse. There are no commands to learn.

> *Quinquet* is an old French oil lamp, and *ouvrir ses quinquets* means "open your eyes". The mascot is a little lamp that keeps an eye on your limits for you.

## What you get

<p align="center">
  <img src="assets/band.svg" alt="The Quinquet band: big gauges for the 5-hour limit, the weekly limit and the context, then cost, cache and session time, the mascot, shortcut buttons and the theme and settings controls" width="100%">
</p>

- **Limits first.** The 5-hour and weekly limits get a gauge, a percentage and the reset time, all visible without a click.
- **A mascot that reacts.** Quinquet's flame and face change with your usage, and it tells you in one short sentence.
- **Context at a glance.** The gauge changes colour *and* wording (large, filling up, almost full), and a **Compact** button appears from 70 %.
- **Cost, cache and session time** in small pills. Hover any pill for a plain explanation.
- **One-click shortcuts.** Continue, Simpler, Summarise, Check, Plan, Run the tests, Copy the last answer. They write into the prompt box *without sending*, so you stay in control.
- **Favourite prompts.** Type a prompt once and it becomes a button, up to 8.
- **Git at a glance.** Shows your branch, the files left to commit and the commits left to push.
- **Saved profiles.** Save your setup as "Profile 1", or give it a name, and load it in one click. Pick one as the **default** and every session starts with it.
- **In sync everywhere.** A change made in one session reaches your other open sessions within 30 seconds.
- **Gentle alerts.** You get a notification once when the context reaches 80 %, when a limit reaches 90 % or when the cache is about to expire.
- **Right-click helpers.** On selected text: Explain, Translate, Quote. On code: Explain this code.
- **Keyboard.** `1` to `9` for shortcuts, `c` to compact, `y` to copy, `t` for the next theme, `r` for settings.

The interface is in French for now. An English interface is planned.

## The mascot

<p align="center">
  <img src="assets/moods.svg" alt="Quinquet's four moods: waiting, all good under 60 %, getting busy between 60 and 85 %, slow down above 85 %" width="100%">
</p>

Quinquet sits at the top of the band. It watches your limits first and the context second. Its flame turns orange from 60 % and red from 85 %, and it blinks now and then. You can hide it in Settings > Afficher > Mascotte.

## Seven themes

<p align="center">
  <img src="assets/themes.svg" alt="The seven themes side by side: Dev, Encre, Neon, Sauge, Ambre, Glacier and Focus" width="100%">
</p>

| Theme | Mood |
|---|---|
| **Dev** | graphite and mint green, dot grid, your messages in a code font |
| **Encre** | cream paper by day, midnight blue at night, serif for long reading |
| **Néon** | violet night with an animated horizon and glowing bubbles |
| **Sauge** | soft calm green with very round bubbles |
| **Ambre** | old amber terminal, all monospace, scan lines |
| **Glacier** | cold blue with crisp cards and a gradient |
| **Focus** | high-contrast black and white, no decoration |

Each theme sets the colours, the fonts, the message shapes, a background and small sounds. Text size comes in three steps: small, normal or large. Quinquet starts with **the app's own look**, so you can discover the rest at your own pace.

## Install

You need the Claude Code desktop app, or Claude Code in a terminal, version 2.1.275 or later.

Type this in Claude Code:

```
/plugin install quinquet --marketplace T0rjant/quinquet
```

Or from a terminal:

```bash
claude plugin marketplace add T0rjant/quinquet
```

```bash
claude plugin install quinquet@quinquet
```

Then open a new session, or type `/reload-plugins` in an open one. Click **Réglages** in the band, or type `/quinquet`, to set everything up.

To update: `claude plugin update quinquet@quinquet`. To remove: `claude plugin uninstall quinquet@quinquet`.

## Privacy and security

Quinquet only makes Claude Code nicer to use. It takes nothing from you.

- **No network at all.** The code never calls the internet, an API or a server. No analytics, no tracking and no telemetry.
- **Your data stays on your computer.** Settings, profiles and favourites go into Claude Code's local plugin storage. Nothing leaves your machine.
- **Read-only Git.** The only programs Quinquet runs are three read-only Git commands: `git rev-parse`, `git status` and `git rev-list`. Commit and Push only write a suggestion into your prompt box. Nothing runs until you send it yourself.
- **Nothing is sent for you.** Shortcuts fill the prompt box and never press Enter.
- **The cost is an estimate.** It is computed locally from public prices. It is not your bill.
- **Readable code.** About 2,200 lines of TypeScript, no dependencies and no build step. Everything is in [`hooks/`](hooks).

See [SECURITY.md](SECURITY.md) for how to report a problem.

## Commands, for those who prefer typing

```
/quinquet                              open the settings
/quinquet <theme>                      e.g. /quinquet glacier
/quinquet suivant | aucun              next theme | the app's own look
/quinquet taille petit|normal|grand    text size
/quinquet jauge natif|blocs|fin|points|carres
/quinquet on | masquer                 show or hide the band
/quinquet bande complet|compact|masque
/quinquet favori <text>                add a favourite prompt
/quinquet profil <name>                load a profile
/quinquet profil sauver <name>         save your current settings
/quinquet profil supprimer <name>
/quinquet profil defaut <name>         every session starts with this profile
/quinquet reset                        back to defaults
```

## Project layout

```
.claude-plugin/plugin.json       manifest
.claude-plugin/marketplace.json  lets Claude Code install it from this repository
hooks/register.tsx               wiring: session, command, alerts, Git, right-click menu
hooks/band.tsx                   the band: gauges, mascot, shortcuts, Git, settings
hooks/mascot.ts                  Quinquet: moods and drawing
hooks/state.ts                   preferences, profiles and shared state
hooks/themes.ts                  the seven themes
hooks/format.ts                  numbers, times and gauges
hooks/actions.ts                 what the buttons do
hooks/look.ts                    applies a theme
hooks/make-colors.js             palette generator supplied by Claude Code
types/index.d.ts                 state types
tests/quinquet.test.tsx          tests
```

## Contributing

Issues and pull requests are welcome. Before you open a pull request:

```bash
claude plugin validate .
```

```bash
claude plugin test .
```

Quinquet is an independent community project. It is not made, endorsed or supported by Anthropic. "Claude" and "Claude Code" are trademarks of Anthropic.

## License

[MIT](LICENSE) © [T0rjant](https://github.com/T0rjant)

<sub>Keywords: Claude Code plugin, Claude Code theme, Claude Code usage limits, 5-hour limit, weekly limit, rate limit tracker, context window, token usage, status bar, dashboard, mascot, productivity, prompt shortcuts, Anthropic Claude desktop app customization.</sub>
