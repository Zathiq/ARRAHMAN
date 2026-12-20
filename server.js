'use strict';
/*
 * AR-RAHMAN HAJ SERVICES – website + CMS server
 * Zero dependencies: Node.js 18+ only.  Run:  node server.js   (PORT=3000 by default)
 *
 * Public:  GET /api/content            all website content (packages, tiers, builder rates)
 *          POST /api/enquiry           enquiry / quote request from the website
 * CMS:     /admin                      admin panel (login required for every /api/admin/* call)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const PUB = path.join(ROOT, 'public');
const DATA = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, 'data');
// On a host, point DATA_DIR and UPLOADS_DIR at the persistent disk (e.g. /var/data and /var/data/uploads)
const UPLOADS = process.env.UPLOADS_DIR ? path.resolve(process.env.UPLOADS_DIR) : path.join(PUB, 'uploads');
const PORT = Number(process.env.PORT) || 3000;
const SECURE_COOKIE = process.env.COOKIE_SECURE === '1';
const SESSION_HOURS = 8;

fs.mkdirSync(DATA, { recursive: true });
fs.mkdirSync(path.join(DATA, 'backups'), { recursive: true });
fs.mkdirSync(UPLOADS, { recursive: true });

const dataFile = n => path.join(DATA, n);
function readJSON(n, def) { try { return JSON.parse(fs.readFileSync(dataFile(n), 'utf8')); } catch { return def; } }
function writeJSON(n, v) { const f = dataFile(n), tmp = f + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(v, null, 2)); fs.renameSync(tmp, f); }

/* ---------- first run ---------- */
if (!fs.existsSync(dataFile('content.json'))) fs.copyFileSync(path.join(ROOT, 'seed', 'content.json'), dataFile('content.json'));
if (!fs.existsSync(dataFile('enquiries.json'))) writeJSON('enquiries.json', []);
/* upgrade older content files with sections added later (Why Umrah, videos, languages, translations) */
(function upgradeContent() {
  const c = readJSON('content.json', null), seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'seed', 'content.json'), 'utf8'));
  if (!c) return;
  let changed = false;
  if (c.home && !c.home.why) { c.home.why = seed.home.why; changed = true; }
  if (c.home && !c.home.videos) { c.home.videos = seed.home.videos; changed = true; }
  if (c.settings && !c.settings.languages) { c.settings.languages = seed.settings.languages; changed = true; }
  if (!c.translations) { c.translations = seed.translations; changed = true; }
  if (changed) writeJSON('content.json', c);
})();

let SECRET;
if (fs.existsSync(dataFile('secret.key'))) SECRET = fs.readFileSync(dataFile('secret.key'));
else { SECRET = crypto.randomBytes(32); fs.writeFileSync(dataFile('secret.key'), SECRET); }

function hashPassword(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return { salt, hash: crypto.scryptSync(String(pw), salt, 64).toString('hex') };
}
function checkPassword(pw, rec) {
  const h = crypto.scryptSync(String(pw), rec.salt, 64);
  const ref = Buffer.from(rec.hash, 'hex');
  return h.length === ref.length && crypto.timingSafeEqual(h, ref);
}
let admin = readJSON('admin.json', null);
if (!admin) {
  const pw = process.env.ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url');
  admin = { user: process.env.ADMIN_USER || 'admin', ...hashPassword(pw), changed: new Date().toISOString() };
  writeJSON('admin.json', admin);
  if (!process.env.ADMIN_PASSWORD) {
    fs.writeFileSync(dataFile('FIRST-LOGIN.txt'),
      `AR-RAHMAN CMS – first login\n\nusername: ${admin.user}\npassword: ${pw}\n\nSign in at /admin, change the password under Account, then delete this file.\n`);
    console.log('First run: CMS login details were written to data/FIRST-LOGIN.txt');
  }
}

