'use strict';
const $ = (s) => document.querySelector(s);
const LOC = { en: 'en-IN', hi: 'hi-IN', or: 'or-IN' };
const J = { 'Content-Type': 'application/json' };

const T = {
  en: {
    title: 'Krishi Sahayak', ph: 'Ask about crops, pests, soil...', send: 'Send', speak: 'Speak', photo: 'Photo',
    weather: 'Weather', newchat: 'New chat', mute: 'Mute voice', unmute: 'Unmute voice',
    empty: 'Speak your question, type it, or take a photo of your crop.',
    q1: 'Which fertilizer for paddy in kharif?', q2: 'How do I apply for PM-KISAN?',
    q3: 'Insects are attacking my paddy. What to do?', q4: 'How do I get crop insurance?',
    listening: 'Listening...', speakCloser: 'Speak closer to the phone', thinking: 'Thinking',
    noSpeech: 'No voice heard. Tap Speak again or type below.', sttWorking: 'Understanding your voice...',
    micDenied: 'Microphone is blocked. Allow it in browser settings, or type below.',
    noMic: 'No microphone found. Type your question below.', micFail: 'Microphone could not start. Type below.',
    needHttps: 'Microphone and camera need a secure (HTTPS) page.',
    camDenied: 'Camera is blocked. Pick a photo from the gallery.', noCam: 'No camera found. Pick a photo from the gallery.',
    capture: 'Capture', gallery: 'Gallery', close: 'Close', analyzing: 'Checking your photo',
    crop: 'Crop', problem: 'Problem', conf: 'Confidence', cause: 'Cause', organic: 'Organic remedy',
    chemical: 'Chemical remedy', prevention: 'Prevention',
    notPlant: 'No crop or plant seen. Take a clear photo of the leaf or plant.',
    locDenied: 'Location is blocked. Allow it in settings.', wxLoading: 'Checking weather...',
    wxQ: 'Based on my farm weather, give sowing and irrigation advice for today.',
    noVoice: 'No voice for this language on your phone. Read the written answer.',
    offline: 'No internet. You can read old answers.', errNet: 'Internet problem. Try again.',
    errKey: 'Server setup incomplete (API key missing).', errBusy: 'Server is busy. Try again in a minute.',
    errServer: 'Something went wrong. Try again.', retry: 'Try again',
    mandi: 'Mandi price', alerts: 'Nearby alerts', pickCrop: 'Which crop price?',
    mandiQ: 'Using these live mandi prices, should I sell now or wait? Explain simply.',
    noMandi: 'No recent price found for this crop in Odisha markets.', noMandiKey: 'Mandi data key missing. Add DATA_GOV_API_KEY on the server.', mandiKeyBad: 'Live mandi prices are not available right now. Please check eNAM or your local mandi.',
    perQ: 'per quintal', shareRep: 'Warn nearby farmers', shared: 'Thank you! Nearby farmers will see this alert.',
    alertsNone: 'No disease reports near you in the last 14 days.', alertsHead: 'Reports within 30 km, last 14 days', reports: 'reports',
    crops: { paddy: 'Paddy', potato: 'Potato', onion: 'Onion', tomato: 'Tomato', maize: 'Maize', groundnut: 'Groundnut', brinjal: 'Brinjal', arhar: 'Tur (Arhar)' },
  },
  hi: {
    title: 'कृषि सहायक', ph: 'फसल, रोग, खाद के बारे में पूछें...', send: 'भेजें', speak: 'बोलें', photo: 'फोटो',
    weather: 'मौसम', newchat: 'नई चैट', mute: 'आवाज़ बंद', unmute: 'आवाज़ चालू',
    empty: 'अपना सवाल बोलें, लिखें या फसल की फोटो लें।',
    q1: 'खरीफ धान में कौन सी खाद डालूं?', q2: 'पीएम-किसान में आवेदन कैसे करूं?',
    q3: 'धान में कीड़े लगें तो क्या करूं?', q4: 'फसल बीमा कैसे कराऊं?',
    listening: 'सुन रहा हूं...', speakCloser: 'फोन पास लाकर बोलें', thinking: 'सोच रहा हूं',
    noSpeech: 'आवाज़ नहीं सुनाई दी। फिर से बोलें या नीचे लिखें।', sttWorking: 'आवाज़ समझ रहा हूं...',
    micDenied: 'माइक की अनुमति बंद है। ब्राउज़र सेटिंग में चालू करें, या नीचे लिखें।',
    noMic: 'माइक नहीं मिला। नीचे लिखकर पूछें।', micFail: 'माइक चालू नहीं हो सका। नीचे लिखें।',
    needHttps: 'माइक और कैमरे के लिए सुरक्षित (HTTPS) पेज चाहिए।',
    camDenied: 'कैमरे की अनुमति बंद है। गैलरी से फोटो चुनें।', noCam: 'कैमरा नहीं मिला। गैलरी से फोटो चुनें।',
    capture: 'फोटो खींचें', gallery: 'गैलरी', close: 'बंद करें', analyzing: 'फोटो जांच रहा हूं',
    crop: 'फसल', problem: 'समस्या', conf: 'भरोसा', cause: 'कारण', organic: 'जैविक उपाय',
    chemical: 'रासायनिक उपाय', prevention: 'बचाव',
    notPlant: 'फोटो में फसल या पौधा नहीं दिखा। पत्ती या पौधे की साफ़ फोटो लें।',
    locDenied: 'लोकेशन की अनुमति बंद है। सेटिंग में चालू करें।', wxLoading: 'मौसम देख रहा हूं...',
    wxQ: 'मेरे खेत के मौसम के हिसाब से आज बुवाई और सिंचाई की सलाह दें।',
    noVoice: 'इस भाषा की आवाज़ फोन में नहीं है। लिखा हुआ जवाब पढ़ें।',
    offline: 'इंटरनेट नहीं है। पुराने जवाब देख सकते हैं।', errNet: 'इंटरनेट की समस्या। फिर कोशिश करें।',
    errKey: 'सर्वर की सेटिंग अधूरी है (API key नहीं मिली)।', errBusy: 'सर्वर व्यस्त है। एक मिनट बाद कोशिश करें।',
    errServer: 'कुछ गड़बड़ हुई। फिर कोशिश करें।', retry: 'फिर कोशिश करें',
    mandi: 'मंडी भाव', alerts: 'आसपास चेतावनी', pickCrop: 'किस फसल का भाव?',
    mandiQ: 'इन ताज़ा मंडी भावों के हिसाब से अभी बेचूं या रुकूं? आसान भाषा में बताएं।',
    noMandi: 'ओडिशा की मंडियों में इस फसल का ताज़ा भाव नहीं मिला।', noMandiKey: 'मंडी डेटा की key नहीं है। सर्वर में DATA_GOV_API_KEY जोड़ें।', mandiKeyBad: 'अभी ताज़ा मंडी भाव उपलब्ध नहीं हैं। कृपया eNAM या अपनी स्थानीय मंडी देखें।',
    perQ: 'प्रति क्विंटल', shareRep: 'आसपास के किसानों को चेताएं', shared: 'धन्यवाद! आसपास के किसान यह चेतावनी देखेंगे।',
    alertsNone: 'पिछले 14 दिनों में आपके पास कोई रोग रिपोर्ट नहीं।', alertsHead: '30 किमी के अंदर, पिछले 14 दिन की रिपोर्ट', reports: 'रिपोर्ट',
    crops: { paddy: 'धान', potato: 'आलू', onion: 'प्याज', tomato: 'टमाटर', maize: 'मक्का', groundnut: 'मूंगफली', brinjal: 'बैंगन', arhar: 'अरहर' },
  },
  or: {
    title: 'କୃଷି ସହାୟକ', ph: 'ଫସଲ, ରୋଗ, ସାର ବିଷୟରେ ପଚାରନ୍ତୁ...', send: 'ପଠାନ୍ତୁ', speak: 'ବୋଲନ୍ତୁ', photo: 'ଫଟୋ',
    weather: 'ପାଣିପାଗ', newchat: 'ନୂଆ ଚାଟ୍', mute: 'ସ୍ୱର ବନ୍ଦ', unmute: 'ସ୍ୱର ଚାଲୁ',
    empty: 'ଆପଣଙ୍କ ପ୍ରଶ୍ନ ବୋଲନ୍ତୁ, ଲେଖନ୍ତୁ କିମ୍ବା ଫସଲର ଫଟୋ ଉଠାନ୍ତୁ।',
    q1: 'ଖରିଫ ଧାନରେ କେଉଁ ସାର ଦେବି?', q2: 'ପିଏମ-କିଷାନ ପାଇଁ କିପରି ଆବେଦନ କରିବି?',
    q3: 'ଧାନରେ ପୋକ ଲାଗିଲେ କଣ କରିବି?', q4: 'ଫସଲ ବୀମା କିପରି କରିବି?',
    listening: 'ଶୁଣୁଛି...', speakCloser: 'ଫୋନକୁ ପାଖକୁ ଆଣି ବୋଲନ୍ତୁ', thinking: 'ଭାବୁଛି',
    noSpeech: 'ସ୍ୱର ଶୁଣାଗଲା ନାହିଁ। ପୁଣି ବୋଲନ୍ତୁ କିମ୍ବା ତଳେ ଲେଖନ୍ତୁ।', sttWorking: 'ସ୍ୱର ବୁଝୁଛି...',
    micDenied: 'ମାଇକ ଅନୁମତି ବନ୍ଦ ଅଛି। ବ୍ରାଉଜର ସେଟିଂରେ ଚାଲୁ କରନ୍ତୁ, ନଚେତ୍ ତଳେ ଲେଖନ୍ତୁ।',
    noMic: 'ମାଇକ ମିଳିଲା ନାହିଁ। ତଳେ ଲେଖି ପଚାରନ୍ତୁ।', micFail: 'ମାଇକ ଚାଲୁ ହେଲା ନାହିଁ। ତଳେ ଲେଖନ୍ତୁ।',
    needHttps: 'ମାଇକ ଓ କ୍ୟାମେରା ପାଇଁ ସୁରକ୍ଷିତ (HTTPS) ପୃଷ୍ଠା ଦରକାର।',
    camDenied: 'କ୍ୟାମେରା ଅନୁମତି ବନ୍ଦ ଅଛି। ଗ୍ୟାଲେରୀରୁ ଫଟୋ ବାଛନ୍ତୁ।', noCam: 'କ୍ୟାମେରା ମିଳିଲା ନାହିଁ। ଗ୍ୟାଲେରୀରୁ ଫଟୋ ବାଛନ୍ତୁ।',
    capture: 'ଫଟୋ ଉଠାନ୍ତୁ', gallery: 'ଗ୍ୟାଲେରୀ', close: 'ବନ୍ଦ କରନ୍ତୁ', analyzing: 'ଫଟୋ ଯାଞ୍ଚ କରୁଛି',
    crop: 'ଫସଲ', problem: 'ସମସ୍ୟା', conf: 'ଭରସା', cause: 'କାରଣ', organic: 'ଜୈବିକ ଉପାୟ',
    chemical: 'ରାସାୟନିକ ଉପାୟ', prevention: 'ରକ୍ଷା',
    notPlant: 'ଫଟୋରେ ଫସଲ କିମ୍ବା ଗଛ ଦେଖାଗଲା ନାହିଁ। ପତ୍ର ବା ଗଛର ସ୍ପଷ୍ଟ ଫଟୋ ନିଅନ୍ତୁ।',
    locDenied: 'ଲୋକେସନ ଅନୁମତି ବନ୍ଦ ଅଛି। ସେଟିଂରେ ଚାଲୁ କରନ୍ତୁ।', wxLoading: 'ପାଣିପାଗ ଦେଖୁଛି...',
    wxQ: 'ମୋ ଚାଷ ଜମିର ପାଣିପାଗ ଅନୁସାରେ ଆଜି ବୁଣା ଓ ଜଳସେଚନ ପାଇଁ ପରାମର୍ଶ ଦିଅନ୍ତୁ।',
    noVoice: 'ଏହି ଭାଷାର ସ୍ୱର ଫୋନରେ ନାହିଁ। ଲିଖିତ ଉତ୍ତର ପଢ଼ନ୍ତୁ।',
    offline: 'ଇଣ୍ଟରନେଟ ନାହିଁ। ପୁରୁଣା ଉତ୍ତର ଦେଖିପାରିବେ।', errNet: 'ଇଣ୍ଟରନେଟ ସମସ୍ୟା। ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।',
    errKey: 'ସର୍ଭର ସେଟଅପ ଅସମ୍ପୂର୍ଣ୍ଣ (API key ନାହିଁ)।', errBusy: 'ସର୍ଭର ବ୍ୟସ୍ତ। ଏକ ମିନିଟ ପରେ ଚେଷ୍ଟା କରନ୍ତୁ।',
    errServer: 'କିଛି ଗଣ୍ଡଗୋଳ ହେଲା। ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।', retry: 'ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ',
    mandi: 'ମଣ୍ଡି ଦର', alerts: 'ପାଖ ଚେତାବନୀ', pickCrop: 'କେଉଁ ଫସଲର ଦର?',
    mandiQ: 'ଏହି ତାଜା ମଣ୍ଡି ଦର ଅନୁସାରେ ଏବେ ବିକିବି ନା ଅପେକ୍ଷା କରିବି? ସରଳ ଭାଷାରେ କୁହନ୍ତୁ।',
    noMandi: 'ଓଡ଼ିଶା ମଣ୍ଡିରେ ଏହି ଫସଲର ନୂଆ ଦର ମିଳିଲା ନାହିଁ।', noMandiKey: 'ମଣ୍ଡି ଡାଟା key ନାହିଁ। ସର୍ଭରରେ DATA_GOV_API_KEY ଯୋଡ଼ନ୍ତୁ।', mandiKeyBad: 'ଏବେ ତାଜା ମଣ୍ଡି ଦର ମିଳୁନାହିଁ। ଦୟାକରି eNAM କିମ୍ବା ଆପଣଙ୍କ ସ୍ଥାନୀୟ ମଣ୍ଡି ଦେଖନ୍ତୁ।',
    perQ: 'କ୍ୱିଣ୍ଟାଲ ପ୍ରତି', shareRep: 'ପାଖ ଚାଷୀଙ୍କୁ ସତର୍କ କରନ୍ତୁ', shared: 'ଧନ୍ୟବାଦ! ପାଖ ଚାଷୀ ଏହି ଚେତାବନୀ ଦେଖିବେ।',
    alertsNone: 'ଗତ ୧୪ ଦିନରେ ଆପଣଙ୍କ ପାଖରେ କୌଣସି ରୋଗ ରିପୋର୍ଟ ନାହିଁ।', alertsHead: '୩୦ କିମି ଭିତରେ, ଗତ ୧୪ ଦିନର ରିପୋର୍ଟ', reports: 'ରିପୋର୍ଟ',
    crops: { paddy: 'ଧାନ', potato: 'ଆଳୁ', onion: 'ପିଆଜ', tomato: 'ଟମାଟୋ', maize: 'ମକା', groundnut: 'ବାଦାମ', brinjal: 'ବାଇଗଣ', arhar: 'ଅଡ଼ହର' },
  },
};

