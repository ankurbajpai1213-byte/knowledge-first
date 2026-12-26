# North Star Offline Hub — Acceptance Test Log

This document is the prototype test checklist. Mark an item PASS only after a hands-on run. Source-code presence or UI placeholders do not count as passing.

## Current browser prototype
- [ ] Install North Star as a PWA from HTTPS/localhost.
- [ ] Launch once online, then close and relaunch in airplane mode.
- [ ] App shell loads without network.
- [ ] Import a text-based PDF, reopen it, page forward/back, zoom, and retain last page.
- [ ] Import TXT, Markdown, HTML, EPUB, and DOCX files; confirm the supported text extraction and shelf display.
- [ ] Run Index my books locally and confirm passages from each supported format appear with source provenance.
- [ ] Search those indexed passages and open the source document.
- [ ] Import a basic RTF file and verify extracted text; record formatting loss.
- [ ] Confirm an unsupported extension is rejected with a useful message and does not enter the library.
- [ ] Reopen a PDF after previewing an EPUB/DOCX and confirm the PDF canvas and navigation still work.
- [ ] Import a scanned/image-only PDF and record whether rendering works; OCR is not in current scope.
- [ ] Search inside a PDF and confirm matching page navigation.
- [ ] Add multiple PDFs and browse the local shelf.
- [ ] Search catalogue for a PDF title, starter dictionary/encyclopedia terms, and imported ZIM archive titles.
- [ ] Open global-search dictionary and encyclopedia results and confirm they navigate to the correct local resource.
- [ ] Open a global-search PDF result and confirm it opens the selected book.
- [ ] Remove a stored ZIM archive and confirm both OPFS bytes and IndexedDB metadata are cleared.
- [ ] Use the built-in dictionary and starter encyclopedia offline.
- [ ] Import a genuine ZIM archive and verify it remains stored after restart.
- [ ] Open ZIM articles, title-search, and follow internal article links; this is experimental and requires a real archive test.
- [ ] Install/use a second offline resource collection and verify its contents without internet.
- [ ] Confirm the app clearly distinguishes installed local content from online discovery.

## Known blockers / engineering follow-up
1. PDF.js now uses same-origin `vendor-cache/pdf.min.js` and `vendor-cache/pdf.worker.min.js` paths. The v18 service worker fetches the CDN assets during install, caches them under these local request URLs, and falls back to the CDN on a cache miss. Confirm both cached local-path responses exist after an online install and PDF reading works after a fully offline relaunch. This remains browser acceptance pending and is cache-managed, not source-vendored.
2. ZIM import writes archive bytes to OPFS and keeps metadata in IndexedDB. The experimental reader wires article count, search, article rendering, internal-link routing, fragment navigation, and archive-local image retrieval through the OpenZIM javascript-libzim v0.95 worker. The official JS/WASM bundle is fetched, size/hash verified, and cached locally by the setup flow. None of these paths has yet been accepted in a real browser against a genuine archive. Worker startup errors reject the request instead of waiting for the full timeout. OPFS persistence and large-file imports require hands-on validation.
3. Built-in dictionary and encyclopedia are tiny starter datasets, not full external collections.
4. Browser storage quotas, persistence prompts, file import, and offline behavior vary by browser and operating system.
5. No Android APK or native storage integration exists yet.
6. Mock-worker tests exercise the adapter protocol and error cleanup, not actual WASM execution. The upstream WASM worker files are fetched, checksum-verified and cached under vendor/libzim by the setup flow; real browser/archive compatibility still must be tested.

## ZIM engine offline setup and archive validation

- [ ] While online, click Prepare ZIM reader for offline use and wait for the success confirmation.
- [ ] Confirm readiness reports the ZIM JS and WASM bundle cached in the current v18 shell cache.
- [ ] Click Test engine with local archive; confirm actual worker/WASM initialization and article count against the imported genuine archive.
- [ ] Confirm `zim-worker-loader.js` loads the cached `vendor/libzim/libzim-wasm.js` and resolves the WASM in the same directory.
- [ ] Reload North Star, disconnect network, then create the ZIM engine worker and open a local archive.
- [ ] Confirm article count, search and getEntryByPath against a genuine archive; record the exact archive and browser.
- [ ] Confirm relative article links and fragment targets work; note redirects, images and missing media.
- [ ] Confirm archive-local article images load with their correct MIME type and external image URLs remain blocked.
- [ ] If setup fails, capture the browser console error and confirm archive import remains available independently.

## Test environment to record
- Browser / version:
- OS / device:
- Network state:
- PDF file and size:
- ZIM archive and size:
- Result / bug notes:


## Age-banded catalogue and folder import

- Open My Books and confirm four age shelves and the sample title list load.
- Use **Import extracted book folder** to select a folder containing the sample PDFs; confirm PDFs import without selecting each file individually.
- Confirm catalogue imported counts update and matching titles show **Available on this device** with a Read button.
- Confirm non-PDF files (including the legacy DOC entry) are not imported as PDFs and do not break the batch.
- Confirm app shell cache includes age-library.css and north-star-library-catalogue.json after a fresh service-worker install.


## Universal ingestion limitations to verify
- EPUB extraction follows the OPF spine and extracts chapter text only; images, complex layout, tables, footnotes, and some navigation may be omitted.
- DOCX extraction reads the main document XML; headers, footers, comments, embedded media, and layout are not preserved.
- HTML strips script/style/navigation and extracts body text; external linked assets are not ingested.
- Scanned PDFs need OCR, which is not included.
- PDF.js and JSZip are CDN-loaded and opportunistically cached on online service-worker installation; cold offline installation is not supported.
- Indexing large documents can consume substantial memory/storage; measure on the target tablet before adding local embedding models or answer generation.
