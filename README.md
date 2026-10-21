<div align="center">

# gh-janitor

**Every dusty GitHub repo on one screen. Select, then archive, privatize or delete.**

[![Material Design 3](https://img.shields.io/badge/Material_Design-3-9C432E?style=flat-square&logo=materialdesign&logoColor=white)](https://m3.material.io/)
[![License](https://img.shields.io/github/license/yjlc-pc/gh-janitor?style=flat-square&color=6D5D2E)](LICENSE)
[![Python](https://img.shields.io/badge/python-3.10%2B-3776AB?style=flat-square&logo=python&logoColor=white)](#quick-start)
[![Runtime](https://img.shields.io/badge/runtime-stdlib_only-4A4458?style=flat-square)](#architecture)
[![Last commit](https://img.shields.io/github/last-commit/yjlc-pc/gh-janitor?style=flat-square&color=77574F)](https://github.com/yjlc-pc/gh-janitor/commits/main)
[![Stars](https://img.shields.io/github/stars/yjlc-pc/gh-janitor?style=flat-square&color=9C432E)](https://github.com/yjlc-pc/gh-janitor/stargazers)

<img src="docs/preview.png" width="880" alt="gh-janitor, light theme">

<sub><b>English</b> · <a href="README.zh-CN.md">简体中文</a> · <a href="docs/preview-dark.png">dark theme</a> · <a href="docs/preview-zh.png">中文界面</a></sub>

</div>

---

## The problem

Leave an account alone long enough and it fills up with two kinds of junk: **abandoned after one commit**, and **created and forgotten, zero commits**.
On github.com you can only clean them one at a time via Settings → Danger Zone. Twenty repos, twenty rounds of quiet despair.

gh-janitor sorts them by activity, lets you select a batch, and cleans up in one go. Deleting still takes two deliberate steps.

## Features

| | |
|---|---|
| 🔍 **Auto-classified** | Active (<30d) / Stalled (1–6mo) / Abandoned (>6mo) / Empty (0 commits) / Archived |
| 🧪 **Dry run by default** | Every action only records intent until you flip the switch to Live |
| 🗑 **Delete takes two steps** | Dialog lists every target and requires typing `DELETE` |
| 🏷 **Never color-only** | Every badge carries a text label; selection fills *and* checks |
| 🎨 **Material Design 3** | Single seed → full color-role set, light + dark schemes, 15-step type scale |
| 🌐 **Bilingual UI** | Auto-detects browser language, one-click 中文/English toggle, `?lang=en\|zh` |
| 📐 **Responsive** | NavigationRail ≥840, card actions wrap <600, every touch target ≥48dp |
| 🪶 **Zero runtime deps** | Backend is Python stdlib only; npm is used just for tokens and screenshots |

## Quick start

```bash
git clone https://github.com/yjlc-pc/gh-janitor.git
cd gh-janitor

export GITHUB_TOKEN=ghp_xxx      # needs `repo`; deleting also needs `delete_repo`
python3 server.py                # open http://127.0.0.1:8770
```

By default it manages the repos of the token's own account. For another account:

```bash
export GITHUB_OWNER=some-user
```

Other env vars: `JANITOR_PORT` (default `8770`).

## Workflow

1. Filter by category in the left rail (chips on narrow screens); each carries a live count
2. Tick cards, or hit **Select N** on a group header
3. Pick **Archive / Make private / Delete** in the bottom bar
4. Rehearse with dry run on → flip it off → run for real

> Archiving is reversible on GitHub; deletion is not (restorable for 90 days from account settings).

## Safety

- **Listens on `127.0.0.1` only** — the token never leaves the server process
- **Dry run is the default**; write calls require turning the switch off
- Deletion requires typing `DELETE` and lists every target first
- `POST` requires an `X-Janitor: 1` header and an `Origin` check, blocking cross-site calls
- No CSP on purpose: the local page takes no external input, while `default-src 'self'` would block browser-extension injections and create noise unrelated to the app

## Architecture

```
server.py            # stdlib ThreadingHTTPServer
  GET  /api/repos    #   repo list + commit counts (concurrent, 5 min cache)
  POST /api/action   #   per-repo action, supports dry_run
  POST /api/refresh  #   invalidate cache
static/
  index.html         # shell + SVG icon sprite, data-i18n hooks
  styles.css         # M3 components
  tokens.css         # generated: 34 color roles × light/dark
  app.js             # rendering / selection / batches / dialogs / i18n
gen_tokens.js        # seed → tokens.css (material-color-utilities)
shot.js              # puppeteer interaction screenshots
test-interaction.js  # checkbox & card-click regression
```

### Classification rules

| Category | Rule |
|---|---|
| Empty | 0 commits (GitHub answers 409 for empty repos) |
| Archived | `archived: true` |
| Active | pushed within 30 days |
| Stalled | idle 30–180 days |
| Abandoned | idle over 180 days |

## Recolor

```bash
node gen_tokens.js '#00696D'   # any seed, regenerates every role for both schemes
```

Outside the generated `tokens.css` the project contains **no literal color values** — styles only reference `var(--md-sys-color-*)`. Spacing uses 4/8/12/16/24/32/48 only; radii come from the shape scale.

## FAQ

<details>
<summary><b>Console shows “may not load or link to file:///” or CSP errors?</b></summary>

Not the page — a browser extension's content script is injecting (download managers probing local paths, dark-mode extensions injecting `<style>`, userscript managers injecting `<script>`). Open the same URL in a private window to confirm, or revoke `127.0.0.1` for those extensions.
</details>

<details>
<summary><b>Using Dark Reader? Colors look muddy?</b></summary>

Exclude `127.0.0.1` in Dark Reader. The page ships its own light/dark themes (toggle top-right); a second inversion breaks the M3 role contrast.
</details>

<details>
<summary><b>Double-clicking static/index.html shows a message instead of the app?</b></summary>

The page fetches `/api/repos`, so it must be served: `python3 server.py`. Opening it over `file://` shows an explicit hint rather than a security error.
</details>

<details>
<summary><b>Want to see the UI without connecting GitHub?</b></summary>

Visit `http://127.0.0.1:8770/?demo=1` — sample data, zero real requests.
</details>

## License

[MIT](LICENSE)
