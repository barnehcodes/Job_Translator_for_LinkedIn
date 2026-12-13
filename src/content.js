// Finds the job description pane, translates it paragraph by paragraph in place, and adds a toggle chip.
(() => {
  // LinkedIn reshuffles class names often; keep every hook here. First match wins.
  const SELECTORS = [
    '#job-details',
    '.jobs-description__content .jobs-box__html-content',
    '.jobs-description-content__text',
    '.show-more-less-html__markup',
  ];
  // Used when no selector matches (the newer /jobs/search-results UI has obfuscated classes).
  const HEADING = /^(about the job|info zum job|à propos de l’offre d’emploi|acerca del empleo|informazioni sull’offerta di lavoro|over de vacature)$/i;
  const BLOCK = new Set(['P', 'DIV', 'LI', 'UL', 'OL', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SECTION', 'ARTICLE', 'TABLE', 'TR', 'TD', 'BLOCKQUOTE', 'PRE']);
  // The new UI renders the description inside this "…more" box (the company blurb can use one too).
  const EXPANDABLE = '[data-testid="expandable-text-box"]';
  const CACHE_LIMIT = 50;

  const settings = { auto: true, target: 'en', engine: 'auto' };
  const state = new WeakMap(); // container -> { origHash, transHash, originals, showing }
  const nativeBroken = new Set(); // source languages whose on-device translator can't be created
  const cache = new Map();      // `${hash}:${target}` -> translated texts
  let chip = null, timer = null, running = false, again = false, lastLog = '';
  const observer = new MutationObserver(() => schedule());

  // Logs only on change; filter the page console by "LJT" to follow what the extension decides.
  const log = msg => { if (msg !== lastLog) console.info('[LJT]', (lastLog = msg)); };

  const langName = code => {
    try { return new Intl.DisplayNames(['en'], { type: 'language' }).of(code); } catch { return code; }
  };
  const baseLang = code => code.split('-')[0].toLowerCase();

  function hash(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x01000193);
    return h >>> 0;
  }

  function findContainer() {
    for (const sel of SELECTORS) {
      const el = document.querySelector(sel);
      if (el && el.textContent.trim()) return { el, skip: null };
    }
    for (const h of document.querySelectorAll('h1, h2, h3, h4, [role="heading"]')) {
      if (!HEADING.test(h.textContent.trim())) continue;
      // Climb until the ancestor holds the description, not just the heading.
      let el = h.parentElement;
      while (el && el !== document.body && el.textContent.length < h.textContent.length + 100) el = el.parentElement;
      if (!el || el === document.body) continue;
      const box = el.querySelector(EXPANDABLE);
      return box ? { el: box, skip: null } : { el, skip: h };
    }
    const box = document.querySelector(EXPANDABLE);
    return box ? { el: box, skip: null } : null;
  }

  function blockOf(node, root) {
    let el = node.parentElement;
    while (el && el !== root && !BLOCK.has(el.tagName)) el = el.parentElement;
    return el;
  }

  // Splits the pane into paragraphs at block elements and <br>, keeping the text nodes behind each one.
  function segment(root, skip) {
    const segs = [];
    let cur = null;
    const flush = () => { if (cur?.text.trim()) segs.push(cur); cur = null; };
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (n.nodeType === 1 && (n === skip || n.matches('button, script, style, .ljt-chip'))) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.nodeType === 1) {
        if (n.tagName === 'BR' || BLOCK.has(n.tagName)) flush();
        continue;
      }
      if (!cur && !n.data.trim()) continue;
      const block = blockOf(n, root);
      if (cur && cur.block !== block) flush();
      cur ??= { block, nodes: [], text: '' };
      cur.nodes.push(n);
      cur.text += n.data;
    }
    flush();
    return segs;
  }

  const fingerprint = segs => hash(segs.map(s => s.text).join('\n'));

  // Each paragraph's translation goes into its first text node, so wrappers like <strong> stay intact.
  function apply(segs, translations) {
    const originals = [];
    segs.forEach((seg, i) => {
      seg.nodes.forEach(n => originals.push([n, n.data]));
      const lead = /^\s/.test(seg.text) ? ' ' : '';
      const trail = /\s$/.test(seg.text) ? ' ' : '';
      seg.nodes[0].data = lead + translations[i].trim() + trail;
      seg.nodes.slice(1).forEach(n => { n.data = ''; });
    });
    return originals;
  }

  function swap(pairs) {
    return pairs.map(([n, data]) => { const prev = n.data; n.data = data; return [n, prev]; });
  }

  function showChip(container, skip, text, label, onClick) {
    if (!chip) {
      chip = document.createElement('div');
      chip.className = 'ljt-chip';
    }
    if (skip) { if (skip.nextElementSibling !== chip) skip.after(chip); }
    else if (chip.nextElementSibling !== container) container.before(chip);
    chip.textContent = text;
    if (label) {
      const btn = document.createElement('button');
      btn.textContent = label;
      btn.onclick = onClick;
      chip.append(' · ', btn);
    }
  }

  function hideChip() { chip?.remove(); }

  function remember(key, value) {
    cache.delete(key);
    cache.set(key, value);
    if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value);
  }

  async function pickEngine(src) {
    if (settings.engine === 'gtx') return 'gtx';
    // Brave has no on-device models, so skip the native path there instead of asking for a useless click.
    if (navigator.brave || nativeBroken.has(src)) return settings.engine === 'native' ? null : 'gtx';
    const a = await LJT.nativeAvailability(src, settings.target);
    if (a === 'available') return 'native';
    if (a === 'downloadable' || a === 'downloading') return 'native-download';
    return settings.engine === 'native' ? null : 'gtx';
  }

  async function translate(el, skip, segs, h, src, engine) {
    const from = langName(src);
    const key = `${h}:${settings.target}`;
    showChip(el, skip, `Translating from ${from}…`);
    try {
      let out = cache.get(key);
      if (!out) {
        const texts = segs.map(s => s.text.replace(/\s+/g, ' ').trim());
        out = engine === 'gtx'
          ? await LJT.translateGtx(texts, src, settings.target)
          : await LJT.translateNative(texts, src, settings.target,
              p => showChip(el, skip, `Downloading ${from} model… ${Math.round(p * 100)}%`));
        remember(key, out);
      }
      // The user may have switched jobs while we waited.
      const now = segment(el, skip);
      if (fingerprint(now) !== h) return;
      const s = { origHash: h, originals: apply(now, out), showing: 'translated' };
      s.transHash = fingerprint(segment(el, skip));
      state.set(el, s);
      const via = engine === 'gtx' ? 'Google' : 'on-device';
      const render = () => showChip(el, skip,
        s.showing === 'translated' ? `Translated from ${from} (${via})` : `Showing original ${from}`,
        s.showing === 'translated' ? 'Show original' : 'Translate',
        () => {
          s.originals = swap(s.originals);
          s.showing = s.showing === 'translated' ? 'original' : 'translated';
          render();
        });
      render();
    } catch (err) {
      log(`Translation failed: ${err.message}`);
      // Brave exposes the Translator API but ships no models, so create() fails; fall back once and remember.
      if (engine !== 'gtx' && settings.engine === 'auto') {
        nativeBroken.add(src);
        chrome.storage.local.set({ nativeBroken: [...nativeBroken] });
        return translate(el, skip, segment(el, skip), h, src, 'gtx');
      }
      // Retry only on click, so a rate-limited endpoint isn't hit on every DOM mutation.
      showChip(el, skip, `Translation failed: ${err.message}`, 'Retry',
        () => translate(el, skip, segment(el, skip), h, src, engine === 'native-download' ? 'native' : engine));
    }
  }

  async function process() {
    if (!location.pathname.startsWith('/jobs')) return hideChip();
    const found = findContainer();
    if (!found) { log('No job description container found on this page.'); return hideChip(); }
    const { el, skip } = found;
    const segs = segment(el, skip);
    if (!segs.length) { log('Description container found but it has no text yet.'); return; }
    const h = fingerprint(segs);
    const st = state.get(el);
    if (st && (h === st.origHash || h === st.transHash)) return;
    state.set(el, { origHash: h, transHash: h }); // claims this text so ticks during awaits skip it

    const src = await LJT.detect(segs.map(s => s.text).join(' '));
    if (src === 'und' || baseLang(src) === baseLang(settings.target)) {
      log(`Description language: ${src}; nothing to translate.`);
      return hideChip();
    }
    const engine = await pickEngine(src);
    log(`Description language: ${src}; engine: ${engine ?? 'none'}; ${segs.length} paragraphs.`);
    const from = langName(src);
    if (!engine) return showChip(el, skip, `No on-device model for ${from}.`);
    if (!settings.auto || engine === 'native-download') {
      const hint = engine === 'native-download' ? ' (one-time on-device model download)' : '';
      return showChip(el, skip, `Job post is in ${from}`, `Translate${hint}`,
        () => translate(el, skip, segment(el, skip), h, src, engine));
    }
    await translate(el, skip, segs, h, src, engine);
  }

  async function tick() {
    // After the extension is reloaded or updated, this copy is orphaned and chrome.* APIs are gone.
    if (!chrome.runtime?.id) { observer.disconnect(); return; }
    if (running) { again = true; return; }
    running = true;
    try { await process(); } catch (err) { console.warn('[LJT]', err); }
    running = false;
    if (again) { again = false; schedule(); }
  }

  function schedule() {
    if (!timer) timer = setTimeout(() => { timer = null; tick(); }, 300);
  }

  // LinkedIn server-renders and then hydrates with React; touching the DOM before hydration
  // finishes triggers React error #418 and a full client re-render. Start once the page has settled.
  function start() {
    chrome.storage.local.get({ nativeBroken: [] }, ({ nativeBroken: langs }) => langs.forEach(l => nativeBroken.add(l)));
    chrome.storage.sync.get(settings, stored => {
      Object.assign(settings, stored);
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
      schedule();
    });
  }
  const settle = () => requestIdleCallback(start, { timeout: 3000 });
  if (document.readyState === 'complete') settle();
  else addEventListener('load', settle, { once: true });
  chrome.storage.onChanged.addListener(changes => {
    for (const [k, { newValue }] of Object.entries(changes)) if (k in settings) settings[k] = newValue;
  });
})();
