# Changelog

Notable user-facing changes are listed here.

## Unreleased — discoverable tool pages

- Give each of the 20 working tool panels a permanent descriptive URL, its own title and meta description, an accurate usage guide, and a self-referencing canonical URL.
- Link every tool using static HTML and add an XML sitemap for the 21 public pages. Existing homepage and fragment links remain supported.
- Preserve automatic language selection and private local processing; English usage guides appear only in the English interface. Fix a duplicated HTML ID between color contrast and background removal.

## 1.2.0 — 2026-12-27

- Group the existing utilities and new capabilities into 12 compact landing-page categories with 20 directly shareable panels. All earlier tool links remain valid.
- Add PDF merging, page extraction, image-to-PDF creation and lossy PDF compression; convert readable PDF text to DOCX, DOCX main text to PDF, and selected PDF pages to JPG.
- Expand Image Studio with PNG compression; add plain-background removal and transparent PNG export.
- Add media conversion from supported audio/video files to MP3 or WAV, and video clips to GIF.
- Expand QR generation with menu links, Wi-Fi and contact vCards; add Unicode case conversion, counts and local text overlap comparison.
- Add unit, currency and time-zone tools, opt-in HTTP speed testing and local link cleaning.
- Retain 13 localized interfaces, automatic browser-language selection, mobile layout, and the original tools including password generation, timer, and calculators.
- Local file processing requires no account or upload. Online speed testing and reference exchange-rate queries connect only on request.
- Verification: 32 automated unit tests, 39 real browser locale/viewport checks, end-to-end regressions in English, Japanese and Arabic, and live Japanese PDF-to-DOCX download.
- Limits: document conversion is text-only, without layout preservation or OCR; PDF compression is lossy; plain-background removal is not general-purpose subject segmentation. Text overlap is not AI authorship or plagiarism detection. Link cleaning is not permanent URL shortening. Existing separately sold Pro Offline Edition remains unchanged.

## 1.1.0 — 2026-12-26

- Eleven tools: added percentage calculator, image compressor and bill splitter.
- Thirteen bundled interface languages, including right-to-left Arabic; automatic ordered browser-language matching with regional variants, manual selection, and an Automatic mode to clear the override.
- Complete localized visible labels and dynamic tool messages; no runtime translation services.
- Expanded locale and calculator unit tests and browser layout/function checks.
- Verification: 11 unit tests; 39 actual Chromium language/viewport combinations (13 languages × 320, 390, and 1440 px); full eleven-tool regressions in English, Japanese, and Arabic; ordered locale fallback and no outbound requests.

## 1.0.0 — 2026-12-25

First stable release of BOXA Toolbox, previously named Pocket Toolbox.

### Added
- Eight no-account browser utilities: image resize, text cleanup, password generation, unit conversion, contrast checks, QR code generation, date calculations, and timer/stopwatch.
- Japanese and English translations, browser-language detection and a persistent manual language preference.
- Mobile-first layouts, keyboard-accessible controls and local-only image/text processing.
- Open-source documentation, contributor guidance and issue templates.
- Official BOXA Technologies wordmark and color palette, favicon and social preview.

### Verification
- Seven pure-function unit tests.
- Real Chromium tests of six viewport/language combinations (320, 390 and 1440 pixels × English/Japanese), including independent QR decoding, locale persistence, layout and external-request checks.
- GitHub Pages static deployment, with existing website URL retained.

### Limitations
- Offline use is available after loading; reopening offline is not guaranteed.
- No server-side storage, messaging, tracking or booking system. Timers do not send alarms or notifications.
