# BOXA Toolbox

**Small tasks. Made simple.** Eight free everyday utilities in a mobile-friendly, Japanese/English web app. No account, upload, tracking, or runtime package installation.

[**Open the live toolbox →**](https://dellyboo.github.io/pocket-toolbox/) · [Report a bug](https://github.com/Dellyboo/pocket-toolbox/issues/new?template=bug.md) · [Request a feature](https://github.com/Dellyboo/pocket-toolbox/issues/new?template=feature.md)

![Desktop English preview showing the text cleanup tool and the eight-tool navigation](docs/desktop-en.png)

## Eight tools, one private workspace

| Tool | What it does |
|---|---|
| Image resize | Resize JPG, PNG or WebP, preserve aspect ratio and download a new image. |
| Text cleanup | Count words, grapheme clusters and lines; tidy excess whitespace. |
| Password maker | Generate cryptographically random passwords with configurable length and character groups. |
| Unit converter | Convert commonly used length, weight, temperature and decimal data units. |
| Color contrast | Check foreground/background WCAG contrast ratios for normal and large text. |
| QR maker | Encode a link or short text and download a black-on-white QR PNG with a four-module quiet zone. |
| Date calculator | Calculate elapsed days, weeks, years, months and days, including leap years. |
| Timer & stopwatch | Time focus sessions and elapsed tasks with pause/reset and elapsed-time-based accuracy. |

The mobile layout supports Japanese and English. Language follows the browser preference; a manual choice is remembered, with English as the fallback.

<details>
<summary>See the Japanese mobile preview</summary>

<img src="docs/mobile-ja.png" width="390" alt="Japanese mobile BOXA Toolbox displaying a locally generated example QR code">

</details>

## Privacy and limitations

- No accounts, uploads, tracking, analytics, remote APIs or remote runtime dependencies.
- Files, text and generated passwords stay in the browser; only the selected UI language is stored locally. Clipboard access happens only on explicit Copy.
- Tools work without internet access **after the page and scripts have loaded**. Reopening the page offline is not guaranteed.
- Use a password manager to store unique passwords. Password generation is not a security guarantee.
- Contrast checking is not a complete accessibility audit. QR codes support text up to 500 UTF-8 bytes; scan the result before sharing.

## Run locally

Requires a browser; Python is optional for serving files.

```bash
git clone https://github.com/Dellyboo/pocket-toolbox.git
cd pocket-toolbox
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). You can also open `index.html` directly. No build step, backend or runtime installation is required. The QR encoder is vendored locally. HTTPS or localhost is recommended for clipboard access.

## Tests

Node 18+ for pure-function tests:

```bash
node --test tests/tools.test.cjs
```

Optional real Chromium browser tests:

```bash
npm install --no-save playwright jsqr@1.4.0
npx playwright install chromium
node tests/browser.mjs
```

The browser suite uses a temporary local HTTP server and a separate QR decoder to verify encoded content. It exercises all tools at 320, 390 and 1440px in English and Japanese, automatic/manual locale handling and absence of external requests. Set `CHROMIUM_EXECUTABLE` if using an existing Chromium installation.

## Contribute

Bug reports, accessibility fixes, translations and practical utility improvements are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md), and check the [open issues](https://github.com/Dellyboo/pocket-toolbox/issues) for existing discussions. See [CHANGELOG.md](CHANGELOG.md) for release notes.

For static hosting, configure Pages to deploy from your default branch and root folder. Relative paths support project sites and custom domains.

## License and branding

The software code is [MIT-licensed](LICENSE). BOXA Technologies names, wordmark, brand marks and logo artwork (including the favicon, social preview and screenshots containing the marks) are reserved to their owner; the software license does not grant permission to use them as another product’s branding.

The bundled [QR Code Generator for JavaScript v1.4.4](https://github.com/kazuhikoarase/qrcode-generator) (Kazuhiko Arase) is also MIT-licensed; see [its license](vendor/LICENSE-qrcode-generator.txt).

Formerly Pocket Toolbox; the original repository and demo URLs are intentionally retained.
