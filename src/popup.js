const defaults = { auto: true, target: 'en', engine: 'auto' };
const $ = id => document.getElementById(id);

chrome.storage.sync.get(defaults, s => {
  $('auto').checked = s.auto;
  $('target').value = s.target;
  $('engine').value = s.engine;
});

$('auto').onchange = e => chrome.storage.sync.set({ auto: e.target.checked });
$('target').onchange = e => chrome.storage.sync.set({ target: e.target.value });
$('engine').onchange = e => chrome.storage.sync.set({ engine: e.target.value });

$('status').textContent = 'Translator' in self && !navigator.brave
  ? 'On-device translator: supported by this browser.'
  : 'On-device translator: not available here (e.g. Brave). Google fallback will be used.';
