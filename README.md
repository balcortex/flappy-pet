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

The score API runs as Pages Functions backed by a Workers KV namespace.

### 1. Create the KV namespace

In the Cloudflare dashboard: **Storage & Databases → KV → Create namespace**,
e.g. name it `flappy-pet-scores`.

### 2. Bind it to the Pages project

**Workers & Pages → flappy-pet → Settings → Functions → KV namespace bindings**

- Variable name: `SCORES`
- KV namespace: the one you created

The functions read/write the `leaderboard` key (a JSON array of `{name, score}`).

### 3. Build settings

- Framework preset: **None**
- Build command: *(none)*
- Build output directory: `/` (repo root — `index.html` lives there)

Functions in `functions/` are picked up automatically. The game calls
`/api/leaderboard` and `/api/score` with relative URLs, so no code changes are needed.

### Optional: seed the leaderboard

Upload your local `scores.json` as the initial KV value:

```bash
npx wrangler kv key put "leaderboard" --binding SCORES --path scores.json --remote
```

(Run from the repo root with wrangler authenticated; `--binding` resolves the
namespace id via the Cloudflare API for this Pages project.)