# Security

## What Quinquet does and does not do

| | |
|---|---|
| Network access | **None.** The code makes no HTTP request and opens no connection. |
| Data collection | **None.** No analytics, tracking or telemetry. |
| Where data is kept | Claude Code's local plugin storage on your computer: settings, profiles, favourite prompts. |
| Programs it runs | Three read-only Git commands, each with a 5-second timeout: `git rev-parse --abbrev-ref HEAD`, `git status --porcelain`, `git rev-list --count @{u}..HEAD`. |
| Messages sent for you | **None.** Buttons only write text into the prompt box. You decide whether to send it. |
| Commands it triggers | `/compact`, and only when you press the Compact button. |
| Dependencies | None. No `npm install`, no build step. |

You can check all of this in [`hooks/`](hooks). Search for `process.run` to find the Git calls. There is no `fetch` anywhere.

## Reporting a vulnerability

Please do not open a public issue for a security problem. Use GitHub's private reporting instead: **Security** tab, then **Report a vulnerability**. You will get an answer as soon as possible.
