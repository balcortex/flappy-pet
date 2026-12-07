// Simple static server for the Flappy Pet game.
// Usage: node server.js  -> then open http://<your-computer-ip>:8080 on your phone
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = process.env.PORT || 8080;
const ROOT = __dirname;
const SCORES_FILE = path.join(ROOT, 'scores.json');

// ---- score storage (JSON file) ----
function loadScores() {
  try {
    return JSON.parse(fs.readFileSync(SCORES_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function saveScore(name, score) {
  const scores = loadScores();
  // keep best score per player (case-insensitive name)
  const existing = scores.find(s => s.name.toLowerCase() === name.toLowerCase());
  if (existing) {
    if (score > existing.score) existing.score = score;
  } else {
    scores.push({ name, score });
  }
  // sort desc, keep top 20
  scores.sort((a, b) => b.score - a.score);
  const top = scores.slice(0, 20);
  fs.writeFileSync(SCORES_FILE, JSON.stringify(top, null, 2));
  return top;
}

const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function sendJSON(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}

http.createServer((req, res) => {
  // ---- API routes ----
  if (req.url.startsWith('/api/leaderboard') && req.method === 'GET') {
    return sendJSON(res, 200, loadScores());
  }

  if (req.url === '/api/score' && req.method === 'POST') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 1e4) req.destroy(); });
    req.on('end', () => {
      try {
        const { name, score } = JSON.parse(body);
        if (typeof name !== 'string' || !name.trim() || typeof score !== 'number' || score < 0 || score > 1e6) {
          return sendJSON(res, 400, { error: 'invalid payload' });
        }
        const cleanName = name.trim().slice(0, 20);
        const top = saveScore(cleanName, Math.floor(score));
        sendJSON(res, 200, top);
      } catch {
        sendJSON(res, 400, { error: 'bad json' });
      }
    });
    return;
  }

  // ---- static files ----
  let file = req.url.split('?')[0];
  if (file === '/') file = '/index.html';
  const filePath = path.join(ROOT, path.normalize(file));

  // prevent path traversal
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not found');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(PORT, '0.0.0.0', () => {
  console.log(`Flappy Pet server running!`);
  console.log(`Local:   http://localhost:${PORT}`);
  // show LAN addresses so you can open them on your phone
  for (const [name, addrs] of Object.entries(os.networkInterfaces())) {
    for (const a of addrs || []) {
      if (a.family === 'IPv4' && !a.internal) {
        console.log(`Phone:   http://${a.address}:${PORT}  (${name})`);
      }
    }
  }
});