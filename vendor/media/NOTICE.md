# Media Converter third-party notices

This folder contains separate, unmodified browser scripts:

- **LAME / lamejs 1.2.1** — Alex Zhukov, port of jump3r / LAME; package license LGPL-3.0. Project: https://github.com/zhuker/lamejs ; LAME: https://lame.sourceforge.io/ . Upstream notice: [lamejs-LICENSE.txt](lamejs-LICENSE.txt). Full license: [LGPL-3.txt](LGPL-3.txt), [GPL-3.txt](GPL-3.txt). Corresponding source and build scripts from the same version: [lamejs-1.2.1-source.tar.gz](lamejs-1.2.1-source.tar.gz). The editable preferred form, including unminified bundle, is in this archive. The Toolbox dynamically loads the separate library; it is not incorporated into its MIT-licensed source. The user may replace the library with a compatible modified version.
- **gifenc 1.0.3** — Matt DesLauriers; MIT. https://github.com/mattdesl/gifenc ; [gifenc-LICENSE.md](gifenc-LICENSE.md).

Npm tarballs verified against their registry package integrity (SHA-512) during vendoring:
- lamejs@1.2.1: sha512-s7bxvjvYthw6oPLCm5pFxvA84wUROODB8jEO2+CE1adhKgrIvVOlmMgY8zyugxGrvRaDHNJanOiS21/emty6dQ==
- gifenc@1.0.3: sha512-xdr6AdrfGBcfzncONUOlXMBuc5wJDtOueE3c5rdG0oNgtINLD+f2iFZltrBRZYzACRbKr+mSVU/x98zv2u3jmw==

No remote libraries or media-processing service is used.
