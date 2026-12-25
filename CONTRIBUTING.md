# Contributing to BOXA Toolbox

Thanks for helping make small tasks easier. This is a dependency-light, privacy-first frontend with no backend.

## Report a problem or suggest a change

- [Bug report](https://github.com/Dellyboo/pocket-toolbox/issues/new?template=bug.md): provide a browser/version, device or viewport, UI language, minimal steps, the expected result and the actual result.
- [Feature request](https://github.com/Dellyboo/pocket-toolbox/issues/new?template=feature.md): explain the everyday problem, why it belongs in this toolbox and what privacy-preserving behavior looks like.
- Search [existing issues](https://github.com/Dellyboo/pocket-toolbox/issues) first.
- Replace real personal information, passwords, links, images and text with synthetic examples. Never include passwords, tokens or sensitive material in an issue or screenshot.

## Make a contribution

1. Fork the repository, create a descriptive branch, and run the site locally with `python3 -m http.server 8000`.
2. Keep changes focused. Pure functions belong in `tools.js`; browser behavior and translations are in `app.js`; structure in `index.html`; styles in `style.css`.
3. Keep tools fully local, responsive, keyboard-operable, and multilingual. Avoid analytics, network calls, external services, and new runtime dependencies without a clear reason discussed in an issue.
4. Update all supported locale labels and test manual language persistence when touching UI. Use semantic controls and visible keyboard focus; preserve contrast.
5. Run `node --test tests/tools.test.cjs tests/locales.test.cjs` and, for UI changes, the browser suite in the README. Add regression coverage for any behavior change.
6. Open a pull request explaining what changed, why, the actual checks run and any limitations. Screenshots using synthetic sample content are welcome.

Software contributions are MIT-licensed. BOXA brand marks are reserved to their owner and should not be repurposed as another product’s branding. Please preserve third-party notices.

Translation source JSON files are bundled by running node scripts/build-locales.cjs. Every locale must include all source keys.
