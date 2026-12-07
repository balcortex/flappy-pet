// Cloudflare Pages Function: GET /api/leaderboard
// Returns the top 20 scores from D1 (binding: DB).
export async function onRequestGet(context) {
  const { env } = context;
  try {
    const { results } = await env.DB.prepare(
      'SELECT name, score FROM scores ORDER BY score DESC, updated_at ASC LIMIT 20'
    ).all();
    return Response.json(results);
  } catch {
    return Response.json({ error: 'storage error' }, { status: 500 });
  }
}