// Translation engines shared with content.js: Chrome's on-device Translator API, Google gtx as fallback.
const LJT = (() => {
  const natives = new Map(); // "de>en" -> Promise<Translator>

  async function nativeAvailability(src, tgt) {
    if (!('Translator' in self)) return 'unavailable';
    try {
      return await Translator.availability({ sourceLanguage: src, targetLanguage: tgt });
    } catch {
      return 'unavailable';
    }
  }

  // Creating a translator whose model is still "downloadable" must happen during a user gesture.
  function nativeTranslator(src, tgt, onProgress) {
    const key = `${src}>${tgt}`;
    if (!natives.has(key)) {
      const p = Translator.create({
        sourceLanguage: src,
        targetLanguage: tgt,
        monitor(m) { m.addEventListener('downloadprogress', e => onProgress?.(e.loaded)); },
      });
      p.catch(() => natives.delete(key));
      natives.set(key, p);
    }
    return natives.get(key);
  }

  async function translateNative(texts, src, tgt, onProgress) {
    const t = await nativeTranslator(src, tgt, onProgress);
    return Promise.all(texts.map(s => t.translate(s)));
  }

  async function translateGtx(texts, src, tgt) {
    const res = await chrome.runtime.sendMessage({ type: 'gtx', texts, sl: src, tl: tgt });
    if (!res?.ok) throw new Error(res?.error || 'Fallback translation failed');
    return res.translations;
  }

  // CLD3 via chrome.i18n works offline, so English posts never leave the browser.
  // Some browsers hide chrome.i18n from content scripts; the service worker always has it.
  async function detect(text) {
    const r = chrome.i18n?.detectLanguage
      ? await new Promise(resolve => chrome.i18n.detectLanguage(text, resolve))
      : await chrome.runtime.sendMessage({ type: 'detect', text });
    const top = (r?.languages || []).sort((a, b) => b.percentage - a.percentage)[0];
    return top && (r.isReliable || top.percentage >= 60) ? top.language : 'und';
  }

  return { nativeAvailability, translateNative, translateGtx, detect };
})();