let lang = localStorage.getItem('ks_lang') || 'en';
if (!T[lang]) lang = 'en';
let muted = localStorage.getItem('ks_muted') === '1';
let hist = [];
let busy = false;
const t = (k) => T[lang][k] || T.en[k] || k;

/* ---------- UI helpers ---------- */
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach((e) => (e.textContent = t(e.dataset.t)));
  document.querySelectorAll('[data-ph]').forEach((e) => (e.placeholder = t(e.dataset.ph)));
  document.querySelectorAll('[data-aria]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.aria)));
  document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.l === lang));
  $('#mute').textContent = muted ? '🔇' : '🔊';
  $('#mute').setAttribute('aria-label', t(muted ? 'unmute' : 'mute'));
  if ($('#empty')) renderEmpty();
}

function renderEmpty() {
  let e = $('#empty');
  if (!e) { e = document.createElement('div'); e.id = 'empty'; $('#log').prepend(e); }
  e.innerHTML = '';
  const g = document.createElement('div'); g.className = 'big'; g.textContent = '🌱';
  const p = document.createElement('p'); p.textContent = t('empty');
  const c = document.createElement('div'); c.className = 'chips';
  ['q1', 'q2', 'q3', 'q4'].forEach((k) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = t(k);
    b.onclick = () => send(b.textContent); c.append(b);
  });
  e.append(g, p, c);
}

