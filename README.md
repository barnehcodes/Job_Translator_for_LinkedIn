# Job Translator for LinkedIn

Chrome/Brave extension that translates LinkedIn job descriptions (e.g. German postings) into English in place.

Why the browser's own "Translate page" fails on LinkedIn: the page is marked `lang="en"` and is mostly English
UI, so the browser decides there's nothing to translate. LinkedIn also swaps the description in place when you
click another job, which throws away any translation.

## How it works
- Detects the description's language offline (`chrome.i18n.detectLanguage`, CLD3). English posts are left alone.
- **Chrome 138+:** uses the browser's built-in on-device `Translator` API. Nothing leaves your machine.
  The first time you see a new source language, click **Translate (one-time on-device model download)**.
  After that, translation is automatic.
- **Brave / no model:** falls back to Google's free `translate.googleapis.com` endpoint (no key needed).
- Translates paragraph by paragraph, keeping bullets and bold text. A chip above the description toggles
  between the original and the translation.

## Install (unpacked)
1. Open `chrome://extensions` (Chrome) or `brave://extensions` (Brave).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this folder.
4. Open a LinkedIn job search and click a job.

Settings (auto-translate, target language, engine) are in the toolbar popup.

## Troubleshooting
- **No chip appears:** LinkedIn may have changed its markup. Add the description container's selector to
  `SELECTORS` in `src/content.js`.
- **"Google rate-limited this network":** Google's free endpoint is blocking your IP (common on VPNs).
  Use Chrome with the on-device engine, or try again later.

## Publishing
- `tools/package.sh` builds `dist/job-translator-<version>.zip` (upload this to the Chrome Web Store).
- Bump `version` in `manifest.json` before every upload; the store rejects a version it has already seen.
- `tools/make-icons.py` regenerates `icons/` (needs Pillow).
- Store listing text and privacy-form answers: `STORE_LISTING.md`. Privacy policy: `PRIVACY.md`.
