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
- [ ] Use the built-in dictionary and starter encyclopedia offline.
- [ ] Import a genuine ZIM archive and verify it remains stored after restart.
- [ ] Open ZIM articles, title-search, and follow internal article links (blocked until reader engine is integrated).
- [ ] Install/use a second offline resource collection and verify its contents without internet.
- [ ] Confirm the app clearly distinguishes installed local content from online discovery.

## Known blockers / engineering follow-up
1. PDF.js and its worker remain CDN references, but the app-shell service worker now attempts to cache both during installation. This is not equivalent to locally vendored assets; confirm the cache install succeeds online and PDF reading works after a fully offline relaunch.
2. ZIM import now writes archive bytes to OPFS and keeps metadata in IndexedDB. It still has no ZIM parser, article renderer, title search, or internal-link routing. OPFS persistence and large-file imports require hands-on validation.
3. Built-in dictionary and encyclopedia are tiny starter datasets, not full external collections.
4. Browser storage quotas, persistence prompts, file import, and offline behavior vary by browser and operating system.
5. No Android APK or native storage integration exists yet.

## Test environment to record
- Browser / version:
- OS / device:
- Network state:
- PDF file and size:
- ZIM archive and size:
- Result / bug notes:
