# North Star Offline Hub — Acceptance Test Log

This document is the prototype test checklist. Mark an item PASS only after a hands-on run. Source-code presence or UI placeholders do not count as passing.

## Current browser prototype
- [ ] Install North Star as a PWA from HTTPS/localhost.
- [ ] Launch once online, then close and relaunch in airplane mode.
- [ ] App shell loads without network.
- [ ] Import a text-based PDF, reopen it, page forward/back, zoom, and retain last page.
- [ ] Import a scanned/image-only PDF and record whether rendering works; OCR is not in current scope.
- [ ] Search inside a PDF and confirm matching page navigation.
- [ ] Add multiple PDFs and browse the local shelf.
- [ ] Search catalogue for a PDF title, starter dictionary/encyclopedia terms, and imported ZIM archive titles.
- [ ] Open global-search dictionary and encyclopedia results and confirm they navigate to the correct local resource.
- [ ] Open a global-search PDF result and confirm it opens the selected book.
- [ ] Remove a stored ZIM archive and confirm both OPFS bytes and IndexedDB metadata are cleared.
- [ ] Use the built-in dictionary and starter encyclopedia offline.
- [ ] Import a genuine ZIM archive and verify it remains stored after restart.
- [ ] Open ZIM articles, title-search, and follow internal article links (blocked until reader engine is integrated).
- [ ] Install/use a second offline resource collection and verify its contents without internet.
- [ ] Confirm the app clearly distinguishes installed local content from online discovery.

## Known blockers / engineering follow-up
1. PDF.js and its worker remain CDN references, but the app-shell service worker now attempts to cache both during installation. This is not equivalent to locally vendored assets; confirm the cache install succeeds online and PDF reading works after a fully offline relaunch.
2. ZIM import writes archive bytes to OPFS and keeps metadata in IndexedDB. A worker adapter now targets OpenZIM javascript-libzim, but the matching libzim JS/WASM worker bundle is not yet vendored; article rendering, archive title/full-text search, and internal-link routing remain blocked on that engine bundle and UI integration. OPFS persistence and large-file imports require hands-on validation.
3. Built-in dictionary and encyclopedia are tiny starter datasets, not full external collections.
4. Browser storage quotas, persistence prompts, file import, and offline behavior vary by browser and operating system.
5. No Android APK or native storage integration exists yet.
6. The libzim adapter has not been exercised against a real archive yet; the upstream WASM worker files must be added under vendor/libzim and then tested in a browser.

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
