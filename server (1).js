// KingVerse server v2: accounts, friends, random opponents, rated online games.
// Needs only Node.js 18+ (no packages). Set UPSTASH_URL and UPSTASH_TOKEN to keep accounts permanently.
const http = require('http'), crypto = require('crypto');
const V={p:100,n:320,b:330,r:500,q:900,k:0},SY={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
const D={n:[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],k:[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],b:[[-1,-1],[-1,1],[1,-1],[1,1]],r:[[-1,0],[1,0],[0,-1],[0,1]]};
D.q=D.b.concat(D.r);
const col=p=>p===p.toUpperCase()?'w':'b',nm=i=>'abcdefgh'[i&7]+(8-(i>>3)),ok=(r,f)=>r>=0&&r<8&&f>=0&&f<8;
const start=()=>({b:[...'rnbqkbnr'].concat(Array(8).fill('p'),Array(32).fill(''),Array(8).fill('P'),[...'RNBQKBNR']),t:'w',ca:'KQkq',ep:-1,hm:0});
function atk(s,sq,by){
 const r=sq>>3,f=sq&7,B=s.b,L=c=>by==='w'?c.toUpperCase():c,pr=by==='w'?r+1:r-1;
 for(const df of[-1,1])if(ok(pr,f+df)&&B[pr*8+f+df]===L('p'))return true;
 for(const[dr,df]of D.n)if(ok(r+dr,f+df)&&B[(r+dr)*8+f+df]===L('n'))return true;
 for(const[dr,df]of D.k)if(ok(r+dr,f+df)&&B[(r+dr)*8+f+df]===L('k'))return true;
 for(const[dr,df]of D.q){let rr=r+dr,ff=f+df;while(ok(rr,ff)){const p=B[rr*8+ff];if(p){if(p===L('q')||p===L(dr&&df?'b':'r'))return true;break}rr+=dr;ff+=df}}
 return false;
}
function gen(s){
 const B=s.b,t=s.t,o=t==='w'?'b':'w',out=[];
 for(let i=0;i<64;i++){
  const p=B[i];if(!p||col(p)!==t)continue;
  const r=i>>3,f=i&7,k=p.toLowerCase(),add=(to,x)=>out.push({f:i,t:to,...x});
  if(k==='p'){
   const dr=t==='w'?-1:1,st=t==='w'?6:1,last=t==='w'?0:7,r1=r+dr;
   const pm=(to,x)=>{if(to>>3===last)for(const q of'qrbn')add(to,{p:q,...x});else add(to,x)};
   if(!B[r1*8+f]){pm(r1*8+f);if(r===st&&!B[(r+2*dr)*8+f])add((r+2*dr)*8+f,{dp:1})}
   for(const df of[-1,1]){const ff=f+df;if(ff<0||ff>7)continue;const to=r1*8+ff;
    if(B[to]&&col(B[to])!==t)pm(to,{c:1});else if(to===s.ep)add(to,{c:1,ep:1})}
  }else if(k==='n'||k==='k'){
   for(const[dr,df]of D[k]){if(!ok(r+dr,f+df))continue;const to=(r+dr)*8+f+df;if(!B[to]||col(B[to])!==t)add(to,{c:!!B[to]})}
  }else{
   for(const[dr,df]of D[k]){let rr=r+dr,ff=f+df;while(ok(rr,ff)){const to=rr*8+ff;if(B[to]){if(col(B[to])!==t)add(to,{c:1});break}add(to);rr+=dr;ff+=df}}
  }
 }
 const row=t==='w'?56:0,K=t==='w'?'K':'k',Q=t==='w'?'Q':'q',R=t==='w'?'R':'r';
 if(B[row+4]===K&&!atk(s,row+4,o)){
  if(s.ca.includes(K)&&B[row+7]===R&&!B[row+5]&&!B[row+6]&&!atk(s,row+5,o)&&!atk(s,row+6,o))out.push({f:row+4,t:row+6,cs:1});
  if(s.ca.includes(Q)&&B[row]===R&&!B[row+1]&&!B[row+2]&&!B[row+3]&&!atk(s,row+3,o)&&!atk(s,row+2,o))out.push({f:row+4,t:row+2,cs:1});
 }
 return out;
}
function make(s,m){
 const B=s.b.slice(),p=B[m.f],t=s.t;
 B[m.t]=m.p?(t==='w'?m.p.toUpperCase():m.p):p;B[m.f]='';
 if(m.ep)B[m.t+(t==='w'?8:-8)]='';
 if(m.cs){const row=m.f&56;if(m.t>m.f){B[row+5]=B[row+7];B[row+7]=''}else{B[row+3]=B[row];B[row]=''}}
 let ca=s.ca;
 for(const[sq,fl]of[[60,'KQ'],[4,'kq'],[63,'K'],[56,'Q'],[7,'k'],[0,'q']])if(m.f===sq||m.t===sq)for(const x of fl)ca=ca.replace(x,'');
 return{b:B,t:t==='w'?'b':'w',ca,ep:m.dp?(m.f+m.t)>>1:-1,hm:(p.toLowerCase()==='p'||m.c)?0:s.hm+1};
}
const kingSq=(s,c)=>s.b.indexOf(c==='w'?'K':'k');
const inCheck=s=>atk(s,kingSq(s,s.t),s.t==='w'?'b':'w');
const legal=s=>gen(s).filter(m=>{const n=make(s,m);return!atk(n,kingSq(n,s.t),n.t)});
const txt=(s,m)=>{const p=s.b[m.f];return m.cs?(m.t>m.f?'O-O':'O-O-O'):(p.toLowerCase()==='p'?'':p.toUpperCase())+nm(m.f)+(m.c?'x':'-')+nm(m.t)+(m.p?'='+m.p.toUpperCase():'')};


const ikey = s => s.b.map(x => x || '.').join('') + s.t + s.ca + s.ep;
const insuf = s => { const p = s.b.filter(x => x && x.toLowerCase() !== 'k'); return !p.length || (p.length === 1 && /[nb]/i.test(p[0])); };
const delta = (R, Ro, res) => { if (res === 'd') return 5; const E = 1 / (1 + Math.pow(10, (Ro - R) / 400)), d = Math.round(40 * ((res === 'w' ? 1 : 0) - E)); return res === 'w' ? Math.max(1, d) : Math.min(-1, d); };

const PORT = process.env.PORT || 3000, UP = process.env.UPSTASH_URL, UT = process.env.UPSTASH_TOKEN;
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS' };

/* ---------- storage: Upstash Redis (permanent) or memory (lost on restart) ---------- */
const mem = new Map(), cache = new Map(), tokc = new Map();
async function cmd(a) { const r = await fetch(UP, { method: 'POST', headers: { Authorization: 'Bearer ' + UT }, body: JSON.stringify(a) }); const j = await r.json(); if (j.error) throw new Error(j.error); return j.result; }
async function dget(k) { if (!UP) { const v = mem.get(k); return v ? JSON.parse(v) : null; } const v = await cmd(['GET', k]); return v ? JSON.parse(v) : null; }
async function dset(k, v, ex) { if (!UP) { mem.set(k, JSON.stringify(v)); return; } await cmd(ex ? ['SET', k, JSON.stringify(v), 'EX', ex] : ['SET', k, JSON.stringify(v)]); }
async function ddel(k) { if (!UP) { mem.delete(k); return; } await cmd(['DEL', k]); }
async function getUser(u) { if (cache.has(u)) return cache.get(u); const x = await dget('u:' + u); if (x) cache.set(u, x); return x; }
async function saveUser(x) { cache.set(x.u, x); await dset('u:' + x.u, x); }
const hashPw = (p, salt) => new Promise((res, rej) => crypto.scrypt(p, salt, 32, (e, k) => e ? rej(e) : res(k.toString('hex'))));
async function newToken(u) { const t = crypto.randomBytes(24).toString('hex'); tokc.set(t, u); await dset('t:' + t, { u }, 2592000); return t; }
async function userOf(tok) { if (!tok) return null; if (tokc.has(tok)) return tokc.get(tok); const r = await dget('t:' + tok); if (r) tokc.set(tok, r.u); return r ? r.u : null; }

/* ---------- live connections ---------- */
const conns = new Map(), off = new Map(), hits = new Map();
setInterval(() => hits.clear(), 60000);
const limited = (ip, max) => { const n = (hits.get(ip) || 0) + 1; hits.set(ip, n); return n > max; };
const isOn = u => conns.has(u) && conns.get(u).size > 0;
function send(u, o) { const s = conns.get(u); if (s) for (const r of s) r.write('data: ' + JSON.stringify(o) + '\n\n'); }
setInterval(() => { for (const s of conns.values()) for (const r of s) r.write(':\n\n'); }, 20000);
async function pub(x) {
  const fr = [];
  for (const f of x.fr) { const y = await getUser(f); if (y) fr.push({ u: y.u, name: y.name, pts: y.pts, on: isOn(y.u) }); }
  return { u: x.u, name: x.name, dob: x.dob, pts: x.pts, st: x.st, sk: x.sk, pk: x.pk, friends: fr };
}
async function presence(u, on) { const x = await getUser(u); if (x) for (const f of x.fr) send(f, { k: 'pres', u, on }); }

/* ---------- games (the server is the referee) ---------- */
const games = new Map(), inGame = new Map(), chals = new Map(); let queue = [];
const other = (g, u) => g.w === u ? g.b : g.w;
async function mkGame(a, b, tc, rated, kind, colorA) {
  const A = await getUser(a), B = await getUser(b);
  const ca = colorA === 'w' || colorA === 'b' ? colorA : (Math.random() < .5 ? 'w' : 'b');
  const w = ca === 'w' ? a : b, bl = ca === 'w' ? b : a, W = ca === 'w' ? A : B, Bk = ca === 'w' ? B : A;
  const g = { id: crypto.randomBytes(5).toString('hex'), w, b: bl, s: start(), keys: [], n: 0, tc, clk: [tc, tc], t0: Date.now(), rated, kind, over: false, pts: { w: W.pts, b: Bk.pts }, names: { w: W.name, b: Bk.name }, mv: [] };
  g.keys.push(ikey(g.s)); games.set(g.id, g); inGame.set(w, g.id); inGame.set(bl, g.id);
  for (const [u, c] of [[w, 'w'], [bl, 'b']]) { const o = c === 'w' ? Bk : W; send(u, { k: 'game', g: g.id, me: c, opp: { u: o.u, name: o.name, pts: o.pts }, tc, rated, kind, mv: [], clk: g.clk }); }
  return g;
}
async function endGame(g, win, why) {
  if (g.over) return; g.over = true;
  const U = { w: await getUser(g.w), b: await getUser(g.b) }, cat = g.kind === 'random' ? 'random' : 'friend', d = { w: 0, b: 0 };
  for (const c of 'wb') {
    const x = U[c]; if (!x) continue; const r = win === null ? 'd' : win === c ? 'w' : 'l';
    x.st[cat][r === 'w' ? 0 : r === 'l' ? 1 : 2]++;
    if (g.rated) { d[c] = delta(g.pts[c], g.pts[c === 'w' ? 'b' : 'w'], r); x.pts = Math.max(0, x.pts + d[c]); }
    await saveUser(x);
  }
  for (const c of 'wb') if (U[c]) send(g[c], { k: 'end', g: g.id, win, why, d: d[c], pts: U[c].pts, st: U[c].st });
  inGame.delete(g.w); inGame.delete(g.b); setTimeout(() => games.delete(g.id), 300000);
}
async function onMove(u, b) {
  const g = games.get(String(b.g)); if (!g || g.over) return [400, { error: 'no game' }];
  const side = g.w === u ? 'w' : g.b === u ? 'b' : null; if (!side || g.s.t !== side) return [400, { error: 'not your turn' }];
  const m = legal(g.s).find(x => x.f === +b.a && x.t === +b.b && (x.p || '') === String(b.p || ''));
  if (!m) return [400, { error: 'illegal move' }];
  const now = Date.now();
  if (g.n > 0 && g.tc) { const i = side === 'w' ? 0 : 1; g.clk[i] -= now - g.t0; if (g.clk[i] <= 0) { g.clk[i] = 0; await endGame(g, side === 'w' ? 'b' : 'w', 'time'); return [200, { ok: 1, over: 1 }]; } }
  g.t0 = now; g.s = make(g.s, m); g.n++; g.keys.push(ikey(g.s)); g.mv.push([m.f, m.t, m.p || '']);
  send(other(g, u), { k: 'mv', g: g.id, a: m.f, b: m.t, p: m.p || '', n: g.n, clk: g.clk });
  const ms = legal(g.s), ck = inCheck(g.s);
  if (!ms.length) await endGame(g, ck ? side : null, ck ? 'mate' : 'stalemate');
  else if (insuf(g.s)) await endGame(g, null, 'insufficient');
  else if (g.s.hm >= 100) await endGame(g, null, 'fifty');
  else if (g.keys.filter(x => x === g.keys[g.keys.length - 1]).length >= 3) await endGame(g, null, 'repeat');
  return [200, { ok: 1, clk: g.clk }];
}
setInterval(() => {
  const now = Date.now();
  for (const g of games.values()) {
    if (g.over) continue;
    if (g.n > 0 && g.tc) { const i = g.s.t === 'w' ? 0 : 1; if (g.clk[i] - (now - g.t0) <= 0) { g.clk[i] = 0; endGame(g, g.s.t === 'w' ? 'b' : 'w', 'time'); continue; } }
    for (const c of 'wb') if (off.has(g[c]) && now - off.get(g[c]) > 60000) { endGame(g, c === 'w' ? 'b' : 'w', 'left'); break; }
  }
  for (const [id, c] of chals) if (now - c.t > 60000) chals.delete(id);
}, 1000);

/* ---------- guest relay (play with a code, no account) ---------- */
const relay = {};

/* ---------- Google / Facebook sign-in (optional). Works through the phone's browser, with a one-time code. ---------- */
const E = process.env;
const PROV = {
  google: { id: E.GOOGLE_CLIENT_ID, secret: E.GOOGLE_CLIENT_SECRET, auth: E.GOOGLE_AUTH_URL || 'https://accounts.google.com/o/oauth2/v2/auth', token: E.GOOGLE_TOKEN_URL || 'https://oauth2.googleapis.com/token', scope: 'openid profile' },
  facebook: { id: E.FACEBOOK_APP_ID, secret: E.FACEBOOK_APP_SECRET, auth: E.FACEBOOK_AUTH_URL || 'https://www.facebook.com/dialog/oauth', token: E.FACEBOOK_TOKEN_URL || 'https://graph.facebook.com/oauth/access_token', me: E.FACEBOOK_ME_URL || 'https://graph.facebook.com/me', scope: 'public_profile' }
};
const pend = new Map();
setInterval(() => { const n = Date.now(); for (const [c, v] of pend) if (n - v.t > 600000) pend.delete(c); }, 60000);
const baseUrl = q => E.PUBLIC_URL || ((q.headers['x-forwarded-proto'] || 'https').split(',')[0] + '://' + q.headers.host);
const page = (t, m) => '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:18px system-ui,sans-serif;background:#0e151d;color:#fff;text-align:center;padding:70px 20px"><h1>' + t + '</h1><p style="color:#aab4c0">' + m + '</p></body>';
async function ssoProfile(pv, code, redirect) {
  const body = new URLSearchParams({ client_id: PROV[pv].id, client_secret: PROV[pv].secret, code, redirect_uri: redirect, grant_type: 'authorization_code' });
  const j = await (await fetch(PROV[pv].token, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body })).json();
  if (pv === 'google') {
    if (!j.id_token) throw new Error('no id_token');
    const c = JSON.parse(Buffer.from(j.id_token.split('.')[1], 'base64url').toString());
    return { sub: String(c.sub), name: String(c.name || (c.email || '').split('@')[0] || 'Player') };
  }
  if (!j.access_token) throw new Error('no token');
  const m = await (await fetch(PROV[pv].me + '?fields=id,name&access_token=' + encodeURIComponent(j.access_token))).json();
  if (!m.id) throw new Error('no profile');
  return { sub: String(m.id), name: String(m.name || 'Player') };
}
async function ssoUser(pv, prof) {
  const link = await dget('s:' + pv + ':' + prof.sub);
  if (link) { const x = await getUser(link.u); if (x) return x; }
  const base = prof.name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10) || 'player'; let name = base + '100';
  for (let i = 0; i < 30; i++) { name = base + (100 + Math.floor(Math.random() * 900)); if (!(await getUser(name))) break; }
  const x = { u: name, name: prof.name.slice(0, 20), dob: '', salt: '', hash: '', pts: 400, st: { cpu: [0, 0, 0], friend: [0, 0, 0], random: [0, 0, 0] }, sk: cnt(), pk: cnt(), fr: [], created: Date.now(), sso: pv + ':' + prof.sub };
  await saveUser(x); await dset('s:' + pv + ':' + prof.sub, { u: name }); return x;
}