let statusTimer;
function setStatus(msg, kind, sticky) {
  const s = $('#status');
  clearTimeout(statusTimer);
  if (!msg) { s.hidden = true; return; }
  if (s.textContent !== msg) s.textContent = msg;
  s.className = kind || '';
  s.hidden = false;
  if (kind === 'err' && !sticky) statusTimer = setTimeout(() => (s.hidden = true), 8000);
}

function reveal(p, text, d) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { p.textContent = text; return; }
  const w = text.split(' ');
  let i = 0;
  const id = setInterval(() => {
    p.textContent = w.slice(0, ++i).join(' ');
    d.scrollIntoView({ block: 'end' });
    if (i >= w.length) clearInterval(id);
  }, 35);
}

function addMsg(role, text, o = {}) {
  const e0 = $('#empty'); if (e0) e0.remove();
  const d = document.createElement('div');
  d.className = 'msg ' + role + (o.err ? ' err' : '') + (o.typing ? ' typing' : '');
  if (o.img) { const i = new Image(); i.src = o.img; i.alt = ''; d.append(i); }
  if (text) { const p = document.createElement('p'); p.textContent = o.type ? '' : text; d.append(p); if (o.type) reveal(p, text, d); }
  if (role === 'bot' && !o.err && !o.typing && !o.plain && text) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rp'; b.textContent = '🔊';
    b.setAttribute('aria-label', 'Replay'); b.onclick = () => speak(text, true); d.append(b);
    const w = document.createElement('button'); w.type = 'button'; w.className = 'rp'; w.textContent = '📤';
    w.setAttribute('aria-label', 'WhatsApp'); w.onclick = () => window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n\nKrishi Sahayak'), '_blank'); d.append(w);
  }
  $('#log').append(d);
  d.scrollIntoView({ block: 'end' });
  return d;
}

