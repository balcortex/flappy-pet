# Flappy Pet

A Flappy Bird–style browser game with a shared high-score leaderboard.

- `index.html` — the game (pure canvas, no dependencies)
- `server.js` — local Node server for playing/developing (serves static files + score API)
- `functions/api/` — Cloudflare Pages Functions (D1-backed score API for deployment)

## Local play

```bash
node server.js
# open http://localhost:8080 (or the LAN address shown, for your phone)
```

Scores are stored in `scores.json` (gitignored).

## Deploy to Cloudflare Pages

Live at **https://flappy-pet.pages.dev**

The score API runs as Pages Functions backed by a **D1 database**
(`flappy-pet-scores`, id `e7923f63-b151-4c65-b1a9-7b424d59b40f`), bound as `DB`
(see `wrangler.toml` and the Pages project deployment config). Schema lives in
`schema.sql` (atomic upsert keeps the best score per player, case-insensitive).

### Applying schema changes

```bash
npx wrangler@3 d1 execute flappy-pet-scores --remote --file schema.sql
```

### Redeploying

The project is connected to this repo — **just push to `main`** and Cloudflare
Pages builds and deploys automatically (`index.html` at repo root, functions
from `functions/`).

> **Note:** this project uses `wrangler@3` for CLI commands (d1 execute, etc.); wrangler 4.171.1 had a bug publishing Pages Functions on this setup. Deployment itself is fully git-driven, so the wrangler version doesn't affect deploys.

### Managing scores

```bash
# view
npx wrangler@3 d1 execute flappy-pet-scores --remote --command "SELECT name, score FROM scores ORDER BY score DESC LIMIT 20;"
# wipe
npx wrangler@3 d1 execute flappy-pet-scores --remote --command "DELETE FROM scores;"
```