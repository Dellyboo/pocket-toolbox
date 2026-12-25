# Changelog

Notable user-facing changes are listed here.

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
