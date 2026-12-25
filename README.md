# BOXA Toolbox
**Small tasks. Made simple.** Eight everyday utilities in one mobile-friendly, bilingual web app. Formerly Pocket Toolbox; the existing repository and demo URLs remain the same.

[Open BOXA Toolbox](https://dellyboo.github.io/pocket-toolbox/)

- **Image resize:** Resize JPG/PNG/WebP, preserve aspect ratio, export via Canvas.
- **Text cleanup:** Count words, grapheme clusters and lines; clean extra whitespace.
- **Password maker:** Local cryptographic randomness, customizable length and character groups.
- **Unit converter:** Length, weight, temperature and decimal data units.
- **Color contrast:** Calculate WCAG contrast ratios, with normal/large text threshold checks.

- **QR maker:** Locally encode text or links as QR codes and download a black-on-white PNG with a four-module quiet zone.
- **Date calculator:** Calculate day/week differences and elapsed calendar years, months and days, including leap years.
- **Timer & stopwatch:** Time focus sessions or elapsed tasks, with pause/reset and elapsed-time-based accuracy.

## Privacy
No accounts, uploads, tracking, analytics, remote APIs or remote runtime dependencies. Files, text and generated passwords stay in the browser; only the selected UI language is stored locally. Clipboard use happens only on explicit Copy. After the page and its scripts have loaded, tools work without an internet connection; reopening the page offline is not guaranteed. No security guarantee is inferred from password generation alone; use a password manager to store unique passwords. Contrast checking is not a complete accessibility audit.

## Use locally
Clone the repository and open `index.html` or serve it using `python3 -m http.server 8000`, then open http://localhost:8000. No build needed. The QR encoder is vendored locally. For browser clipboard access, HTTPS or localhost is recommended.

Automatic Japanese/English selection respects the browser's preference list. The language button remembers a manual choice; English is the fallback. To customize, edit `index.html`, `style.css`, `app.js` translations and `tools.js` pure utilities.

## Tests
Run `node --test tests/tools.test.cjs` (Node 18+).
For optional browser tests, install Playwright locally: `npm install --no-save playwright jsqr@1.4.0`, `npx playwright install chromium`, then `node tests/browser.mjs`. The browser test runs only on a local temporary HTTP server. Set `CHROMIUM_EXECUTABLE` if using an existing browser. No runtime npm dependencies. Browser tests use jsQR independently to decode the generated QR image.

## Hosting
Deploy the directory as a static site. In your GitHub repository, Settings → Pages → deploy from your default branch and root folder. Relative paths support project sites and custom domains.

## License
The software code is MIT-licensed. BOXA Technologies names, wordmark, brand marks, and logo artwork (including the favicon and social preview) are reserved to their owner; the software license does not grant permission to use them as another product’s branding. The bundled QR Code Generator for JavaScript v1.4.4 (Kazuhiko Arase) is also MIT-licensed; its original copyright is retained and the license is in [vendor/LICENSE-qrcode-generator.txt](vendor/LICENSE-qrcode-generator.txt). Upstream: https://github.com/kazuhikoarase/qrcode-generator . Contributions, issues, and improvements welcome.
