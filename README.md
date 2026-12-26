# North Star — Offline Hub MVP

**The good parts of the internet, without the dangers and distractions.**

North Star is a child-first knowledge space for reading, curiosity, discovery, understanding, privacy, and intellectual independence—not engagement maximization or behavioural profiling.

## Connected Knowledge Engine — first build

- Added a Connected Knowledge screen and local graph builder.
- Creates explainable topic links across catalogue books, imported PDF titles, starter dictionary entries, and starter encyclopedia articles.
- Search a title or topic, expand connections, and open imported local PDFs from related nodes.
- Connections expose their basis (shared topic tags) and provenance. Catalogue-only titles are not treated as full-text indexed.
- This is the first graph layer, not the final intelligent engine. Next layers: full-text extraction/indexing, passage and concept entities, evidence-backed links with source snippets, semantic retrieval across books, and age-aware discovery.

## Current prototype

- Calm, tablet-friendly home with My Books, Dictionary, Encyclopedia, Explore, and Offline Collections.
- Import multiple local documents (PDF, EPUB, DOCX, ODT, FB2, HTML, TXT, Markdown, CSV, RTF) and keep them in the browser's local IndexedDB library. Text formats open in a section-based reading view; PDFs use the paginated PDF.js canvas reader.
- Import a folder of supported local document formats in one action (folder picker; ZIP extraction remains a local step).
- Age-banded sample catalogue tracks which titles are imported and offers direct Read buttons for matching local PDFs.
- PDF reading with page navigation, zoom, last-page retention, text search, and text selection lookup; section navigation and last-section retention for extracted-text documents.
- Offline starter dictionary and an original cross-subject encyclopedia corpus covering science, biology, Earth, mathematics, history, and more; dictionary and encyclopedia lookup views also query imported ZIM archives (e.g. English Wiktionary/Wikipedia) through the experimental local libzim engine.
- Actionable home search across dictionary definitions, encyclopedia entries, imported document titles, indexed local passages, and ZIM archive names; document and passage hits open their source resource.
- Remove imported ZIM archives from the local shelf, cleaning up OPFS content and metadata.
- Initial OPFS-to-libzim Web Worker adapter for archive reopening, article retrieval, article counts, and search.
- Online discovery is explicitly external; local resources are distinguished from web results.
- PWA app-shell caching and a network-state indicator.
- Import ZIM archives into the browser's Origin Private File System (OPFS); metadata is stored in IndexedDB.

## Current status — important

**This is a build-in-progress, not an acceptance-tested offline product.** The UI, local archive storage, experimental libzim worker bridge, archive search, article retrieval, sanitized article rendering, internal-link routing, and archive-local image loading are implemented in code. The official OpenZIM v0.95 JS/WASM bundle can be fetched, size/hash verified, and cached locally through the setup flow. However, these paths have not yet passed a hands-on browser test with a genuine ZIM archive; code and mock-worker checks are not proof of runtime compatibility.

PDF.js now loads through same-origin `vendor-cache/` URLs. The v19 service worker downloads the engine and worker from cdnjs during online installation, stores them in Cache Storage under those local paths, and serves them offline with a CDN fallback on cache miss. This removes the page's direct CDN dependency after a successful online install, but still requires a real browser test after install and a full offline relaunch. PDF.js and JSZip are cache-managed dependencies, not committed as vendored binaries. JSZip now also loads from a same-origin cache path, allowing EPUB/DOCX/ODT extraction offline after a successful online install.

The built-in dictionary and encyclopedia are original starter content, not a comprehensive licensed reference collection. Full reference coverage requires users to import appropriate ZIM archives; archive discovery/search integration is now connected in the lookup screens, but archive import and engine runtime remain acceptance-test pending. Content source and storage guidance: [OFFLINE-KNOWLEDGE-CONTENT.md](OFFLINE-KNOWLEDGE-CONTENT.md). No Android APK, native storage layer, production parental controls, child account, or device lockdown exists yet.

## Run locally

Serve the repository over localhost (service workers and OPFS require a secure context; localhost qualifies). For example, run the command: python -m http.server 8000

