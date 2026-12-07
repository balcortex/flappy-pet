# Flappy Pet

A Flappy Bird–style browser game with a shared high-score leaderboard.

- `index.html` — the game (pure canvas, no dependencies)
- `server.js` — local Node server for playing/developing (serves static files + score API)
- `functions/api/` — Cloudflare Pages Functions (KV-backed score API for deployment)

## Local play

```bash
node server.js
# open http://localhost:8080 (or the LAN address shown, for your phone)
```

Scores are stored in `scores.json` (gitignored).

## Deploy to Cloudflare Pages

Live at **https://flappy-pet.pages.dev**

The score API runs as Pages Functions backed by a Workers KV namespace
(`flappy-pet-scores`, id `a92df468c8644d719428a8a6296374a3`), bound as `SCORES`
via `wrangler.toml`. The functions read/write the `leaderboard` key
(a JSON array of `{name, score}`).

### Redeploying

The project is connected to this repo — **just push to `main`** and Cloudflare
Pages builds and deploys automatically (`index.html` at repo root, functions
from `functions/`).

> **Note:** for KV/score-management commands use `wrangler@3` — wrangler 4.171.1
> fails to publish Pages Functions with a bogus `No such module "node:stream"`
> error. Also avoid `--path` with `wrangler kv key put` (silently no-ops on this
> setup); pass `--value` instead.

### Managing scores

```bash
# view
npx wrangler@3 kv key get "leaderboard" --namespace-id a92df468c8644d719428a8a6296374a3
# reset
npx wrangler@3 kv key delete "leaderboard" --namespace-id a92df468c8644d719428a8a6296374a3
```