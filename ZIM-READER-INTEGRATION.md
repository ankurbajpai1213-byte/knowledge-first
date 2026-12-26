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


## Engine-level integration research update (26 Dec 2026)

The direct WASM route is now better specified than the earlier general shortlist. OpenZIM's `javascript-libzim` provides a C++ libzim reader compiled to WASM/ASM.js, with an existing browser prototype that mounts a selected ZIM File into Emscripten WORKERFS inside a Web Worker. The official prototype protocol already handles archive init, article count, entry retrieval, basic search, title suggestions, and search snippets.

### API available from the current project documentation

- `Module.loadArchive(filename)`
- `Module.getArticleCount()`
- `Module.getEntryByPath(path)`
- Entry: `getTitle()`, `getPath()`, `isRedirect()`, `getRedirectEntry()`, `getItem(follow)`
- Item: `getMimetype()`, `getData()`
- Blob: `getContent()`
- Search: `Module.search(query, maxResults)`
- Suggestions: `Module.suggest(query, maxResults)`
- Enhanced snippets: `Module.searchWithSnippets(query, maxResults)`

### Required local engine files

The reader must use a matching Emscripten worker/glue JS and WASM binary. The upstream project publishes releases and nightly artefacts; the prototype uses files named along the lines of `libzim-wasm.dev.js` and `libzim-wasm.dev.wasm`, plus related ASM builds. We must vendor a matching pair into North Star's own static assets and cache them in the app shell. Do not load the engine from a remote CDN at runtime: a disconnected child device must be able to launch the reader.

### Proposed North Star adapter

1. Resolve imported archive metadata from IndexedDB.
2. Reopen its OPFS file using `navigator.storage.getDirectory()`, `getFileHandle(id)`, then `handle.getFile()`.
3. Pass that File object to a dedicated libzim Web Worker; WORKERFS allows the worker to read file-backed archive data without copying the whole multi-GB ZIM into JS heap memory.
4. Keep archive parsing, title/full-text search, article retrieval, and redirect resolution in the worker.
5. Return only search metadata or article bytes to the UI thread.
6. Render article HTML in a restrictive sandboxed iframe. Resolve internal ZIM paths through a North Star navigation bridge; block external navigation by default and do not run archive scripts in the first MVP.
7. Add a multi-archive selector and keep per-archive last article/path in local metadata.

### Known implementation constraint

The upstream API is documented as unstable before 1.0, and some released precompiled binaries may not support search snippets; a source build is needed for that feature. First integration should therefore target basic title/full-text search and article rendering, with snippets treated as optional.

### Source material

- OpenZIM javascript-libzim README: https://github.com/openzim/javascript-libzim
- Browser WORKERFS prototype: https://openzim.github.io/javascript-libzim/tests/prototype/
- Large-file access test: https://openzim.github.io/javascript-libzim/tests/test_large_file_access/
- Kiwix JS PWA and its content-serving/service-worker approach: https://github.com/kiwix/kiwix-js-pwa
