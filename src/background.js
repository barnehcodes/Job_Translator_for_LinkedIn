// Fallback engine: Google's free "gtx" endpoint, proxied here to avoid CORS on linkedin.com.
const GTX = 'https://translate.googleapis.com/translate_a/single?client=gtx&dt=t';
const MAX_CHARS = 4500;

async function gtx(text, sl, tl) {
  const res = await fetch(`${GTX}&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: 'q=' + encodeURIComponent(text),
  });
  const body = await res.text();
  let data;
  try { data = JSON.parse(body); } catch {
    throw new Error(res.status === 429 || body.includes('automated queries')
      ? 'Google rate-limited this network' : `Google Translate returned HTTP ${res.status}`);
  }
  return data[0].map(seg => seg[0] ?? '').join('');
}

// Packs texts into newline-joined chunks so a description costs a few requests, not one per paragraph.
function chunk(texts) {
  const chunks = [];
  let cur = [], len = 0;
  for (const t of texts) {
    if (cur.length && len + t.length + 1 > MAX_CHARS) { chunks.push(cur); cur = []; len = 0; }
    cur.push(t); len += t.length + 1;
  }
  if (cur.length) chunks.push(cur);
  return chunks;
}

async function translateChunk(texts, sl, tl) {
  const out = (await gtx(texts.join('\n'), sl, tl)).split('\n');
  if (out.length === texts.length) return out;
  // Google merged or split lines; translate one by one so paragraphs stay aligned.
  return Promise.all(texts.map(t => gtx(t, sl, tl)));
}

async function translateBatch(texts, sl, tl) {
  const parts = await Promise.all(chunk(texts).map(c => translateChunk(c, sl, tl)));
  return parts.flat();
}

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg?.type === 'detect') {
    chrome.i18n.detectLanguage(msg.text, reply);
    return true;
  }
  if (msg?.type !== 'gtx') return;
  translateBatch(msg.texts, msg.sl, msg.tl).then(
    translations => reply({ ok: true, translations }),
    err => reply({ ok: false, error: err.message }),
  );
  return true;
});
