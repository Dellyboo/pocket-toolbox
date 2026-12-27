# BOXA Toolbox

**Small tasks. Made simple.** Twelve principal categories, twenty directly shareable tool panels, and 13 local UI languages, in a responsive, privacy-first browser app.

[**Open BOXA Toolbox →**](https://dellyboo.github.io/pocket-toolbox/) · [Report a bug](https://github.com/Dellyboo/pocket-toolbox/issues/new?template=bug.md) · [Request a feature](https://github.com/Dellyboo/pocket-toolbox/issues/new?template=feature.md)

## Twelve everyday categories

| Category | Functions |
|---|---|
| [PDF Studio](https://dellyboo.github.io/pocket-toolbox/#pdf) | Merge PDFs; split/extract selected pages; JPG/PNG to PDF; [lossy PDF compression](https://dellyboo.github.io/pocket-toolbox/#pdfcompress). |
| [Document converter](https://dellyboo.github.io/pocket-toolbox/#docconvert) | Readable PDF text to editable DOCX, DOCX main text to raster PDF, and selected PDF page to JPG. |
| [Image Studio](https://dellyboo.github.io/pocket-toolbox/#image) | Resize/convert JPG, PNG, WebP; [compress](https://dellyboo.github.io/pocket-toolbox/#compress); color contrast. |
| [Background remover](https://dellyboo.github.io/pocket-toolbox/#background) | Automatically sample and remove plain, edge-connected backgrounds; adjustable tolerance/feathering; transparent PNG. |
| [Media converter](https://dellyboo.github.io/pocket-toolbox/#media) | Browser-supported video/audio to MP3 or WAV; video clips to animated GIF. |
| [QR maker](https://dellyboo.github.io/pocket-toolbox/#qr) | URLs, menu URLs, text, Wi-Fi and contact vCards. |
| [Internet speed test](https://dellyboo.github.io/pocket-toolbox/#speed) | On-demand HTTP latency, download and upload estimates via Cloudflare. |
| [Converters](https://dellyboo.github.io/pocket-toolbox/#convert) | Units, manual or optional dated currency reference rates, and DST-aware time zones. |
| [Text tools](https://dellyboo.github.io/pocket-toolbox/#text) | Word/grapheme/line count, whitespace cleanup, case conversion, and local comparison of two pasted texts. |
| [Passwords and links](https://dellyboo.github.io/pocket-toolbox/#password) | Secure-random password maker; private link cleaning. |
| [Date and timer](https://dellyboo.github.io/pocket-toolbox/#dates) | Date difference, countdown, stopwatch. |
| [Quick calculators](https://dellyboo.github.io/pocket-toolbox/#percent) | Percentage calculations and equal bill splitting. |

All existing tool fragments remain valid, and none of them include the user's input. Related tools share a compact landing-page card and have a clear secondary mode selector. Each panel also has a permanent working URL in the [tool directory](https://dellyboo.github.io/pocket-toolbox/#directory-title), with an individual title, description and self-canonical URL. The [sitemap](https://dellyboo.github.io/pocket-toolbox/sitemap.xml) lists all 21 public pages. Rebuild generated pages with `node scripts/build-tool-pages.cjs` after editing the shared homepage or the tool catalog. No tracking code or new backend is required.

## Privacy and network use

- Document, image, media, QR, password, link cleaning and text operations run locally. Files and text are not uploaded. Local libraries are hosted alongside the website; some advanced tools fetch their engine/asset files on first use. These tools work offline after their required assets have loaded; offline reopening is not guaranteed.
- There are no BOXA accounts, analytics trackers, or background network tests. The language preference is the only app setting stored.
- **Internet speed** explicitly requires permission to contact the Cloudflare measurement endpoint. Only generated test bytes are sent, not files or text. The service receives ordinary IP/network information. This is HTTP latency and throughput estimation, not ICMP ping or a guaranteed speed.
- **Currency** can be calculated manually offline. A separate explicit action sends the two currency codes to Frankfurter for a dated reference rate; the amount stays local. These are reference rates, not bank quotes or real-time FX prices. If the API is unavailable, manual entry still works.
- Passwords and Wi-Fi QR contents are sensitive: the browser does not upload them, but anyone who scans a Wi-Fi QR may obtain the password. Share only with trusted people.
- The link cleaner removes known tracking parameters locally and refuses likely signed/tokenized URLs. It does not create permanent shortened URLs, which would require a hosted redirect/storage service.

## Practical limits

- PDF merge/split/image-to-PDF: 10 files, 50 MiB total, 500 pages. Output is page-only; forms, links, comments, bookmarks and signatures are not preserved.
- Document conversion/PDF compression: up to 25 MiB, 50 pages, and 200,000 characters. Encrypted or restricted files are rejected. PDF→Word extracts readable text only; no OCR, original tables or layout. DOCX→PDF extracts main text and produces raster pages. Lossy PDF compression reduces image-heavy PDFs by rasterizing pages to JPEG; search, links, forms, tags and signatures are lost. Keep originals; output may be larger.
- Image: browser-supported JPG, PNG, WebP, up to 4096px per side. PNG quality below 100 reduces colors while preserving alpha; JPG removes transparency. Output may be larger. Plain-background removal is not general AI subject segmentation and can fail when backgrounds are busy or match the subject.
- Media: up to 50 MiB input; audio up to two minutes; GIF clips up to 12 seconds, source up to ten minutes, maximum side 480px and capped frame rate. Format support depends on the browser. GIF output is silent and may be larger.
- Text comparison measures local token overlap between two texts, not web-wide plagiarism or AI authorship detection. It cannot determine authorship.
- QR input capped at 500 UTF-8 bytes; test scans before distribution. Bill values are rounded for display; adjust final individual payments as needed.

## Optional Pro edition

The existing separately available Pro Offline Edition contains its original 11 tools and batch-image processing. It is available on [Gumroad for US$15, one time](https://duvetdreams4.gumroad.com/l/ebdnib). All free website categories remain free. Sponsorships are not open; the free site does not collect payments.

## Languages

English, Japanese, French, Spanish, German, Portuguese, Italian, Arabic (RTL), Hindi, Swahili, Kinyarwanda, Simplified Chinese and Korean. Automatic preference follows the browser's supported languages. Select a language manually whenever needed.

## Run locally

Use a local HTTP server (required for advanced browser modules and workers):

```sh
git clone https://github.com/Dellyboo/pocket-toolbox.git
cd pocket-toolbox
python3 -m http.server 8000
```

Open http://localhost:8000. No build step or paid service is required.

## Tests

```sh
node --test tests/*.test.cjs
# Optional real Chromium tests (install tooling outside the app):
npm install --no-save playwright jsqr
npx playwright install chromium
node tests/browser.mjs
```

The core browser suite checks 13 locales at 320px, 390px and 1440px, every panel, direct links, existing tools, image downloads and real PDF files. New modules were also tested with actual local document/media conversions, QR decoding, and a synthetic/CC0 background-removal test; the speed-test UI and currency success/error flow were tested with controlled network fixtures. Cloudflare's live measurement endpoints were verified with small generated test payloads; the live currency endpoint timed out during validation, and manual rates work independently.

## Licenses and sources

- App code [MIT](LICENSE); BOXA names and visual branding are not licensed as third-party trademarks.
- Vendored QR Code Generator for JavaScript 1.4.4: [MIT notice](vendor/LICENSE-qrcode-generator.txt).
- pdf-lib 1.17.1: [MIT notice](vendor/LICENSE-pdf-lib.txt) and dependency notices under vendor/.
- PDF.js 5.6.205: [Apache-2.0 notice](vendor/pdfjs/LICENSE), CMap, font, ICC and WASM notices under vendor/pdfjs. CMap and standard-font binaries are packed losslessly in bounded local asset files with original names, offsets and checksums; `scripts/pack-pdfjs-assets.py` reproduces these from the upstream distribution.
- MP3 / GIF encoders: [local notices and LGPL/MIT licenses](vendor/media/NOTICE.md); [corresponding LAME source](vendor/media/lamejs-1.2.1-source.tar.gz).
- Optional external services: [Cloudflare Speed Test](https://speed.cloudflare.com/about), [Cloudflare privacy](https://www.cloudflare.com/privacypolicy/), [Frankfurter reference-rate API](https://frankfurter.dev/).
