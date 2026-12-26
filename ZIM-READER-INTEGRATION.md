# ZIM reader integration investigation

## Shortlist
1. **Kiwix JS / Kiwix JS PWA** — a full JavaScript ZIM reader with title search, article display, navigation, multiple archive handling, and offline operation. It supports the ZIM ecosystem broadly and uses a service-worker content delivery mode for richer archives.
2. **openzim/javascript-libzim** — libzim compiled to WebAssembly/ASM.js for browser-based ZIM access. Its repository includes a prototype and large-file access tests using Emscripten WORKERFS and a Web Worker.

## North Star implementation direction
The current prototype is a static web app. A full ZIM reader needs more than saving a .zim file: it needs archive indexing/search, article and asset retrieval, article rendering, internal-link handling, and secure content isolation.

The most practical next technical proof is to run Kiwix JS PWA locally with a real ZIM archive, inspect its architecture and integration boundaries, and then determine whether its reader surface can be embedded/adapted while North Star retains the main library/home experience. If tighter engine-level integration is required, evaluate javascript-libzim WASM as a lower-level reader.

## File storage
ZIM archives can be multi-gigabyte. IndexedDB Blob storage is not a safe default for large archive imports. Prefer the browser Origin Private File System (OPFS) or a user-granted persistent file handle for the archive bytes, and store only metadata in IndexedDB. The reader must be able to reopen the stored archive and read ranges without loading the entire file into memory. Validate browser support and persistence.

## Important integration/security notes
- ZIM content can include scripts and active content; render it in a controlled sandbox and block/limit external navigation.
- A ZIM reader may need its own service worker and origin-scoped content interception. North Star's current service worker is only an app-shell cache; it is not a ZIM content server.
- Kiwix JS and javascript-libzim are GPL-family projects. Keep license notices and source/architecture obligations tracked for future distribution. This is not a blocker for the current internal prototype.
- Do not mark the ZIM acceptance criteria complete until we can open a real archive, title-search articles, navigate internal links, and repeat those tests offline.

## Sources
- Kiwix JS: https://github.com/kiwix/kiwix-js
- Kiwix JS PWA: https://github.com/kiwix/kiwix-js-pwa
- javascript-libzim: https://github.com/openzim/javascript-libzim
- Libzim: https://github.com/openzim/libzim
