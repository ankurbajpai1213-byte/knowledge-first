# North Star

**The good parts of the internet, without the dangers and distractions.**

North Star is a child-first knowledge and learning technology project centered on reading, curiosity, discovery, understanding, privacy, and intellectual independence—not engagement maximization or behavioral profiling.

## Current prototype: Engine MVP

- Tablet-like home screen: **My Books**, **Dictionary**, **Encyclopedia**, **Explore**
- Local PDF import and library persistence using browser IndexedDB
- PDF rendering, page navigation, zoom, page position retention, and text search
- Text selection from rendered PDF text layer
- Context menu to send selected text to Dictionary, Encyclopedia, or Explore
- Small local dictionary and encyclopedia starter corpus
- Offline local search across starter content
- Online Explore mode opens external web search and distinguishes external results

## Try it

GitHub Pages (once published): https://ankurbajpai1213-byte.github.io/knowledge-first/

The prototype is static. PDF.js currently loads from a CDN, so the first PDF renderer load requires internet. Imported PDFs and starter knowledge are stored/available locally in the browser, but reliable fully-offline operation requires vendoring PDF.js assets and testing service-worker caching. This is a planned engineering step.

## Local PDF storage

PDFs are stored in IndexedDB in the browser profile on the device where imported. They are not uploaded by this app. Clearing browser site data can delete this library. This is a prototype storage model, not managed backup or sync.

## Known limitations

- Dictionary and encyclopedia are small demonstration datasets, not comprehensive reference works.
- No licensed dictionary or encyclopedia corpus is included.
- PDF search scans pages on demand; it is not yet indexed.
- PDF rendering currently depends on PDF.js CDN.
- Online discovery is plain external search, not a child-safe search service.
- No production parental controls, content moderation, child account, or device lockdown.
- UI is functional scaffolding; design refinement comes later.
- Not a production-secure or certified child-safe product.

## Next engineering priorities

1. Vendor PDF.js locally and add service worker for reliable offline app-shell operation.
2. Build searchable indexed local knowledge with source metadata.
3. Evaluate legally reusable dictionary and encyclopedia content.
4. Add reader text layer, selection positioning, annotations, bookmarks, and progress.
5. Add import/export backup for local library and content database.
6. Separate modules and prepare Android packaging/device integration.
7. Establish content provenance, licensing, and child-safety evaluation before deployment.

## Product principles

- Curiosity over performance scoring
- Privacy by design and data minimization
- Offline-first core functionality
- Safety without intellectual confinement
- Core educational use remains useful without subscription
- No engagement loops, streaks, or attention-maximizing feeds

Experimental prototype, not a secure child-facing production product.