/* ---------- sessions (signed cookie) ---------- */
const sign = s => crypto.createHmac('sha256', SECRET).update(s).digest('base64url');
function makeToken(user) {
  const payload = Buffer.from(JSON.stringify({ u: user, exp: Date.now() + SESSION_HOURS * 3600e3, v: admin.changed })).toString('base64url');
  return payload + '.' + sign(payload);
}
function readToken(t) {
  if (!t || typeof t !== 'string' || !t.includes('.')) return null;
  const [p, s] = t.split('.');
  const expect = sign(p);
  if (s.length !== expect.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(expect))) return null;
  try {
    const o = JSON.parse(Buffer.from(p, 'base64url').toString());
    if (o.exp < Date.now() || o.v !== admin.changed) return null; // password change logs everyone out
    return o;
  } catch { return null; }
}
function cookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach(c => { const i = c.indexOf('='); if (i > 0) out[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim()); });
  return out;
}
const cookieAttrs = `Path=/; HttpOnly; SameSite=Strict${SECURE_COOKIE ? '; Secure' : ''}`;

/* ---------- rate limiting ---------- */
const hits = new Map();
function limited(key, max, windowMs) {
  const now = Date.now();
  const e = hits.get(key) || { n: 0, reset: now + windowMs };
  if (now > e.reset) { e.n = 0; e.reset = now + windowMs; }
  e.n++; hits.set(key, e);
  return e.n > max;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (now > v.reset) hits.delete(k); }, 600e3).unref();
const ipOf = req => { const xf = process.env.TRUST_PROXY === '1' && req.headers['x-forwarded-for']; return (xf ? xf.split(',').pop() : req.socket.remoteAddress || '').trim(); };

