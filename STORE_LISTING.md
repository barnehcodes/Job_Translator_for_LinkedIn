# Chrome Web Store listing (copy-paste into the developer dashboard)

## Store listing tab

**Name** (from manifest): Job Translator for LinkedIn

**Summary** (from manifest, max 132 chars):
Translates LinkedIn job descriptions into your language in place. Uses Chrome's on-device translator when available.

**Category:** Tools (or Productivity › Workflow & Planning)

**Language:** English

**Description:**

Job hunting abroad? LinkedIn shows job posts in German, French, Dutch, Spanish and more, and Chrome's
"Translate page" usually ignores them because the rest of the page is in English.

Job Translator for LinkedIn translates the job description right where it is, as soon as you open a job.

• Automatic: open a job and the description is translated. English posts are left alone.
• Private by default: in Chrome 138+ translation runs on your device with Chrome's built-in translator.
  Nothing is sent anywhere.
• Works in Brave and older Chrome too, using Google Translate as a fallback.
• Keeps the formatting: bullets, bold text and paragraphs stay intact.
• One click to switch between the original and the translation.
• Detects the language automatically: German, French, Italian, Spanish, Dutch, Portuguese and many more.
• Translate into English, German, French, Spanish or Arabic.

How to use:
1. Install the extension.
2. Open a job on LinkedIn.
3. The first time a new language appears, click "Translate" once so Chrome can download the
   on-device model. After that it's automatic.

Settings (auto-translate, target language, engine) are in the toolbar popup.

Found a bug, or a job post that doesn't get translated? Please open an issue on GitHub so it can be fixed:
https://github.com/barnehcodes/Job_Translator_for_LinkedIn/issues

This extension is not affiliated with, endorsed by, or sponsored by LinkedIn Corporation.

**Graphics you must upload** (PNG or JPEG):
- Store icon: 128×128 → use `icons/icon128.png`
- Screenshots (1280×800): upload `store-assets/screenshots/*.png` (regenerate with `tools/make-screenshots.py`).
- Small promo tile (440×280): `store-assets/promo-440x280.png`
- Video: YouTube link, to be added once it's edited.

**Support URL:** https://github.com/barnehcodes/Job_Translator_for_LinkedIn/issues

## Privacy practices tab

**Single purpose:**
Translate job descriptions on LinkedIn job pages into the user's chosen language.

**Permission justifications:**
- `storage`: Saves the user's settings (auto-translate on/off, target language, translation engine).
- Host permission `https://translate.googleapis.com/*`: Used only when the browser's on-device translator
  is unavailable, to translate the job description text through Google Translate.
- Content script on `https://www.linkedin.com/*`: Finds the job description on LinkedIn job pages and
  replaces it with the translation.

**Remote code:** No, I am not using remote code. (All JavaScript is in the package.)

**Data usage:** tick **Website content** (job description text is sent to Google Translate in fallback mode).
Leave everything else unticked. Then certify all three statements:
- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

**Privacy policy URL:** https://github.com/barnehcodes/Job_Translator_for_LinkedIn/blob/main/PRIVACY.md
