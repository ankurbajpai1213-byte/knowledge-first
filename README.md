# North Star — Offline Hub MVP

**The good parts of the internet, without the dangers and distractions.**

North Star is a child-first knowledge space for reading, curiosity, discovery, understanding, privacy, and intellectual independence—not engagement maximization or behavioural profiling.

## Current prototype

- Calm, tablet-friendly home with My Books, Dictionary, Encyclopedia, Explore, and Offline Collections.
- Import multiple PDFs and keep them in the browser's local IndexedDB library.
- PDF reading with page navigation, zoom, last-page retention, text search, and text selection lookup.
- Offline starter dictionary and an original cross-subject encyclopedia corpus covering science, biology, Earth, mathematics, history, and more.
- Catalogue search across dictionary definitions, encyclopedia entries, PDF titles, and imported ZIM archive names.
- Online discovery is explicitly external; local resources are distinguished from web results.
- PWA app-shell caching and a network-state indicator.
- Import ZIM archives into the browser's Origin Private File System (OPFS); metadata is stored in IndexedDB.

## Current status — important

**This is a build-in-progress, not an acceptance-tested offline product.** The UI and storage layers exist, but the ZIM engine is not integrated: imported archives are not yet article-readable, title-searchable by their internal article index, or navigable through ZIM links.

PDF.js is still loaded from cdnjs. The service worker now attempts to cache its script and worker at install time, but this needs a real browser test after first online install and a full offline relaunch. It is not yet equivalent to vendoring the engine locally.

The dictionary and encyclopedia are original starter content, not a comprehensive licensed reference collection. No Android APK, native storage layer, production parental controls, child account, or device lockdown exists yet.

## Run locally

Serve the repository over localhost (service workers and OPFS require a secure context; localhost qualifies). For example, run the command: python -m http.server 8000

Then open http://localhost:8000.

Use a current Chromium browser for OPFS and large-file testing. Import your own PDF to test the reading flow. A genuine ZIM archive can be imported and stored, but its article reader is still pending.

## Build checks

GitHub Actions runs JavaScript syntax checks for app.js, offline-hub.js, and sw.js, validates the web manifest, and verifies that the main app shell references the offline hub modules.

Hands-on browser acceptance checklist: [OFFLINE-HUB-ACCEPTANCE-TESTS.md](OFFLINE-HUB-ACCEPTANCE-TESTS.md)

## Next engineering priorities

1. Integrate a ZIM reader engine into North Star's reader/navigation surface.
2. Validate OPFS import and archive persistence with a multi-gigabyte ZIM.
3. Test the service worker and PDF.js with internet disconnected after installation.
4. Add a second substantial, fully offline content pack and provenance metadata.
5. Move from browser prototype to Android app and managed local file storage.
6. Add backup/export and test storage quota/persistence behavior.

## Product principles

- Curiosity over performance scoring
- Privacy by design and data minimization
- Offline-first core functionality
- Safety without intellectual confinement
- Core educational use remains useful without subscription
- No engagement loops, streaks, or attention-maximizing feeds

Experimental prototype, not a secure child-facing production product.
