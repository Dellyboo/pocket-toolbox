# Pocket Toolbox ✦
**Small tasks. Made simple.** Five everyday utilities in one mobile-friendly, bilingual web app.

[Open Pocket Toolbox](https://dellyboo.github.io/pocket-toolbox/)

- **Image resize:** Resize JPG/PNG/WebP, preserve aspect ratio, export via Canvas.
- **Text cleanup:** Count words, grapheme clusters and lines; clean extra whitespace.
- **Password maker:** Local cryptographic randomness, customizable length and character groups.
- **Unit converter:** Length, weight, temperature and decimal data units.
- **Color contrast:** Calculate WCAG contrast ratios, with normal/large text threshold checks.

## Privacy
No accounts, uploads, tracking, analytics, remote APIs or runtime dependencies. Files, text and generated passwords stay in the browser; only the selected UI language is stored locally. Clipboard use happens only on explicit Copy. After the page and its scripts have loaded, tools work without an internet connection; reopening the page offline is not guaranteed. No security guarantee is inferred from password generation alone; use a password manager to store unique passwords. Contrast checking is not a complete accessibility audit.

## Use locally
Clone the repository and open `index.html` or serve it using `python3 -m http.server 8000`, then open http://localhost:8000. No build needed. For browser clipboard access, HTTPS or localhost is recommended.

Automatic Japanese/English selection respects the browser's preference list. The language button remembers a manual choice; English is the fallback. To customize, edit `index.html`, `style.css`, `app.js` translations and `tools.js` pure utilities.

## Tests
Run `node --test tests/tools.test.cjs` (Node 18+).
For optional browser tests, install Playwright locally: `npm install --no-save playwright`, `npx playwright install chromium`, then `node tests/browser.mjs`. The browser test runs only on a local temporary HTTP server. Set `CHROMIUM_EXECUTABLE` if using an existing browser. No runtime npm dependencies.

## Hosting
Deploy the directory as a static site. In your GitHub repository, Settings → Pages → deploy from your default branch and root folder. Relative paths support project sites and custom domains.

## License
MIT. Contributions, issues, and improvements welcome.
