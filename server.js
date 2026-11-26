// Chess relay server. Run:  node server.js   (needs only Node.js 16+, no packages)
// It just passes messages between the two players of a game code. Nothing is stored.
const http = require('http');
const games = {};
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };

http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x');
  const g = (u.searchParams.get('g') || '').replace(/[^a-z0-9]/g, '').slice(0, 12);
  const p = (u.searchParams.get('p') || '').slice(0, 16);

  if (q.method === 'OPTIONS') { r.writeHead(204, CORS); return r.end(); }

  if (u.pathname === '/ev' && g && p) {
    r.writeHead(200, { ...CORS, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' });
    const room = games[g] = games[g] || new Map();
    if (room.size >= 2 && !room.has(p)) { r.write('data: {"k":"full"}\n\n'); return r.end(); }
    room.set(p, r);
    r.write(':ok\n\n');
    const ka = setInterval(() => r.write(':\n\n'), 20000);
    q.on('close', () => {
      clearInterval(ka);
      if (room.get(p) === r) room.delete(p);
      if (!room.size && games[g] === room) delete games[g];
    });
    return;
  }

  if (u.pathname === '/send' && q.method === 'POST' && g && p) {
    let body = '';
    q.on('data', c => { body += c; if (body.length > 2000) q.destroy(); });
    q.on('end', () => {
      const msg = body.replace(/[\r\n]/g, '');
      for (const [id, res] of games[g] || []) if (id !== p) res.write('data: ' + msg + '\n\n');
      r.writeHead(204, CORS); r.end();
    });
    return;
  }

  r.writeHead(200, { ...CORS, 'Content-Type': 'text/plain' });
  r.end('Chess server is running');
}).listen(process.env.PORT || 3000, () => console.log('Chess server on port ' + (process.env.PORT || 3000)));
