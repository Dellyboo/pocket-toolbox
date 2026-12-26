# BOXA Toolbox

**Small tasks. Made simple.** Twelve free everyday utilities in a mobile-friendly, web app with 13 languages. No account, upload, tracking, or runtime package installation.

[**Open the live toolbox →**](https://dellyboo.github.io/pocket-toolbox/) · [Report a bug](https://github.com/Dellyboo/pocket-toolbox/issues/new?template=bug.md) · [Request a feature](https://github.com/Dellyboo/pocket-toolbox/issues/new?template=feature.md)

![Desktop English preview of v1.1 showing the text cleanup tool](docs/desktop-en.png)

## Twelve tools, one private workspace

| Tool | What it does |
|---|---|
| [Image resize](https://dellyboo.github.io/pocket-toolbox/#image) | Resize JPG, PNG or WebP, preserve aspect ratio and download a new image. |
| [Text cleanup](https://dellyboo.github.io/pocket-toolbox/#text) | Count words, grapheme clusters and lines; tidy excess whitespace. |
| [Password maker](https://dellyboo.github.io/pocket-toolbox/#password) | Generate cryptographically random passwords with configurable length and character groups. |
| [Unit converter](https://dellyboo.github.io/pocket-toolbox/#convert) | Convert commonly used length, weight, temperature and decimal data units. |
| [Color contrast](https://dellyboo.github.io/pocket-toolbox/#contrast) | Check foreground/background WCAG contrast ratios for normal and large text. |
| [QR maker](https://dellyboo.github.io/pocket-toolbox/#qr) | Encode a link or short text and download a black-on-white QR PNG with a four-module quiet zone. |
| [Date calculator](https://dellyboo.github.io/pocket-toolbox/#dates) | Calculate elapsed days, weeks, years, months and days, including leap years. |
| [Timer & stopwatch](https://dellyboo.github.io/pocket-toolbox/#timer) | Time focus sessions and elapsed tasks with pause/reset and elapsed-time-based accuracy. |
| [Percentage calculator](https://dellyboo.github.io/pocket-toolbox/#percent) | Find a percentage, ratio, or percentage change. |
| [Image compressor](https://dellyboo.github.io/pocket-toolbox/#compress) | Choose JPG/WebP quality, download the compressed image, compare original and output sizes. |
| [Bill splitter](https://dellyboo.github.io/pocket-toolbox/#bill) | Calculate an optional tip, total, and equally split per-person amount (display rounded to two decimals). |
| [PDF Studio](https://dellyboo.github.io/pocket-toolbox/#pdf) | Merge PDFs in chosen order, extract selected pages, or create an A4 PDF from JPG/PNG images. All processing is local. |

Each tool has a direct, shareable link. Opening it selects that tool immediately; links contain only the tool identifier, never your inputs, files, or generated passwords.

The mobile layout supports thirteen complete bundled languages: English, Japanese, French, Spanish, German, Portuguese, Italian, Arabic (right-to-left), Hindi, Swahili, Kinyarwanda, Simplified Chinese, and Korean. Auto follows the ordered browser language preferences and recognizes regional variants (e.g., fr-CA, es-MX, pt-BR, zh-CN). Unsupported locales fall back to the next supported preference or English. Choose a language manually to remember it, or choose Automatic to return to browser detection. Traditional Chinese is not included; it follows normal fallback.

<details>
<summary>See the Japanese mobile preview</summary>

<img src="docs/mobile-ja.png" width="390" alt="Japanese mobile BOXA Toolbox displaying a locally generated example QR code">

</details>

<details>
<summary>See the Arabic mobile right-to-left preview</summary>

<img src="docs/mobile-ar.png" width="320" alt="Arabic right-to-left BOXA Toolbox displaying a locally generated QR code">

</details>

## Optional Pro preview

The free website includes information about the separately available optional portable offline edition. All 12 online tools stay free. The existing Pro portable edition contains its original 11 tools and batch image studio. Product information is linked on Gumroad, where the standalone edition is listed for US$15 one-time. Future voluntary sponsorship is not open yet. There is no checkout, donation link, enrollment, payment collection, or public Pro code/package on this free project site.

## Privacy and limitations

- No accounts, uploads, tracking, analytics, remote APIs or remote runtime dependencies.
- Files, text and generated passwords stay in the browser; only the selected UI language is stored locally. Clipboard access happens only on explicit Copy.
- Tools work without internet access **after the page and scripts have loaded**. Reopening the page offline is not guaranteed.
- Use a password manager to store unique passwords. Password generation is not a security guarantee.
- Contrast checking is not a complete accessibility audit. QR codes support text up to 500 UTF-8 bytes; scan the result before sharing. Image compression can sometimes produce a larger file; the compressor limits images to 4096 pixels per dimension. Bill values are rounded for display; adjust individual payments for rounding where needed. PDF Studio supports up to 10 files, 50 MiB total and 500 PDF pages, with JPG/PNG dimensions up to 4096 px per side. Password-protected PDFs are not supported. PDF outputs are page-only copies: interactive forms, links, comments, bookmarks and digital signatures are not retained. Inspect outputs before sharing. This is not a PDF encryption or sanitization tool.

## Run locally

Requires a browser; Python is optional for serving files.

```bash
git clone https://github.com/Dellyboo/pocket-toolbox.git
cd pocket-toolbox
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). You can also open `index.html` directly. No build step, backend or runtime installation is required. The QR encoder and PDF library are vendored locally. HTTPS or localhost is recommended for clipboard access.

## Tests

Node 18+ for pure-function tests:

```bash
node --test tests/*.test.cjs
```

Optional real Chromium browser tests:

```bash
npm install --no-save playwright jsqr@1.4.0
npx playwright install chromium
node tests/browser.mjs
```

The browser suite uses a temporary local secure browser fixture and a separate QR decoder to verify encoded content. It checks each locale at 320, 390 and 1440px and all twelve tools in English, Japanese, and Arabic, including actual download output, automatic/manual locale handling and absence of external requests. Set `CHROMIUM_EXECUTABLE` if using an existing Chromium installation.

## Translate

Edit the complete source JSON files (locale-*.json), then run **node scripts/build-locales.cjs** to update the bundled locales.js without network calls. Run the locale key validation test before submitting. Translation files are locally bundled, not machine-translated at runtime.

## Contribute

Bug reports, accessibility fixes, translations and practical utility improvements are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md), and check the [open issues](https://github.com/Dellyboo/pocket-toolbox/issues) for existing discussions. See [CHANGELOG.md](CHANGELOG.md) for release notes.

For static hosting, configure Pages to deploy from your default branch and root folder. Relative paths support project sites and custom domains.

## License and branding

The software code is [MIT-licensed](LICENSE). BOXA Technologies names, wordmark, brand marks and logo artwork (including the favicon, social preview and screenshots containing the marks) are reserved to their owner; the software license does not grant permission to use them as another product’s branding.

The bundled [QR Code Generator for JavaScript v1.4.4](https://github.com/kazuhikoarase/qrcode-generator) (Kazuhiko Arase) is also MIT-licensed; see [its license](vendor/LICENSE-qrcode-generator.txt).

PDF Studio uses locally vendored [pdf-lib 1.17.1](https://pdf-lib.js.org/) (MIT). Its license and bundled dependencies’ notices are in vendor/.

Formerly Pocket Toolbox; the original repository and demo URLs are intentionally retained.
