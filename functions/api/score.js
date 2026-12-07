// Cloudflare Pages Function: POST /api/score
// Body: { name: string, score: number }
// Keeps the best score per player (case-insensitive), returns top 20.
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
    typeof score !== 'number' || score < 0 || score > 1e6
  ) {
    return Response.json({ error: 'invalid payload' }, { status: 400 });
  }

  const cleanName = name.trim().slice(0, 20);

  let scores = [];
  try {
    scores = JSON.parse(await env.SCORES.get('leaderboard')) || [];
  } catch {
    // KV empty or corrupt — start fresh
  }

  // keep best score per player (case-insensitive name)
  const existing = scores.find(s => s.name.toLowerCase() === cleanName.toLowerCase());
  if (existing) {
    if (score > existing.score) existing.score = score;
  } else {
    scores.push({ name: cleanName, score });
  }

  // sort desc, keep top 20
  scores.sort((a, b) => b.score - a.score);
  const top = scores.slice(0, 20);

  await env.SCORES.put('leaderboard', JSON.stringify(top));
  return Response.json(top);
}