/* ---------- helpers ---------- */
const SEC_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  ...(SECURE_COOKIE ? { 'Strict-Transport-Security': 'max-age=31536000' } : {}),
  'Content-Security-Policy': [
    "default-src 'self'",
    "img-src 'self' data: blob: https:",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "script-src 'self'",
    "connect-src 'self'",
    "frame-src https://www.google.com https://maps.google.com https://www.youtube-nocookie.com https://www.youtube.com https://player.vimeo.com",
    "media-src 'self' https:",
    "base-uri 'self'", "form-action 'self'"
  ].join('; ')
};
function send(res, code, body, headers = {}) {
  const isBuf = Buffer.isBuffer(body);
  const data = isBuf || typeof body === 'string' ? body : JSON.stringify(body);
  res.writeHead(code, { ...SEC_HEADERS, 'Content-Type': isBuf || typeof body === 'string' ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(data);
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(Object.assign(new Error('Payload too large'), { code: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch { reject(Object.assign(new Error('Invalid JSON'), { code: 400 })); } });
    req.on('error', reject);
  });
}
const str = (v, max) => (typeof v === 'string' ? v : v == null ? '' : String(v)).trim().slice(0, max);

/* ---------- content validation ---------- */
function validateContent(c) {
  if (!c || typeof c !== 'object' || Array.isArray(c)) return 'Content must be an object';
  for (const k of ['settings', 'umrah', 'hajj', 'builder', 'home', 'about'])
    if (!c[k] || typeof c[k] !== 'object') return `Missing section: ${k}`;
  if (!Array.isArray(c.umrah.tiers)) return 'umrah.tiers must be a list';
  if (!Array.isArray(c.hajj.packages)) return 'hajj.packages must be a list';
  const b = c.builder;
  for (const k of ['cities', 'makkahHotels', 'madinahHotels', 'vehicles', 'legs', 'ziyarah', 'meals', 'extras', 'seasons'])
    if (!Array.isArray(b[k])) return `builder.${k} must be a list`;
  const ids = new Set();
  for (const v of b.vehicles) { if (!v.id || ids.has(v.id)) return 'Every vehicle needs a unique id'; ids.add(v.id); }
  for (const t of c.umrah.tiers) for (const s of ['quad', 'triple', 'double'])
    if (t.prices && t.prices[s] != null && !(Number(t.prices[s]) >= 0)) return `Price for ${t.name || 'tier'} (${s}) must be a number`;
  return null;
}
function backupContent() {
  const dir = path.join(DATA, 'backups');
  const name = 'content-' + new Date().toISOString().replace(/[:.]/g, '-') + '.json';
  try { fs.copyFileSync(dataFile('content.json'), path.join(dir, name)); } catch { }
  const all = fs.readdirSync(dir).filter(f => f.startsWith('content-')).sort();
  while (all.length > 30) fs.unlinkSync(path.join(dir, all.shift()));
}

/* ---------- static files ---------- */
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.mp4': 'video/mp4', '.webm': 'video/webm' };
function serveStatic(req, res, pathname) {
  let p;
  try { p = decodeURIComponent(pathname); } catch { return send(res, 400, 'Bad request'); }
  if (p.endsWith('/')) p += 'index.html';
  const inUploads = p.startsWith('/uploads/');
  const base = inUploads ? UPLOADS : PUB;
  const full = path.normalize(path.join(base, inUploads ? p.slice('/uploads'.length) : p));
  if (!full.startsWith(base + path.sep)) return send(res, 403, 'Forbidden');
  if (full.endsWith('.part')) return send(res, 404, 'Not found');
  fs.stat(full, (err, st) => {
    if (err || !st.isFile()) {
      if (!path.extname(p)) return serveStatic(req, res, p + '/'); // /admin -> /admin/index.html
      return send(res, 404, 'Not found');
    }
    const ext = path.extname(full).toLowerCase();
    const isUpload = full.startsWith(UPLOADS + path.sep);
    const lm = st.mtime.toUTCString();
    const cache = isUpload ? 'public, max-age=31536000, immutable' : ['.html', '.css', '.js'].includes(ext) ? 'no-cache' : 'public, max-age=86400';
    if (req.headers['if-modified-since'] === lm) { res.writeHead(304, { 'Cache-Control': cache, 'Last-Modified': lm }); return res.end(); }
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (range && (ext === '.mp4' || ext === '.webm')) { // video seeking
      let start = range[1] ? Number(range[1]) : st.size - Number(range[2]), end = range[1] && range[2] ? Number(range[2]) : st.size - 1;
      end = Math.min(end, st.size - 1);
      if (!(start >= 0) || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      res.writeHead(206, { ...SEC_HEADERS, 'Content-Type': TYPES[ext], 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Accept-Ranges': 'bytes', 'Last-Modified': lm, 'Cache-Control': cache });
      if (req.method === 'HEAD') return res.end();
      return fs.createReadStream(full, { start, end }).pipe(res);
    }
    res.writeHead(200, { ...SEC_HEADERS, 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Content-Length': st.size, 'Last-Modified': lm, 'Cache-Control': cache, ...(ext === '.mp4' || ext === '.webm' ? { 'Accept-Ranges': 'bytes' } : {}) });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(full).pipe(res);
  });
}

/* ---------- API ---------- */
async function api(req, res, pathname) {
  const method = req.method;
  const ip = ipOf(req);

  // public
  if (pathname === '/api/health') return send(res, 200, { ok: true });
  if (pathname === '/api/content' && method === 'GET') {
    res.writeHead(200, { ...SEC_HEADERS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' });
    return fs.createReadStream(dataFile('content.json')).pipe(res);
  }
  if (pathname === '/api/enquiry' && method === 'POST') {
    if (limited('enq:' + ip, 8, 3600e3)) return send(res, 429, { error: 'Too many requests. Please call or WhatsApp us.' });
    const b = await readBody(req, 64e3);
    if (str(b.website, 50)) return send(res, 200, { ok: true }); // honeypot
    const e = {
      id: crypto.randomUUID(), at: new Date().toISOString(), status: 'new',
      type: ['quote', 'package', 'hajj', 'contact'].includes(b.type) ? b.type : 'contact',
      name: str(b.name, 120), phone: str(b.phone, 40), email: str(b.email, 160),
      interest: str(b.interest, 200), travellers: str(b.travellers, 60), message: str(b.message, 3000),
      lang: ['en', 'ta', 'hi'].includes(b.lang) ? b.lang : 'en',
      quote: b.quote && typeof b.quote === 'object' ? {
        total: Number(b.quote.total) || 0, perPerson: Number(b.quote.perPerson) || 0,
        lines: Array.isArray(b.quote.lines) ? b.quote.lines.slice(0, 40).map(l => str(l, 200)) : []
      } : null
    };
    if (!e.name || !/^[+\d][\d\s-]{6,}$/.test(e.phone)) return send(res, 400, { error: 'Please give your name and a valid phone number.' });
    const list = readJSON('enquiries.json', []);
    list.unshift(e); if (list.length > 5000) list.length = 5000;
    writeJSON('enquiries.json', list);
    return send(res, 200, { ok: true, id: e.id });
  }

  // admin
  if (!pathname.startsWith('/api/admin/')) return send(res, 404, { error: 'Not found' });
  if (method !== 'GET' && req.headers['x-requested-with'] !== 'arh-cms') return send(res, 403, { error: 'Forbidden' });
  const route = pathname.slice('/api/admin'.length);

  if (route === '/login' && method === 'POST') {
    if (limited('login:' + ip, 6, 900e3)) return send(res, 429, { error: 'Too many attempts. Try again in 15 minutes.' });
    const b = await readBody(req, 4e3);
    const ok = str(b.user, 80) === admin.user && checkPassword(str(b.password, 200), admin);
    if (!ok) return send(res, 401, { error: 'Wrong username or password.' });
    hits.delete('login:' + ip);
    return send(res, 200, { ok: true, user: admin.user }, { 'Set-Cookie': `arh_s=${makeToken(admin.user)}; ${cookieAttrs}; Max-Age=${SESSION_HOURS * 3600}` });
  }
  if (route === '/logout' && method === 'POST') return send(res, 200, { ok: true }, { 'Set-Cookie': `arh_s=; ${cookieAttrs}; Max-Age=0` });

  const session = readToken(cookies(req).arh_s);
  if (!session) return send(res, 401, { error: 'Please sign in.' });

  if (route === '/me' && method === 'GET') return send(res, 200, { user: session.u });
  if (route === '/content' && method === 'GET') return send(res, 200, readJSON('content.json', {}));
  if (route === '/content' && method === 'PUT') {
    const b = await readBody(req, 8e6);
    const err = validateContent(b);
    if (err) return send(res, 400, { error: err });
    backupContent();
    b.updatedAt = new Date().toISOString();
    writeJSON('content.json', b);
    return send(res, 200, { ok: true, updatedAt: b.updatedAt });
  }
  if (route === '/enquiries' && method === 'GET') return send(res, 200, readJSON('enquiries.json', []));
  const em = route.match(/^\/enquiries\/([\w-]{8,64})$/);
  if (em && (method === 'PATCH' || method === 'DELETE')) {
    const list = readJSON('enquiries.json', []);
    const i = list.findIndex(x => x.id === em[1]);
    if (i < 0) return send(res, 404, { error: 'Not found' });
    if (method === 'DELETE') list.splice(i, 1);
    else { const b = await readBody(req, 4e3); if (['new', 'contacted', 'booked', 'closed'].includes(b.status)) list[i].status = b.status; list[i].note = str(b.note ?? list[i].note, 2000); }
    writeJSON('enquiries.json', list);
    return send(res, 200, { ok: true });
  }
  if (route === '/upload' && method === 'POST') {
    const b = await readBody(req, 9e6);
    const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(str(b.data, 9e6));
    if (!m) return send(res, 400, { error: 'Upload a JPG, PNG or WebP image.' });
    const buf = Buffer.from(m[2], 'base64');
    if (buf.length > 6e6) return send(res, 413, { error: 'Images must be under 6 MB.' });
    const sig = buf.subarray(0, 12).toString('hex');
    const real = sig.startsWith('ffd8ff') ? 'jpg' : sig.startsWith('89504e47') ? 'png' : (sig.startsWith('52494646') && sig.slice(16, 24) === '57454250') ? 'webp' : null;
    if (!real) return send(res, 400, { error: 'That file is not a valid image.' });
    const name = Date.now().toString(36) + '-' + crypto.randomBytes(5).toString('hex') + '.' + real;
    fs.writeFileSync(path.join(UPLOADS, name), buf);
    return send(res, 200, { ok: true, url: '/uploads/' + name });
  }
  if (route === '/upload-video' && method === 'POST') { // raw MP4 / WebM body, streamed to disk
    const type = String(req.headers['content-type'] || '').split(';')[0].trim();
    const ext = type === 'video/mp4' ? 'mp4' : type === 'video/webm' ? 'webm' : null;
    if (!ext) return send(res, 400, { error: 'Upload an MP4 or WebM video.' });
    const LIMIT = 200e6;
    if (Number(req.headers['content-length']) > LIMIT) return send(res, 413, { error: 'Videos must be under 200 MB. For longer videos, use a YouTube link.' });
    const name = Date.now().toString(36) + '-' + crypto.randomBytes(5).toString('hex') + '.' + ext;
    const tmp = path.join(UPLOADS, name + '.part');
    const ok = await new Promise(resolve => {
      const out = fs.createWriteStream(tmp); let size = 0, head = Buffer.alloc(0), bad = false;
      req.on('data', ch => {
        size += ch.length; if (head.length < 16) head = Buffer.concat([head, ch]).subarray(0, 16);
        if (size > LIMIT && !bad) { bad = true; req.unpipe(out); out.destroy(); resolve('size'); req.resume(); }
      });
      req.pipe(out);
      out.on('finish', () => { if (bad) return; const sig = head.toString('hex'); resolve(ext === 'mp4' ? head.subarray(4, 8).toString() === 'ftyp' : sig.startsWith('1a45dfa3')); });
      out.on('error', () => resolve(false)); req.on('error', () => resolve(false));
    });
    if (ok !== true) { try { fs.unlinkSync(tmp); } catch { } return send(res, ok === 'size' ? 413 : 400, { error: ok === 'size' ? 'Videos must be under 200 MB.' : 'That file is not a valid video.' }); }
    fs.renameSync(tmp, path.join(UPLOADS, name));
    return send(res, 200, { ok: true, url: '/uploads/' + name });
  }
  if (route === '/password' && method === 'POST') {
    const b = await readBody(req, 4e3);
    if (!checkPassword(str(b.current, 200), admin)) return send(res, 400, { error: 'Current password is wrong.' });
    const next = str(b.next, 200);
    if (next.length < 10) return send(res, 400, { error: 'Use at least 10 characters.' });
    admin = { user: admin.user, ...hashPassword(next), changed: new Date().toISOString() };
    writeJSON('admin.json', admin);
    try { fs.unlinkSync(dataFile('FIRST-LOGIN.txt')); } catch { }
    return send(res, 200, { ok: true }, { 'Set-Cookie': `arh_s=${makeToken(admin.user)}; ${cookieAttrs}; Max-Age=${SESSION_HOURS * 3600}` });
  }
  if (route === '/backups' && method === 'GET') {
    const dir = path.join(DATA, 'backups');
    return send(res, 200, fs.readdirSync(dir).filter(f => /^content-[\w-]+\.json$/.test(f)).sort().reverse().map(f => ({ name: f, size: fs.statSync(path.join(dir, f)).size })));
  }
  const bm = route.match(/^\/backups\/(content-[\w-]+\.json)\/restore$/);
  if (bm && method === 'POST') {
    const f = path.join(DATA, 'backups', bm[1]);
    if (!fs.existsSync(f)) return send(res, 404, { error: 'Backup not found' });
    const c = JSON.parse(fs.readFileSync(f, 'utf8'));
    const err = validateContent(c); if (err) return send(res, 400, { error: err });
    backupContent(); writeJSON('content.json', c);
    return send(res, 200, { ok: true });
  }
  return send(res, 404, { error: 'Not found' });
}

const server = http.createServer(async (req, res) => {
  let pathname;
  try { pathname = new URL(req.url, 'http://x').pathname; } catch { return send(res, 400, 'Bad request'); }
  try {
    if (pathname.startsWith('/api/')) return await api(req, res, pathname);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
    return serveStatic(req, res, pathname);
  } catch (e) {
    if (!res.headersSent) send(res, e.code >= 400 && e.code < 600 ? e.code : 500, { error: e.code ? e.message : 'Server error' });
    if (!e.code) console.error(e);
  }
});
process.on('SIGTERM', () => server.close(() => process.exit(0)));
server.listen(PORT, process.env.HOST || '127.0.0.1', () => console.log(`AR-RAHMAN website on http://localhost:${PORT}  ·  CMS on http://localhost:${PORT}/admin`));