Then open http://localhost:8000.

Use a current Chromium browser for OPFS and large-file testing. Import your own PDF to test the reading flow. A genuine ZIM archive can be imported and stored. The experimental reader is wired for archive article count, search, article display, internal links, and local archive images; genuine-archive browser acceptance remains pending.

## Build checks

GitHub Actions runs JavaScript syntax checks for app.js, offline-hub.js, and sw.js, validates the web manifest, and verifies that the main app shell references the offline hub modules.

Hands-on browser acceptance checklist: [OFFLINE-HUB-ACCEPTANCE-TESTS.md](OFFLINE-HUB-ACCEPTANCE-TESTS.md)

## Next engineering priorities

1. Run genuine-browser acceptance against a real ZIM archive: engine setup, import, article count, search, redirects, article payloads, internal links, fragments, and archive images.
2. Verify PWA installation and cold offline restart on HTTPS/localhost; confirm the full app shell and PDF.js plus its worker work offline.
3. Exercise PDF reading with real books: page navigation, zoom, search, lookup, resume state, and bookmarks.
4. Stress-test large ZIM/PDF storage, quota handling, OPFS persistence, and browser/device memory limits.
5. Add a second substantial, fully offline content pack with clear provenance and content boundaries.
6. Move from browser prototype to Android app and managed local file storage; then add backup/export and evaluate device-level reliability.

## Product principles

- Curiosity over performance scoring
- Privacy by design and data minimization
- Offline-first core functionality
- Safety without intellectual confinement
- Core educational use remains useful without subscription
- No engagement loops, streaks, or attention-maximizing feeds

Experimental prototype, not a secure child-facing production product.


## Experimental ZIM archive reader

The Offline Collections view now connects imported OPFS ZIM archives to the libzim WebAssembly worker bridge. Open an archive to load its article count, search archive content, and open article pages. Article HTML is parsed and active scripts, forms, embedded objects, and external URLs are removed; internal links are routed back through the archive reader. The reader engine is loaded from the official OpenZIM javascript-libzim prototype distribution on first use, so initial engine setup requires internet. This integration is experimental and needs browser testing with real ZIM files, especially redirects, article paths, large archives, and offline engine cold-start.

## Local full-text knowledge indexing (prototype layer)

- Newly imported supported documents trigger automatic local indexing; the Connected Knowledge view retains a **Rebuild local index** action for a full manual refresh. Existing passage records are preserved, so importing a new book does not wipe previously indexed books.
- It uses the universal local extraction adapter for supported imported documents (PDF, EPUB, DOCX, HTML, TXT, Markdown, CSV and basic RTF), chunks text into passages, records source book and page/chapter ordinal, and stores the passage index in a separate local IndexedDB database.
- Exact phrase search returns matching passage excerpts with book/page provenance and a button to open the source PDF. The current indexer skips documents that already have passage records; a dedicated update/rebuild control and file-change fingerprinting are still needed for re-indexing modified source files.
- Text extraction is browser-local; PDF contents and passage index are not uploaded by this module.
- This first pass is extractive search, not a generative model or full semantic engine. Scanned/image-only PDFs without OCR text may produce few or no passages. Browser memory, quota, PDF.js availability, and real-device testing remain constraints.


## Evidence-ranked local knowledge retrieval — next engine layer

The full-text index now stores unique normalized terms per passage and ranks search matches using term frequency, title relevance, and exact-phrase evidence. Search results preserve the imported book name and page span. The result view can surface passages in other books sharing indexed terms, with their own source/page provenance and a visible explanation of the lexical link. These links are a discovery aid—not proof that two passages mean the same thing or that their authors agree.

The index still uses PDF.js selectable text and local IndexedDB. It is not yet a semantic embedding model, a question-answering generator, OCR, or a content-understanding system. Runtime testing is still required.

## Age-aware catalogue data model

