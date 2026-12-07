// Cloudflare Pages Function: GET /api/leaderboard
// Returns the top scores from KV (binding: SCORES).
export async function onRequestGet(context) {
  const { env } = context;
  let scores = [];
  try {
    scores = JSON.parse(await env.SCORES.get('leaderboard')) || [];
  } catch {
    // KV empty or corrupt — start fresh
  }
  return Response.json(scores);
}