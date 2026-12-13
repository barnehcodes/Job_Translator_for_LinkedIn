# Chrome Web Store listing (copy-paste into the developer dashboard)

## Store listing tab

**Name** (from manifest): Job Translator for LinkedIn

**Summary** (from manifest, max 132 chars):
Translates LinkedIn job descriptions into your language in place. Uses Chrome's on-device translator when available.

**Category:** Tools (or Productivity › Workflow & Planning)

**Language:** English

**Description:**

The native chrome browser (brave, google chrome ...) translator sucks in linkedin, this extention is a fix for that specific issue, it translates job descriptions in real-time.

why the native sucks, simply it thinks since most of the page has english in it then the whole page is in english, as a result it ignores the job descriptions that are heading behind that little more... button.

• Automatic: open a job and the description is translated. English posts are left alone.

• Private by default: in Chrome 138+ translation runs on your device with Chrome's built-in translator. Nothing is sent anywhere. ~Because im a nice guy :)

• Works in Brave and older Chrome too, using Google Translate as a fallback.

• Detects the language automatically: German, French, Italian, Spanish, Dutch, Portuguese and many more.

• Translate into English, German, French, Spanish or Arabic.

How to use:

1. Install the extension.
2. Open a job on LinkedIn.
3. The first time a new language appears, click "Translate" once so Chrome can download the
   on-device model. After that it's automatic.

Settings (auto-translate, target language, engine) are in the toolbar popup.

Found a bug, or a job post that doesn't get translated? you can yell at me in the issues page:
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

**Permission justifications** (the dashboard has two fields; content script sites count as host permissions):

- **storage:**
  Saves the user's settings: auto-translate on/off, target language, and translation engine.
- **Host permission:**
  https://www.linkedin.com/*: a content script finds the job description on LinkedIn job pages, detects its
  language, and replaces the text with the translation in place. Nothing else on LinkedIn is read.

  https://translate.googleapis.com/*: used only as a fallback when the browser's on-device translator is
  unavailable (e.g. Brave) or the user picks the "Google only" engine. The job description text is sent
  there to be translated.

**Remote code:** No, I am not using remote code. (All JavaScript is in the package.)

**Data usage:** tick **Website content** (job description text is sent to Google Translate in fallback mode).
Leave everything else unticked. Then certify all three statements:

- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

**Privacy policy URL:** https://github.com/barnehcodes/Job_Translator_for_LinkedIn/blob/main/PRIVACY.md