const typing = (k) => addMsg('bot', t(k || 'thinking'), { typing: true });

function errText(e) {
  const m = { OFFLINE: 'offline', NET: 'errNet', NO_KEY: 'errKey', BUSY: 'errBusy' }[e && e.message] || 'errServer';
  return t(m);
}

function addErr(e, retry) {
  const d = addMsg('bot', errText(e), { err: true });
  if (retry) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rt'; b.textContent = t('retry');
    b.onclick = () => { d.remove(); retry(); }; d.append(b);
  }
  d.scrollIntoView({ block: 'end' });
}

async function api(url, opts) {
  if (!navigator.onLine) throw new Error('OFFLINE');
  let r;
  try { r = await fetch(url, opts); } catch (_) { throw new Error('NET'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'SERVER');
  return j;
}

/* ---------- Offline cache: last 20 answers ---------- */
const CK = 'ks_cache';
const loadCache = () => { try { return JSON.parse(localStorage.getItem(CK) || '[]'); } catch (_) { return []; } };
function saveCache(q, a) {
  try { localStorage.setItem(CK, JSON.stringify([...loadCache(), { q, a }].slice(-20))); } catch (_) {}
}

/* ---------- Text to speech ---------- */
let warnedVoice = false;
function pickVoice() {
  const base = LOC[lang].split('-')[0];
  return (speechSynthesis.getVoices() || []).find((v) => v.lang.replace('_', '-').toLowerCase().startsWith(base));
}
function stopSpeak() { if ('speechSynthesis' in window) speechSynthesis.cancel(); }
function speak(text, force) {
  if ((muted && !force) || !('speechSynthesis' in window) || !text) return;
  const v = pickVoice();
  if (!v && lang === 'or') {
    if (!warnedVoice || force) setStatus(t('noVoice'), 'warn');
    warnedVoice = true;
    return;
  }
  stopSpeak();
  const u = new SpeechSynthesisUtterance(text.replace(/[*#_`]/g, ''));
  u.lang = LOC[lang]; if (v) u.voice = v; u.rate = 0.9;
  speechSynthesis.speak(u);
}

/* ---------- Chat ---------- */
async function send(text) {
  text = (text || '').trim();
  if (!text || busy) return;
  $('#q').value = '';
  return ask(text);
}

async function ask(text, ctx, again) {
  busy = true;
  if (!again) addMsg('user', text);
  hist.push({ role: 'user', content: text });
  const ty = typing();
  try {
    const r = await api('/api/chat', { method: 'POST', headers: J, body: JSON.stringify({ messages: hist.slice(-10), lang, context: ctx || '' }) });
    ty.remove();
    addMsg('bot', r.reply, { type: true });
    hist.push({ role: 'assistant', content: r.reply });
    saveCache(text, r.reply);
    speak(r.reply);
  } catch (e) {
    ty.remove();
    hist.pop();
    addErr(e, () => ask(text, ctx, true));
  } finally { busy = false; }
}

/* ---------- Voice input ---------- */
let M = null;
function micErr(name) {
  const k = { NotAllowedError: 'micDenied', SecurityError: 'micDenied', NotFoundError: 'noMic', DevicesNotFoundError: 'noMic', OverconstrainedError: 'noMic', HTTPS: 'needHttps' }[name] || 'micFail';
  setStatus(t(k), 'err', true);
  $('#q').focus();
}

async function toggleMic() {
  if (M) return endMic();
  if (busy) return;
  stopSpeak();
  if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return micErr('HTTPS');
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  } catch (e) { return micErr(e.name); }

  const s = (M = { stream, heard: false, peak: 0, start: Date.now(), lastLoud: Date.now(), text: '', chunks: [], ended: false });
  $('#mic').classList.add('on');
  $('#meter').hidden = false;
  setStatus(t('listening'));

  // Live volume meter + silence detection
  const AC = window.AudioContext || window.webkitAudioContext;
  s.ac = new AC();
  const an = s.ac.createAnalyser(); an.fftSize = 1024;
  s.ac.createMediaStreamSource(stream).connect(an);
  const buf = new Uint8Array(an.fftSize);
  const tick = () => {
    if (M !== s || s.ended) return;
    an.getByteTimeDomainData(buf);
    let sum = 0; for (let i = 0; i < buf.length; i++) { const x = (buf[i] - 128) / 128; sum += x * x; }
    const rms = Math.sqrt(sum / buf.length), now = Date.now();
    s.peak = Math.max(s.peak, rms);
    $('#meter i').style.width = Math.min(100, rms * 500) + '%';
    document.documentElement.style.setProperty('--lvl', Math.min(1, rms * 8).toFixed(2));
    if (rms > 0.015) { s.heard = true; s.lastLoud = now; }
    if (!s.heard && now - s.start > 2500) setStatus(t('speakCloser'), 'warn'); else setStatus(t('listening'));
    if ((s.heard && now - s.lastLoud > 1800) || now - s.start > 20000 || (!s.heard && now - s.start > 9000)) return endMic();
    requestAnimationFrame(tick);
  };
  tick();

  // Always record: this is the Whisper fallback for soft, noisy, child and elderly voices
  s.recDone = Promise.resolve();
  try {
    const mt = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((m) => MediaRecorder.isTypeSupported(m));
    s.rec = new MediaRecorder(stream, mt ? { mimeType: mt } : undefined);
    s.rec.ondataavailable = (e) => { if (e.data && e.data.size) s.chunks.push(e.data); };
    s.recDone = new Promise((r) => (s.rec.onstop = r));
    s.rec.start();
  } catch (_) { s.rec = null; }

  // Instant on-device recognition when the browser supports it
  s.srDone = Promise.resolve();
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    try {
      const sr = (s.sr = new SR());
      sr.lang = LOC[lang]; sr.interimResults = true; sr.continuous = false; sr.maxAlternatives = 1;
      s.srDone = new Promise((res) => {
        sr.onresult = (e) => { s.text = [...e.results].map((r) => r[0].transcript).join(' ').trim(); $('#q').value = s.text; };
        sr.onerror = () => {};
        sr.onend = () => { res(); if (M === s) endMic(); };
      });
      sr.start();
    } catch (_) { s.sr = null; }
  }
}

async function endMic() {
  const s = M;
  if (!s || s.ended) return;
  s.ended = true;
  try { if (s.sr) s.sr.stop(); } catch (_) {}
  try { if (s.rec && s.rec.state !== 'inactive') s.rec.stop(); } catch (_) {}
  await Promise.race([Promise.all([s.srDone, s.recDone]), new Promise((r) => setTimeout(r, 2500))]);
  s.stream.getTracks().forEach((x) => x.stop());
  try { s.ac.close(); } catch (_) {}
  M = null;
  $('#mic').classList.remove('on');
  document.documentElement.style.setProperty('--lvl', '0');
  $('#meter').hidden = true;
  setStatus('');
  if (s.text) return send(s.text);
  const blob = new Blob(s.chunks, { type: (s.rec && s.rec.mimeType) || 'audio/webm' });
  if (s.peak < 0.01 || blob.size < 1500) { setStatus(t('noSpeech'), 'err'); $('#q').focus(); return; }
  setStatus(t('sttWorking'));
  try {
    const r = await api('/api/stt?lang=' + lang, { method: 'POST', headers: { 'Content-Type': blob.type }, body: blob });
    setStatus('');
    if (!r.text) { setStatus(t('noSpeech'), 'err'); return; }
    send(r.text);
  } catch (e) { setStatus(errText(e), 'err'); }
}

/* ---------- Camera and crop diagnosis ---------- */
let camStream = null;
function stopCam() { if (camStream) camStream.getTracks().forEach((x) => x.stop()); camStream = null; $('#vid').srcObject = null; $('#cam').hidden = true; }

async function openCam() {
  $('#cam').hidden = false;
  const m = $('#camMsg'); m.hidden = true;
  if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { m.textContent = t('needHttps'); m.hidden = false; return; }
  try {
    camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    $('#vid').srcObject = camStream;
  } catch (e) {
    m.textContent = t(e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 'camDenied' : e.name === 'NotFoundError' || e.name === 'OverconstrainedError' ? 'noCam' : 'camDenied');
    m.hidden = false;
  }
}

function toJpeg(src, w, h) {
  const k = Math.min(1, 1024 / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8);
}

function capture() {
  const v = $('#vid');
  if (!camStream || !v.videoWidth) return;
  const img = toJpeg(v, v.videoWidth, v.videoHeight);
  stopCam();
  analyze(img);
}

function fromFile(f) {
  if (!f) return;
  const url = URL.createObjectURL(f);
  const im = new Image();
  im.onload = () => { const d = toJpeg(im, im.naturalWidth, im.naturalHeight); URL.revokeObjectURL(url); stopCam(); analyze(d); };
  im.onerror = () => { URL.revokeObjectURL(url); stopCam(); addErr(new Error('SERVER')); };
  im.src = url;
}

async function analyze(img) {
  if (busy) return;
  busy = true;
  addMsg('user', '', { img });
  hist.push({ role: 'user', content: '[Sent a crop photo]' });
  const ty = typing('analyzing');
  try {
    const r = await api('/api/vision', { method: 'POST', headers: J, body: JSON.stringify({ image: img, lang }) });
    ty.remove();
    if (!r.is_plant) { hist.pop(); addMsg('bot', t('notPlant')); return; }
    const sum = [r.crop, r.problem, r.cause, r.organic, r.chemical, r.prevention].filter(Boolean).join('. ');
    hist.push({ role: 'assistant', content: 'Photo diagnosis: ' + sum });
    renderResult(r, sum);
    speak([r.crop, r.problem, r.organic, r.prevention].filter(Boolean).join('. '));
  } catch (e) {
    ty.remove(); hist.pop();
    addErr(e, () => { busy = false; analyze(img); });
  } finally { busy = false; }
}

function renderResult(r, sum) {
  const d = document.createElement('div'); d.className = 'msg bot res';
  const h = document.createElement('h3'); h.textContent = '🌾 ' + (r.crop || t('crop'));
  const p = document.createElement('p'); p.className = 'prob'; p.textContent = '⚠ ' + r.problem;
  const lbl = document.createElement('div'); lbl.textContent = t('conf') + ': ' + r.confidence + '%';
  const bar = document.createElement('div'); bar.className = 'bar'; const bi = document.createElement('i'); bi.style.width = r.confidence + '%'; bar.append(bi);
  d.append(h, p, lbl, bar);
  [['🔍', 'cause', r.cause], ['🌿', 'organic', r.organic], ['🧪', 'chemical', r.chemical], ['🛡', 'prevention', r.prevention]].forEach(([ic, k, v]) => {
    if (!v) return;
    const s = document.createElement('div'); s.className = 'sec';
    const b = document.createElement('b'); b.textContent = ic + ' ' + t(k);
    const x = document.createElement('span'); x.textContent = v;
    s.append(b, x); d.append(s);
  });
  const rp = document.createElement('button'); rp.type = 'button'; rp.className = 'rp'; rp.textContent = '🔊';
  rp.setAttribute('aria-label', 'Replay'); rp.onclick = () => speak(sum, true); d.append(rp);
  if (!r.healthy && r.problem_en) {
    const sb = document.createElement('button'); sb.type = 'button'; sb.className = 'share'; sb.textContent = '📍 ' + t('shareRep');
    sb.onclick = () => shareReport(r, sb); d.append(sb);
  }
  $('#log').append(d); d.scrollIntoView({ block: 'end' });
}

/* ---------- Weather and location advice ---------- */
async function weather() {
  if (busy) return;
  if (!navigator.geolocation) return setStatus(t('locDenied'), 'err', true);
  setStatus(t('wxLoading'));
  let pos;
  try {
    pos = await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no, { timeout: 15000, maximumAge: 600000 }));
  } catch (_) { return setStatus(t('locDenied'), 'err', true); }
  try {
    if (!navigator.onLine) throw new Error('OFFLINE');
    const { latitude: la, longitude: lo } = pos.coords;
    let r;
    try {
      r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=precipitation_sum,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`);
    } catch (_) { throw new Error('NET'); }
    if (!r.ok) throw new Error('NET');
    const w = await r.json(), c = w.current, d = w.daily;
    const rain = Math.round(d.precipitation_sum.reduce((a, b) => a + b, 0));
    const card = document.createElement('div'); card.className = 'msg bot';
    const row = document.createElement('div'); row.className = 'wx';
    [`🌡 ${Math.round(c.temperature_2m)}°C`, `💧 ${c.relative_humidity_2m}%`, `🌧 ${rain} mm`, `💨 ${Math.round(c.wind_speed_10m)} km/h`].forEach((x) => { const s = document.createElement('span'); s.textContent = x; row.append(s); });
    card.append(row);
    const e0 = $('#empty'); if (e0) e0.remove();
    $('#log').append(card);
    setStatus('');
    const ctx = `Today ${new Date().toDateString()}. Location lat ${la.toFixed(2)}, lon ${lo.toFixed(2)} (India). Now ${c.temperature_2m}C, humidity ${c.relative_humidity_2m}%, wind ${c.wind_speed_10m} km/h. Next 5 days rain mm: ${d.precipitation_sum.join(', ')}. Max C: ${d.temperature_2m_max.join(', ')}. Min C: ${d.temperature_2m_min.join(', ')}.`;
    ask(t('wxQ'), ctx);
  } catch (e) { setStatus(errText(e), 'err'); }
}

/* ---------- Live mandi prices and community alerts ---------- */
const getPos = () => new Promise((ok, no) => (navigator.geolocation ? navigator.geolocation.getCurrentPosition(ok, no, { timeout: 15000, maximumAge: 600000 }) : no(new Error('x'))));

function pickCrop() {
  const d = addMsg('bot', t('pickCrop'), { plain: true });
  const c = document.createElement('div'); c.className = 'chips grid';
  Object.entries(T[lang].crops).forEach(([k, v]) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = v;
    b.onclick = () => { c.remove(); mandi(k, v); }; c.append(b);
  });
  d.append(c); d.scrollIntoView({ block: 'end' });
}

async function mandi(key, label) {
  if (busy) return;
  busy = true;
  const ty = typing();
  let r;
  try { r = await api('/api/mandi?crop=' + key); } catch (e) {
    ty.remove(); busy = false;
    return addMsg('bot', e.message === 'NO_DATA_KEY' ? t('noMandiKey') : e.message === 'MANDI_KEY' ? t('mandiKeyBad') : errText(e), { err: true });
  }
  ty.remove(); busy = false;
  if (!r.rows.length) return addMsg('bot', t('noMandi'));
  const d = document.createElement('div'); d.className = 'msg bot res';
  const h = document.createElement('h3'); h.textContent = '💰 ' + label + ' (' + t('perQ') + ')'; d.append(h);
  r.rows.forEach((x) => {
    const s = document.createElement('div'); s.className = 'sec';
    const b = document.createElement('b'); b.textContent = x.market + ', ' + x.district + ': ₹' + x.modal;
    const m = document.createElement('span'); m.textContent = '₹' + x.min + ' to ₹' + x.max + '  |  ' + x.date;
    s.append(b, m); d.append(s);
  });
  $('#log').append(d); d.scrollIntoView({ block: 'end' });
  ask(t('mandiQ'), 'Live Agmarknet prices, Rs per quintal, for ' + key + ' in ' + r.state + ': ' + r.rows.map((x) => `${x.market} (${x.district}) modal ${x.modal}, min ${x.min}, max ${x.max}, date ${x.date}`).join('; '));
}

async function shareReport(r, btn) {
  btn.disabled = true;
  let p;
  try { p = await getPos(); } catch (_) { btn.disabled = false; return setStatus(t('locDenied'), 'err', true); }
  try {
    await api('/api/report', { method: 'POST', headers: J, body: JSON.stringify({ crop: r.crop_en || r.crop, problem: r.problem_en, lat: p.coords.latitude, lon: p.coords.longitude }) });
    btn.textContent = '✅ ' + t('shared');
  } catch (e) { btn.disabled = false; setStatus(errText(e), 'err'); }
}

async function alerts() {
  if (busy) return;
  setStatus(t('thinking'));
  let p;
  try { p = await getPos(); } catch (_) { return setStatus(t('locDenied'), 'err', true); }
  try {
    const r = await api(`/api/outbreaks?lat=${p.coords.latitude}&lon=${p.coords.longitude}`);
    setStatus('');
    const d = document.createElement('div'); d.className = 'msg bot res';
    if (!r.items.length) d.textContent = t('alertsNone');
    else {
      const h = document.createElement('h3'); h.textContent = '🚨 ' + t('alertsHead'); d.append(h);
      r.items.forEach((x) => {
        const s = document.createElement('div'); s.className = 'sec';
        const b = document.createElement('b'); b.textContent = x.crop + ': ' + x.problem;
        const m = document.createElement('span'); m.textContent = x.count + ' ' + t('reports');
        s.append(b, m); d.append(s);
      });
    }
    const e0 = $('#empty'); if (e0) e0.remove();
    $('#log').append(d); d.scrollIntoView({ block: 'end' });
  } catch (e) { setStatus(errText(e), 'err'); }
}

/* ---------- Wiring ---------- */
document.querySelectorAll('.lang button').forEach((b) => {
  b.onclick = () => { lang = b.dataset.l; localStorage.setItem('ks_lang', lang); stopSpeak(); setStatus(''); applyLang(); };
});
$('#f').onsubmit = (e) => { e.preventDefault(); send($('#q').value); };
$('#mic').onclick = toggleMic;
$('#camBtn').onclick = openCam;
$('#camClose').onclick = stopCam;
$('#shot').onclick = capture;
$('#gal').onclick = () => $('#file').click();
$('#file').onchange = (e) => { fromFile(e.target.files[0]); e.target.value = ''; };
$('#wxBtn').onclick = weather;
$('#mute').onclick = () => { muted = !muted; localStorage.setItem('ks_muted', muted ? '1' : '0'); if (muted) stopSpeak(); applyLang(); };
$('#new').onclick = () => {
  stopSpeak(); hist = []; try { localStorage.removeItem(CK); } catch (_) {}
  $('#log').innerHTML = ''; renderEmpty();
};
$('#mandiBtn').onclick = pickCrop;
$('#alertBtn').onclick = alerts;
window.addEventListener('offline', () => setStatus(t('offline'), 'warn'));
window.addEventListener('online', () => setStatus(''));

// Restore cached answers so the last 20 are readable offline
const cached = loadCache();
cached.forEach((c) => { addMsg('user', c.q); addMsg('bot', c.a); hist.push({ role: 'user', content: c.q }, { role: 'assistant', content: c.a }); });
if (!cached.length) renderEmpty();
applyLang();
if (!navigator.onLine) setStatus(t('offline'), 'warn');
if ('speechSynthesis' in window) speechSynthesis.getVoices();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