Catalogue version 2 keeps a provisional broad age shelf separate from the dimensions that matter for individual book decisions:
- `ageFrom` and `bestAgeRange`: discovery guidance, not access restriction.
- `readingDifficulty`: language complexity / reading maturity; currently unset for sample entries.
- `contentMaturity` and `contentNotes`: suitability concerns independent of prose difficulty.
- `adultGuidance`: contextual support notes, separate from age or difficulty.
- `assessmentSource` and `assessmentStatus`: provenance and whether a title has actually received an individual assessment.

The 29-book prototype catalogue's broad shelf bands are explicitly marked provisional and not individually assessed. Do not treat these as substitutes for the user's detailed 134-title assessment or infer missing maturity/difficulty ratings from age band alone.


## Local question explorer — retrieval-first prototype

Connected Knowledge now has a question exploration panel. It searches locally indexed PDF passages plus the built-in North Star starter encyclopedia and dictionary. It displays source excerpts, title and page spans, and lets the user open the source PDF. It explicitly reports when no local evidence is found.

This is **retrieval, not answer generation**: it uses keyword overlap and phrase evidence. It does not yet synthesize an answer, resolve conflicting claims, infer causality, understand context beyond retrieved passages, or provide a semantic embedding search. The interface states this limitation rather than presenting retrieved snippets as a definitive answer. The module runs against local IndexedDB and does not upload book text.


## Age-shelf browsing filter

The My Books catalogue now lets users browse broad age bands using a simple shelf filter. This filter is intentionally only a way to navigate the sample catalogue; it is not a child-safety recommendation or a suitability verdict. Individual content maturity, reading difficulty, and adult-guidance assessments remain distinct fields and must be completed title by title before this can guide real child reading decisions.


## Universal local document ingestion — build layer

The My Books import flow and local full-text index now share a format adapter (content-ingest.js) so new documents can be processed through the same path instead of hand-indexing each title. Supported extraction formats are:
- PDF with selectable text (page-aware)
- EPUB (spine order and chapter text)
- DOCX (document XML text)
- HTML/XHTML (visible body text, scripts/styles/navigation removed)
- TXT, Markdown, CSV, and basic RTF text

Imported files remain in the browser's local IndexedDB library. The Connected Knowledge index chunks extracted content into passages, preserves source title and page/chapter ordinal, stores normalized terms locally, and uses the same lexical evidence ranking and source excerpts for search and question exploration.

**Format and offline caveats:** scanned PDFs need OCR (not included); complex EPUB layouts, image-only books, tables, footnotes, and formatting may not survive text extraction; RTF extraction is basic; DOCX/EPUB require JSZip. PDF.js and JSZip are currently loaded from CDN and the service worker attempts to cache them during an online install. A cold offline install cannot fetch those engines. Runtime tests across formats, large files, storage quota and target tablet performance are still required. This is not yet a semantic embedding model or a generated-answer engine.


## Book reader and cross-reference lookup update

- The section reader now preserves paragraph breaks and splits long text into reading-sized sections without intentionally cutting at arbitrary fixed character positions when a paragraph boundary is available.
- In-book search works across PDF page text and extracted sections from EPUB, DOCX, ODT, FB2, HTML, TXT, Markdown, CSV and RTF. Search returns the matching PDF page numbers or document section ordinals and jumps to the first match.
- The starter offline dictionary now also searches the user's indexed local books and shows matching passage snippets with a source format label and an Open source action. This remains a local lexical lookup; it is not a licensed comprehensive dictionary and does not infer definitions from context.
- A reader request token prevents slower document extraction from an earlier book selection from replacing the currently requested book.
- GitHub Actions static checks passed for the test fixture and importer error-message corrections (run #255). The latest dictionary/search additions are awaiting their own workflow run; browser UI, accessibility, real file imports, and airplane-mode behavior remain unverified.


## Large-document indexing memory guard

The indexer hashes imported documents up to 32 MiB to detect same-name/same-size file replacements. Larger files use a metadata fingerprint (name, size and last-modified timestamp) to avoid reading a second complete file copy into memory just for hashing. This is a deliberate memory/performance trade-off: if a large file is replaced with another file having identical metadata, the user should force a local index rebuild. This guard does not remove memory use from the actual document extraction path; large PDFs and archives still require target-browser testing.
