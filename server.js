require('dotenv').config();
const express = require('express');
const path = require('path');

const KEY = process.env.GROQ_API_KEY;
const API = process.env.GROQ_BASE || 'https://api.groq.com/openai/v1';
const CHAT_MODEL = process.env.LLM_MODEL || 'openai/gpt-oss-120b';
const VISION_MODEL = process.env.LLM_VISION_MODEL || 'qwen/qwen3.6-27b';
const STT_MODEL = process.env.STT_MODEL || 'whisper-large-v3-turbo';
const LANGS = { en: 'English', hi: 'Hindi (Devanagari script)', or: 'Odia (Odia script)' };

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '8mb' }));

// Basic per-IP rate limit: 300 requests per minute per IP (stats excluded)
const hits = new Map();
setInterval(() => hits.clear(), 10 * 60 * 1000).unref();
app.use('/api', (req, res, next) => {
  if (req.path === '/stats') return next();
  const now = Date.now();
  const a = (hits.get(req.ip) || []).filter((t) => now - t < 60000);
  a.push(now);
  hits.set(req.ip, a);
  if (a.length > 300) return res.status(429).json({ error: 'BUSY' });
  next();
});

async function groq(route, init) {
  if (!KEY) throw new Error('NO_KEY');
  const r = await fetch(API + route, {
    ...init,
    headers: { Authorization: 'Bearer ' + KEY, ...(init.headers || {}) },
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error((j.error && j.error.message) || 'UPSTREAM');
    e.status = r.status;
    throw e;
  }
  return j;
}

function fail(res, e) {
  console.error('[error]', e.message);
  if (e.message === 'NO_KEY' || e.status === 401) return res.status(500).json({ error: 'NO_KEY' });
  if (e.status === 429) return res.status(429).json({ error: 'BUSY' });
  res.status(502).json({ error: 'SERVER' });
}

app.get('/api/health', (req, res) => res.json({ ok: true, key: !!KEY }));

// Text chat
/* Strip markdown so replies show (and speak) as clean plain text */
function plainText(t) {
  return String(t)
    .split('\n')
    .map((line) => {
      let l = line.trim();
      if (/^\|?[\s:|-]+\|?$/.test(l) && l.includes('-') && l.includes('|')) return null; // table divider row
      if (l.startsWith('|')) l = l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim()).filter(Boolean).join(' - ');
      l = l.replace(/^#{1,6}\s*/, '');            // headings
      l = l.replace(/^>\s?/, '');                 // quotes
      l = l.replace(/^[-*+]\s+/, '• ');           // bullets
      l = l.replace(/(\*\*|__)(.*?)\1/g, '$2');   // bold
      l = l.replace(/(^|[\s(])[*_]([^*_\n]+)[*_](?=[\s).,!?]|$)/g, '$1$2'); // italic
      l = l.replace(/`([^`]*)`/g, '$1');          // inline code
      l = l.replace(/\*\*/g, '');                 // any leftover **
      return l;
    })
    .filter((l) => l !== null)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

app.post('/api/chat', async (req, res) => {
  try {
    const { messages, lang, context } = req.body || {};
    const L = LANGS[lang] || LANGS.en;
    const msgs = (Array.isArray(messages) ? messages : [])
      .filter((m) => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
    if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return res.status(400).json({ error: 'BAD' });

    let system =
      `You are Krishi Sahayak, a farming advisor for small Indian farmers. Reply ONLY in ${L}. ` +
      'Use very simple words and short lines. Plain text only: NEVER use markdown, asterisks, hash signs, tables or emojis. For steps write 1. 2. 3. on separate lines. Maximum 100 words and 6 short lines. ' +
      'Give concrete steps with quantities per acre, Indian units and Indian crop seasons. ' +
      'For pesticides give the dose, safety caution, and tell the farmer to follow the label and ask the local KVK or agriculture officer. ' +
      'For government schemes (PM-KISAN, PMFBY, KCC) explain who is eligible and how to apply, and tell the farmer to verify on the official site or helpline. ' +
      'Use mandi prices only if they appear in the farm context (live Agmarknet data), naming the market and date; otherwise say you have no live price and point to eNAM, Agmarknet or the local mandi. ' +
      'If unsure, say so. If the question is not about farming, politely steer back to farming.';
    if (typeof context === 'string' && context) system += '\nFarm context (use it): ' + context.slice(0, 700);

    const j = await groq('/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: CHAT_MODEL,
        temperature: Number(process.env.LLM_TEMPERATURE || 0.3),
        max_tokens: Number(process.env.LLM_MAX_TOKENS || 2000),
        ...(CHAT_MODEL.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' } : {}),
        messages: [{ role: 'system', content: system }, ...msgs],
      }),
    });
    let reply = ((j.choices && j.choices[0] && j.choices[0].message.content) || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
    reply = plainText(reply);
    if (!reply) throw new Error('EMPTY');
    bump('chat', lang);
    res.json({ reply });
  } catch (e) {
    fail(res, e);
  }
});

// Crop photo diagnosis
app.post('/api/vision', async (req, res) => {
  try {
    const { image, lang } = req.body || {};
    if (typeof image !== 'string' || !image.startsWith('data:image/')) return res.status(400).json({ error: 'BAD' });
    const L = LANGS[lang] || LANGS.en;
    const prompt =
      'You are a plant pathologist for Indian farmers. Look at the image. Reply with JSON only: ' +
      '{"is_plant":boolean,"healthy":boolean,"crop":string,"problem":string,"crop_en":string,"problem_en":string,"confidence":number 0-100,"cause":string,"organic":string,"chemical":string,"prevention":string}. ' +
      `Write all string values in ${L}, simple words, each under 40 words. If the image is not a crop or plant set is_plant false. ` +
      'If the plant looks healthy, say healthy in problem. In chemical give the active ingredient, dose per litre of water, ' +
      'and tell the farmer to wear gloves and a mask, follow the label, and ask the local KVK or agriculture officer before spraying. ' +
      'crop_en and problem_en are always short plain English names (example: Rice, Leaf blast) for record keeping. Lower the confidence when unsure. Never invent certainty.';
    const j = await groq('/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: VISION_MODEL,
        temperature: 0.2,
        max_tokens: 2000,
        response_format: { type: 'json_object' },
        messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: image } }] }],
      }),
    });
    const raw = ((j.choices && j.choices[0] && j.choices[0].message.content) || '').replace(/<think>[\s\S]*?<\/think>/g, '');
    const m = raw.match(/\{[\s\S]*\}/);
    const o = JSON.parse(m ? m[0] : raw);
    const s = (v) => (typeof v === 'string' ? v : v == null ? '' : String(v));
    bump('photo', lang);
    res.json({
      is_plant: o.is_plant !== false,
      healthy: o.healthy === true,
      crop_en: s(o.crop_en),
      problem_en: s(o.problem_en),
      crop: s(o.crop),
      problem: s(o.problem),
      confidence: Math.max(0, Math.min(100, Math.round(Number(o.confidence) || 0))),
      cause: s(o.cause),
      organic: s(o.organic),
      chemical: s(o.chemical),
      prevention: s(o.prevention),
    });
  } catch (e) {
    fail(res, e);
  }
});

// Speech to text fallback (Whisper). Body is the raw audio blob.
app.post('/api/stt', express.raw({ type: '*/*', limit: '8mb' }), async (req, res) => {
  try {
    if (!Buffer.isBuffer(req.body) || req.body.length < 500) return res.status(400).json({ error: 'BAD' });
    const type = (req.headers['content-type'] || 'audio/webm').split(';')[0];
    const ext = type.includes('mp4') ? 'mp4' : type.includes('ogg') ? 'ogg' : type.includes('wav') ? 'wav' : 'webm';
    const form = new FormData();
    form.append('file', new Blob([req.body], { type }), 'speech.' + ext);
    form.append('model', STT_MODEL);
    form.append('temperature', '0');
    form.append('response_format', 'json');
    // Whisper has no Odia code, so Odia is auto-detected
    const lang = req.query.lang;
    if (lang === 'en' || lang === 'hi') form.append('language', lang);
    const j = await groq('/audio/transcriptions', { method: 'POST', body: form });
    bump('voice', lang);
    res.json({ text: (j.text || '').trim() });
  } catch (e) {
    fail(res, e);
  }
});


/* ---------- Live mandi prices (Agmarknet via data.gov.in) ---------- */
const MANDI_ID = '9ef84268-d588-465a-a308-a864a43d0070';
const CROPS = { paddy: ['paddy', 'rice'], potato: ['potato'], onion: ['onion'], tomato: ['tomato'], maize: ['maize'], groundnut: ['groundnut'], brinjal: ['brinjal'], arhar: ['arhar', 'tur'] };
const mcache = new Map();
const pick = (x, ...n) => { for (const k of n) if (x[k] != null && x[k] !== '') return x[k]; return ''; };
const num = (v) => Number(String(v).replace(/,/g, '')) || 0;
const day = (s) => { const m = String(s).match(/(\d+)\/(\d+)\/(\d+)/); return m ? +m[3] * 10000 + +m[2] * 100 + +m[1] : 0; };

const govFetch = async (u) => {
  const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' } });
  const txt = await r.text();
  let j = {}; try { j = JSON.parse(txt); } catch (_) {}
  if (!r.ok || (j.message && !j.records)) {
    console.log('[mandi] HTTP', r.status, txt.slice(0, 300));
    const e = new Error(j.message || 'MANDI'); e.status = r.ok ? 403 : r.status; throw e;
  }
  return j;
};

app.get('/api/mandi', async (req, res) => {
  try {
    const keys = CROPS[req.query.crop];
    if (!keys) return res.status(400).json({ error: 'BAD' });
    if (!process.env.DATA_GOV_API_KEY) return res.status(500).json({ error: 'NO_DATA_KEY' });
    const state = process.env.MANDI_STATE || 'Odisha';
    let all = mcache.get(state);
    if (!all || Date.now() - all.t > 30 * 60000) {
      let records = [];
      for (const f of ['state.keyword', 'state']) {
        const u = `${process.env.MANDI_BASE || 'https://api.data.gov.in/resource'}/${MANDI_ID}?api-key=${encodeURIComponent(process.env.DATA_GOV_API_KEY)}&format=json&limit=1000&filters%5B${f}%5D=${encodeURIComponent(state)}`;
        const j = await govFetch(u);
        records = j.records || [];
        if (records.length) break;
      }
      all = { t: Date.now(), rows: records };
      mcache.set(state, all);
    }
    const hasCrop = (x) => keys.some((k) => String(pick(x, 'commodity', 'Commodity')).toLowerCase().includes(k));
    let rows = all.rows.filter(hasCrop);
    let usedState = state;
    if (!rows.length) {
      const j = await govFetch(`${process.env.MANDI_BASE || 'https://api.data.gov.in/resource'}/${MANDI_ID}?api-key=${encodeURIComponent(process.env.DATA_GOV_API_KEY)}&format=json&limit=5000`);
      rows = (j.records || []).filter(hasCrop);
      usedState = 'India';
    }
    const latest = Math.max(0, ...rows.map((x) => day(pick(x, 'arrival_date', 'Arrival_Date'))));
    rows = rows.filter((x) => day(pick(x, 'arrival_date', 'Arrival_Date')) === latest).slice(0, 6).map((x) => ({
      market: String(pick(x, 'market', 'Market')),
      district: String(pick(x, 'district', 'District')),
      variety: String(pick(x, 'variety', 'Variety')),
      min: num(pick(x, 'min_price', 'Min_x0020_Price', 'min_x0020_price')),
      max: num(pick(x, 'max_price', 'Max_x0020_Price', 'max_x0020_price')),
      modal: num(pick(x, 'modal_price', 'Modal_x0020_Price', 'modal_x0020_price')),
      date: String(pick(x, 'arrival_date', 'Arrival_Date')),
    }));
    bump('mandi');
    res.json({ state: usedState, rows });
  } catch (e) {
    if (e.status === 401 || e.status === 403) { console.error('[error] MANDI key rejected by data.gov.in'); return res.status(502).json({ error: 'MANDI_KEY' }); }
    fail(res, e);
  }
});

/* ---------- Community disease alerts (opt-in, location rounded to ~5 km) ---------- */
const fs = require('fs');
const DB = path.join(__dirname, 'data', 'reports.json');
const readDB = () => { try { return JSON.parse(fs.readFileSync(DB, 'utf8')); } catch (_) { return []; } };
const writeDB = (a) => { fs.mkdirSync(path.dirname(DB), { recursive: true }); fs.writeFileSync(DB, JSON.stringify(a)); };
const reportHits = new Map();

app.post('/api/report', (req, res) => {
  const { crop, problem, lat, lon } = req.body || {};
  const la = Number(lat), lo = Number(lon);
  if (!crop || !problem || !isFinite(la) || !isFinite(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) return res.status(400).json({ error: 'BAD' });
  const now = Date.now();
  const a = (reportHits.get(req.ip) || []).filter((t) => now - t < 3600000);
  if (a.length >= 30) return res.status(429).json({ error: 'BUSY' });
  a.push(now); reportHits.set(req.ip, a);
  const q = (n) => Math.round(n * 20) / 20;
  const db = readDB().filter((r) => now - r.t < 30 * 864e5).slice(-1999);
  db.push({ t: now, crop: String(crop).slice(0, 40), problem: String(problem).slice(0, 60), lat: q(la), lon: q(lo) });
  writeDB(db);
  res.json({ ok: true });
});

const km = (a, b, c, d) => {
  const r = Math.PI / 180;
  const x = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
};
app.get('/api/outbreaks', (req, res) => {
  const la = Number(req.query.lat), lo = Number(req.query.lon);
  if (!isFinite(la) || !isFinite(lo)) return res.status(400).json({ error: 'BAD' });
  const now = Date.now(), g = {};
  readDB().filter((r) => now - r.t < 14 * 864e5 && km(la, lo, r.lat, r.lon) <= 30).forEach((r) => {
    const k = r.crop.toLowerCase() + '|' + r.problem.toLowerCase();
    (g[k] = g[k] || { crop: r.crop, problem: r.problem, count: 0 }).count++;
  });
  res.json({ items: Object.values(g).sort((a, b) => b.count - a.count).slice(0, 6) });
});


/* ---------- Real usage stats, QR and live dashboard data ---------- */
const SDB = path.join(__dirname, 'data', 'stats.json');
let S = (() => { try { return JSON.parse(fs.readFileSync(SDB, 'utf8')); } catch (_) { return {}; } })();
S = { since: Date.now(), chat: 0, photo: 0, voice: 0, mandi: 0, ...S, lang: { en: 0, hi: 0, or: 0, ...(S.lang || {}) } };
let dirty = false;
const bump = (k, lang) => { S[k]++; if (lang && S.lang[lang] != null) S.lang[lang]++; dirty = true; };
setInterval(() => {
  if (!dirty) return;
  dirty = false;
  try { fs.mkdirSync(path.dirname(SDB), { recursive: true }); fs.writeFileSync(SDB, JSON.stringify(S)); } catch (_) {}
}, 5000).unref();

app.get('/api/stats', (req, res) => {
  const now = Date.now(), db = readDB(), top = {};
  db.filter((r) => now - r.t < 14 * 864e5).forEach((r) => { top[r.problem] = (top[r.problem] || 0) + 1; });
  res.json({
    ...S, reports: db.length, now,
    top: Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5),
    latest: db.slice(-6).reverse().map((r) => ({ crop: r.crop, problem: r.problem, t: r.t })),
  });
});

app.get('/api/qr', async (req, res) => {
  const u = String(req.query.url || '');
  if (!/^https?:\/\//.test(u) || u.length > 300) return res.status(400).end();
  try { res.type('image/svg+xml').send(await require('qrcode').toString(u, { type: 'svg', margin: 1 })); } catch (_) { res.status(500).end(); }
});

app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('Krishi Sahayak on http://localhost:' + PORT);
  console.log(`Models: chat=${CHAT_MODEL} vision=${VISION_MODEL} | mandi key: ${process.env.DATA_GOV_API_KEY ? 'yes' : 'NO'}`);
  if (!KEY) console.warn('WARNING: GROQ_API_KEY is missing. Copy .env.example to .env and add it.');
});