/* ---------- public pages (home, privacy policy, terms). Google needs these links to publish the sign-in. ---------- */
const CONTACT = E.CONTACT_EMAIL ? 'at ' + E.CONTACT_EMAIL : 'using the support email shown on the Google sign-in screen';
const shell = (title, body) => '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + title + ' · KingVerse</title><style>body{margin:0;background:#0e151d;color:#eef2f6;font:17px/1.6 system-ui,sans-serif}main{max-width:720px;margin:0 auto;padding:28px 18px 60px}h1{font-size:30px;margin:0 0 6px}h1 span{color:#81b64c}h2{font-size:20px;margin:28px 0 6px;color:#e9b730}a{color:#9ccf6a}p,li{color:#c9d3dd}small{color:#7d8a98}nav{margin:18px 0}nav a{margin-right:16px}</style></head><body><main>' + body + '<hr style="border:0;border-top:1px solid #ffffff1a;margin:34px 0 12px"><nav><a href="/">Home</a><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Service</a></nav><small>KingVerse server is running</small></main></body></html>';
function sitePage(p) {
  if (p === '/privacy') return shell('Privacy Policy', '<h1>Privacy <span>Policy</span></h1><p><small>Last updated: December 2026</small></p><p>This policy explains what the KingVerse chess app and its online service store about you, and why.</p><h2>What we store</h2><ul><li>Your username and the display name you choose.</li><li>If you sign in with Google or Facebook: the account ID and the name on that account. We do not store your email address or password from those services.</li><li>If you create a password account: your password, stored only as a salted hash (we cannot read it).</li><li>Your game data: points, rank, match results, streaks, friend list, and your date of birth only if you enter it.</li></ul><h2>How we use it</h2><p>Only to run the app: sign-in, saving your progress, matching you with opponents and friends, and showing other players your display name, username and points. We do not sell your data, show ads, or share it with anyone else.</p><h2>Google user data</h2><p>We use Google sign-in only to identify you. KingVerse’s use of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements.</p><h2>Where it is kept</h2><p>In a database (Upstash) and a web server (Render) located in the United States.</p><h2>Deleting your data</h2><p>You can delete your account yourself in the app (Profile, then Delete my account), which removes your account data from our database. You can also ask us to do it by contacting us ' + CONTACT + '.</p><h2>Children</h2><p>If you are under 13, please ask a parent or guardian before creating an account.</p><h2>Changes</h2><p>If this policy changes, the new version will be posted on this page.</p>');
  if (p === '/terms') return shell('Terms of Service', '<h1>Terms of <span>Service</span></h1><p><small>Last updated: December 2026</small></p><p>By using KingVerse you agree to these terms.</p><h2>Using the app</h2><p>KingVerse is a free chess game. Play fair, be respectful to other players, and do not cheat, attack or overload the service, or use someone else’s account.</p><h2>Accounts</h2><p>You are responsible for keeping your password safe. We may suspend or remove accounts that break these terms.</p><h2>Points and ranks</h2><p>Points, ranks and streaks are just for fun. They have no money value and may be reset or changed.</p><h2>No guarantee</h2><p>The service is provided “as is”, without promises that it will always be available or free of mistakes. It runs on free hosting and may sleep, restart, change or stop at any time. To the extent the law allows, we are not responsible for any loss from using the app.</p><h2>Contact</h2><p>Questions? Contact us ' + CONTACT + '.</p>');
  return shell('Home', '<h1>King<span>Verse</span></h1><p>KingVerse is a free chess app. Play the computer, play a friend on one phone, challenge friends online, meet random opponents, solve a daily puzzle and earn ranks and streaks.</p><p>This website is the online service behind the app. It keeps player accounts and runs online matches.</p><p>Read our <a href="/privacy">Privacy Policy</a> and <a href="/terms">Terms of Service</a>.</p>');
}

/* ---------- HTTP ---------- */
const R = (res, c, o) => { res.writeHead(c, { ...CORS, 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
const readBody = q => new Promise(res => { let b = ''; q.on('data', c => { b += c; if (b.length > 4096) q.destroy(); }); q.on('end', () => { try { res(JSON.parse(b || '{}')); } catch (e) { res({}); } }); });
const str = (v, n) => String(v == null ? '' : v).slice(0, n);
const cnt = o => ({ n: Math.max(0, Math.min(99999, parseInt(o && o.n) || 0)), d: str(o && o.d, 12), s: str(o && o.s, 12) });

http.createServer(async (q, res) => {
  try {
    const u = new URL(q.url, 'http://x'), p = u.pathname, ip = (q.headers['x-forwarded-for'] || q.socket.remoteAddress || '').split(',')[0].trim();
    if (q.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }

    // old code-based relay
    const g = (u.searchParams.get('g') || '').replace(/[^a-z0-9]/g, '').slice(0, 12), pid = (u.searchParams.get('p') || '').slice(0, 16);
    if (p === '/ev' && g && pid) {
      res.writeHead(200, { ...CORS, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' });
      const room = relay[g] = relay[g] || new Map();
      if (room.size >= 2 && !room.has(pid)) { res.write('data: {"k":"full"}\n\n'); return res.end(); }
      room.set(pid, res); res.write(':ok\n\n');
      const ka = setInterval(() => res.write(':\n\n'), 20000);
      q.on('close', () => { clearInterval(ka); if (room.get(pid) === res) room.delete(pid); if (!room.size && relay[g] === room) delete relay[g]; });
      return;
    }
    if (p === '/send' && q.method === 'POST' && g && pid) {
      const msg = JSON.stringify(await readBody(q));
      for (const [id, r] of relay[g] || []) if (id !== pid) r.write('data: ' + msg + '\n\n');
      res.writeHead(204, CORS); return res.end();
    }

    // accounts
    if (p === '/api/signup' || p === '/api/login') {
      if (q.method !== 'POST') return R(res, 405, { error: 'POST only' });
      if (limited(ip, 20)) return R(res, 429, { error: 'Too many tries. Wait a minute.' });
      const b = await readBody(q), name = str(b.u, 16).toLowerCase().trim(), pw = str(b.p, 64);
      if (!/^[a-z0-9_]{3,16}$/.test(name)) return R(res, 400, { error: 'Username: 3-16 letters, numbers or _' });
      if (pw.length < 6) return R(res, 400, { error: 'Password needs at least 6 characters' });
      let x = await getUser(name);
      if (p === '/api/signup') {
        if (x) return R(res, 409, { error: 'That username is taken' });
        const salt = crypto.randomBytes(16).toString('hex');
        x = { u: name, name: str(b.name, 20).trim() || name, dob: '', salt, hash: await hashPw(pw, salt), pts: 400, st: { cpu: [0, 0, 0], friend: [0, 0, 0], random: [0, 0, 0] }, sk: cnt(), pk: cnt(), fr: [], created: Date.now() };
        await saveUser(x);
      } else if (!x || !x.hash || (await hashPw(pw, x.salt)) !== x.hash) return R(res, 401, { error: 'Wrong username or password' });
      return R(res, 200, { token: await newToken(name), me: await pub(x) });
    }
    // Google / Facebook sign-in through the phone's browser
    if (p === '/api/config') return R(res, 200, { google: !!(PROV.google.id && PROV.google.secret), facebook: !!(PROV.facebook.id && PROV.facebook.secret) });
    if (p === '/api/sso/start') {
      if (q.method !== 'POST') return R(res, 405, { error: 'POST only' });
      if (limited(ip + 's', 30)) return R(res, 429, { error: 'Too many tries. Wait a minute.' });
      const b = await readBody(q), pv = str(b.p, 10);
      if (!PROV[pv] || !PROV[pv].id || !PROV[pv].secret) return R(res, 400, { error: 'That sign-in is not turned on' });
      const al = 'abcdefghjkmnpqrstuvwxyz23456789'; let code = ''; for (let i = 0; i < 10; i++) code += al[crypto.randomInt(al.length)];
      pend.set(code, { pv, t: Date.now(), st: 'wait' });
      return R(res, 200, { code, url: baseUrl(q) + '/sso/go?c=' + code });
    }
    if (p === '/sso/go') {
      const c = str(u.searchParams.get('c'), 12), v = pend.get(c);
      if (!v) { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(page('Link expired', 'Go back to the app and tap sign in again.')); }
      const pr = PROV[v.pv], qs = new URLSearchParams({ client_id: pr.id, redirect_uri: baseUrl(q) + '/sso/cb', response_type: 'code', scope: pr.scope, state: c });
      if (v.pv === 'google') qs.set('prompt', 'select_account');
      res.writeHead(302, { Location: pr.auth + '?' + qs }); return res.end();
    }
    if (p === '/sso/cb') {
      const v = pend.get(str(u.searchParams.get('state'), 12)), code = u.searchParams.get('code');
      res.writeHead(200, { 'Content-Type': 'text/html' });
      if (!v || !code) return res.end(page('Sign-in failed', 'Go back to the app and try again.'));
      try { const x = await ssoUser(v.pv, await ssoProfile(v.pv, code, baseUrl(q) + '/sso/cb')); v.st = 'ok'; v.u = x.u; return res.end(page('Signed in ✔', 'You can close this page and go back to the app.')); }
      catch (e) { console.error('sso', e.message); return res.end(page('Sign-in failed', 'Go back to the app and try again.')); }
    }
    if (p === '/api/sso/poll') {
      if (limited(ip + 'p', 200)) return R(res, 429, { error: 'Slow down' });
      const c = str(u.searchParams.get('c'), 12), v = pend.get(c);
      if (!v) return R(res, 410, { error: 'expired' });
      if (v.st !== 'ok') return R(res, 200, { wait: 1 });
      pend.delete(c); return R(res, 200, { token: await newToken(v.u), me: await pub(await getUser(v.u)) });
    }
    if (p === '/' || p === '/privacy' || p === '/terms') { res.writeHead(200, { ...CORS, 'Content-Type': 'text/html; charset=utf-8' }); return res.end(sitePage(p)); }
    if (!p.startsWith('/api/')) { res.writeHead(404, CORS); return res.end(); }

    // everything below needs a signed-in user
    const au = (q.headers.authorization || '').replace(/^Bearer /, '') || u.searchParams.get('t');
    const me = await userOf(au); if (!me) return R(res, 401, { error: 'Please sign in again' });
    const X = await getUser(me); if (!X) return R(res, 401, { error: 'Account not found' });

    if (p === '/api/events') {
      res.writeHead(200, { ...CORS, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' });
      const first = !isOn(me); if (!conns.has(me)) conns.set(me, new Set()); conns.get(me).add(res); off.delete(me);
      res.write('data: ' + JSON.stringify({ k: 'hello', u: me }) + '\n\n');
      if (first) presence(me, true);
      const gid = inGame.get(me), gm = gid && games.get(gid);
      if (gm && !gm.over) { const c = gm.w === me ? 'w' : 'b', o = await getUser(other(gm, me)); res.write('data: ' + JSON.stringify({ k: 'game', g: gm.id, me: c, opp: { u: o.u, name: o.name, pts: o.pts }, tc: gm.tc, rated: gm.rated, kind: gm.kind, mv: gm.mv, clk: gm.clk }) + '\n\n'); }
      q.on('close', () => { const s = conns.get(me); if (s) { s.delete(res); if (!s.size) { conns.delete(me); off.set(me, Date.now()); queue = queue.filter(e => e.u !== me); presence(me, false); } } });
      return;
    }

    const b = q.method === 'POST' ? await readBody(q) : {};
    if (p === '/api/delete') {
      if (q.method !== 'POST' || b.confirm !== 'DELETE') return R(res, 400, { error: 'Type DELETE to confirm' });
      if (inGame.has(me)) return R(res, 400, { error: 'Finish or resign your current game first' });
      queue = queue.filter(e => e.u !== me);
      for (const f of X.fr) { const y = await getUser(f); if (y) { y.fr = y.fr.filter(z => z !== me); await saveUser(y); } }
      if (X.sso) await ddel('s:' + X.sso);
      await ddel('u:' + me); cache.delete(me);
      for (const [c, v] of chals) if (v.from === me || v.to === me) chals.delete(c);
      const s = conns.get(me); conns.delete(me); off.delete(me); if (s) for (const r of s) r.end();
      return R(res, 200, { ok: 1 });
    }
    if (p === '/api/me') {
      if (q.method === 'POST') {
        if (b.name != null) X.name = str(b.name, 20).trim() || X.name;
        if (b.dob != null) X.dob = str(b.dob, 10);
        if (b.sk) X.sk = cnt(b.sk); if (b.pk) X.pk = cnt(b.pk);
        await saveUser(X);
      }
      return R(res, 200, await pub(X));
    }
    if (p === '/api/cpu') {
      const r = ['w', 'l', 'd'].includes(b.res) ? b.res : 'd', lv = Math.max(0, Math.min(2, parseInt(b.lv) || 0));
      X.st.cpu[r === 'w' ? 0 : r === 'l' ? 1 : 2]++; let d = 0;
      if (b.rated) { d = delta(X.pts, [400, 800, 1200][lv], r); X.pts = Math.max(0, X.pts + d); }
      await saveUser(X); return R(res, 200, { pts: X.pts, d, st: X.st });
    }
    if (p === '/api/friend') {
      const t = str(b.u, 16).toLowerCase().trim(), Y = await getUser(t);
      if (!Y || t === me) return R(res, 404, { error: 'No player with that username' });
      if (!X.fr.includes(t)) { if (X.fr.length >= 100) return R(res, 400, { error: 'Friend list is full' }); X.fr.push(t); await saveUser(X); }
      if (!Y.fr.includes(me) && Y.fr.length < 100) { Y.fr.push(me); await saveUser(Y); }
      return R(res, 200, await pub(X));
    }
    if (p === '/api/queue') {
      if (inGame.has(me)) return R(res, 400, { error: 'You are already in a game' });
      queue = queue.filter(e => e.u !== me);
      const tc = Math.max(0, Math.min(7200000, parseInt(b.tc) || 0)), rated = !!b.rated, e = { u: me, tc, rated, pts: X.pts, t: Date.now() };
      const j = queue.findIndex(z => z.tc === tc && z.rated === rated && (Math.abs(z.pts - X.pts) <= 300 || Date.now() - z.t > 15000));
      if (j >= 0) { const z = queue.splice(j, 1)[0]; await mkGame(z.u, me, tc, rated, 'random', 'r'); return R(res, 200, { ok: 1, matched: 1 }); }
      queue.push(e); return R(res, 200, { ok: 1, waiting: 1 });
    }
    if (p === '/api/unqueue') { queue = queue.filter(e => e.u !== me); return R(res, 200, { ok: 1 }); }
    if (p === '/api/challenge') {
      const t = str(b.u, 16).toLowerCase();
      if (!X.fr.includes(t)) return R(res, 400, { error: 'Add them as a friend first' });
      if (!isOn(t)) return R(res, 400, { error: 'Your friend is offline right now' });
      if (inGame.has(t) || inGame.has(me)) return R(res, 400, { error: 'Someone is already in a game' });
      const id = crypto.randomBytes(4).toString('hex'), tc = Math.max(0, Math.min(7200000, parseInt(b.tc) || 0));
      chals.set(id, { from: me, to: t, tc, rated: !!b.rated, color: b.color === 'w' || b.color === 'b' ? b.color : 'r', t: Date.now() });
      send(t, { k: 'chal', id, from: { u: me, name: X.name, pts: X.pts }, tc, rated: !!b.rated, color: chals.get(id).color });
      return R(res, 200, { ok: 1, id });
    }
    if (p === '/api/accept' || p === '/api/decline' || p === '/api/cancel') {
      const c = chals.get(str(b.id, 8)); if (!c) return R(res, 404, { error: 'Challenge expired' });
      if (p === '/api/cancel') { if (c.from !== me) return R(res, 403, { error: 'Not yours' }); chals.delete(b.id); send(c.to, { k: 'cancel', id: b.id }); return R(res, 200, { ok: 1 }); }
      if (c.to !== me) return R(res, 403, { error: 'Not for you' });
      chals.delete(b.id);
      if (p === '/api/decline') { send(c.from, { k: 'decl', u: me }); return R(res, 200, { ok: 1 }); }
      if (inGame.has(c.from) || inGame.has(me)) return R(res, 400, { error: 'Someone is already in a game' });
      await mkGame(c.from, me, c.tc, c.rated, 'friend', c.color); return R(res, 200, { ok: 1 });
    }
    if (p === '/api/move') { const [c, o] = await onMove(me, b); return R(res, c, o); }
    if (p === '/api/resign') {
      const gm = games.get(str(b.g, 12)); if (!gm || gm.over || (gm.w !== me && gm.b !== me)) return R(res, 400, { error: 'no game' });
      await endGame(gm, gm.w === me ? 'b' : 'w', 'resign'); return R(res, 200, { ok: 1 });
    }
    if (p === '/api/game') {
      const gm = games.get(str(u.searchParams.get('g'), 12)); if (!gm || (gm.w !== me && gm.b !== me)) return R(res, 404, { error: 'no game' });
      return R(res, 200, { mv: gm.mv, clk: gm.clk, over: gm.over });
    }
    return R(res, 404, { error: 'unknown' });
  } catch (e) { console.error(e); try { R(res, 500, { error: 'Server error' }); } catch (x) { } }
}).listen(PORT, () => console.log('KingVerse server on port ' + PORT + (UP ? ' (permanent storage)' : ' (memory storage: accounts reset on restart)')));
