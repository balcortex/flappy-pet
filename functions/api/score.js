// Cloudflare Pages Function: POST /api/score
// Body: { name: string, score: number }
// Atomic upsert: keeps the best score per player (case-insensitive name),
// returns the top 20. No read-modify-write race (unlike the old KV version).
export async function onRequestPost(context) {
  const { env, request } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'bad json' }, { status: 400 });
  }

  const { name, score } = body ?? {};
  if (
    typeof name !== 'string' || !name.trim() ||
    typeof score !== 'number' || !Number.isFinite(score) ||
    score < 0 || score > 1e6
  ) {
    return Response.json({ error: 'invalid payload' }, { status: 400 });
  }

  const cleanName = name.trim().slice(0, 20);
  const scoreInt = Math.floor(score);

  try {
    await env.DB.prepare(
      `INSERT INTO scores (name, name_key, score) VALUES (?, ?, ?)
       ON CONFLICT(name_key) DO UPDATE SET
         score = MAX(score, excluded.score),
         name  = CASE WHEN excluded.score > score THEN excluded.name ELSE name END,
         updated_at = datetime('now')`
    ).bind(cleanName, cleanName.toLowerCase(), scoreInt).run();

    const { results } = await env.DB.prepare(
      'SELECT name, score FROM scores ORDER BY score DESC, updated_at ASC LIMIT 20'
    ).all();
    return Response.json(results);
  } catch {
    return Response.json({ error: 'storage error' }, { status: 500 });
  }
}