# North Star prototype — decided / built / remaining

Branch: north-star/offline-hub-mvp
Last reviewed: 26 December 2026 (latest code changes: ZIM initialization validation, PDF worker reset/error messaging, shell cache v16, and invalid article-count regression test; latest CI passed through commit 9501d018, regression test commit pending CI).

This is an engineering status, not a device acceptance sign-off. “Built” means code is present. “CI passed” means repository checks passed. “Hands-on test pending” means no real browser/tablet acceptance result has been recorded.

## Offline Hub and reader

| Decided feature | Built now | Remaining |
|---|---|---|
| Child-friendly knowledge home | Home dashboard with library, dictionary, encyclopedia, collections, Explore, connected knowledge, learning paths and curiosity | Test layout/interaction on tablet |
| Browse personal local library | Local book/document shelf and import controls | Test storage limits and large files on target device |
| PDF reading | PDF.js reader, page navigation, zoom, search, selected-text lookup | Cold offline launch, large PDF and real-book tests |
| Continue reading | Last-opened book/page card | Hands-on persistence test |
| Recently opened books | Local history list, latest five entries on home | Hands-on test |
| Page bookmarks | Add, jump to, remove; stored per book in IndexedDB | Hands-on persistence test |
| Dictionary | Starter offline word bank, search and selection lookup | Test lookup flow; full dictionary content is not included |
| Starter encyclopedia | Offline article list and search, save/remove topics, All/Saved filters | Content review and expand article coverage |
| Curiosity | Surprise Me topic card | Review starter topic variety and quality |
| Learning paths | Five authored topic sequences | Test path navigation and expand content |
| Offline resource inventory | Offline Collections screen, built-in/local resource status, ZIM shelf | Test with real imported resources |
| Catalogue search | Search across starter reference entries, local books and available archive metadata | Real content testing |
| Network state | Online/offline indicator | Browser/device verification; indicator is not an offline guarantee |
| Offline readiness | Checks shell cache, PDF.js/worker, JSZip, ZIM engine JS/WASM and local archive presence; explicit Test engine with local archive button verifies cached pair, actual worker/WASM startup and archive article count | Airplane-mode acceptance must verify each actual function |
| Offline ZIM engine startup | Prepare ZIM reader for offline use downloads official OpenZIM libzim v0.95 JS/WASM release bundle, verifies pinned byte size and SHA-256, and caches same-origin assets; worker loader uses local paths | Run setup in browser; use Test engine with local archive to verify downloaded pair loads, worker initializes and archive article count returns; then cold offline test |
| ZIM archive storage | Archive import and OPFS storage; IndexedDB metadata; remove flow | Validate large-file persistence and browser support |
| ZIM search/article reader | Worker adapter, archive article count/search, sanitized article display; worker load/runtime and message-deserialization errors surface to UI; mock-worker protocol smoke test now runs in CI | Real browser/WASM + genuine archive tests still required; mock protocol test does not execute libzim or WORKERFS; verify engine startup, search results and article payloads; upstream API is pre-1.0 and unstable |
| ZIM internal navigation and article media | Relative link resolution, path normalization, fragment scroll, previous-article history; scripts, active attributes and remote resource URLs stripped; archive-local images fetched through libzim and rendered only after image MIME validation | Test paths, redirects, fragments, image loading and representative archive content |
| Offline external resources | Local resource architecture and app shell | Test all selected resources offline; starter datasets are small |

## Knowledge engine

| Decided feature | Built now | Remaining |
|---|---|---|
| Local knowledge graph | Explainable topic links from starter reference data and catalogue metadata | Richer content and relations |
| Ask across local resources | Retrieval-first Question Explorer | Test answer coverage and retrieval quality |
| Show evidence and source | Source passages/excerpts in basic UI | Improve citation/source navigation |
| Avoid unsupported answers | Basic insufficient-evidence fallback | Test edge cases and improve evidence threshold |
| Semantic understanding across books | Not a genuine semantic comprehension engine yet | Future retrieval/model architecture |
| Causality, synthesis, contradiction handling | Not implemented | Future work; cannot be claimed as current capability |
| Local LLM | Not integrated | Benchmark model footprint, latency and quality on target tablet |
| Universal document ingestion/indexing | Existing code path is parked | Resume after Offline Hub acceptance; scanned-PDF OCR and layout-faithful rendering remain out of scope |

## Product decisions outside the current software MVP

| Decided | Built now | Remaining |
|---|---|---|
| Educational tablet under ₹10,000 target | Software prototype only | Hardware shortlist and on-device testing |
| No social media / YouTube in child experience | Not included in current prototype navigation | Device/app restrictions are future work |
| Privacy-first, no child performance scoring | Current flows avoid tests, rankings and performance scores | Full privacy/security review |
| Core learning works without Parent Connect subscription | Product decision | Parent Connect app/subscription not part of this MVP |
| GPS-enabled and non-GPS device variants | Product decision | Hardware and parental-control implementation |

## Acceptance gates before demo-ready

- [ ] Install PWA on a target browser/device over HTTPS or localhost.
- [ ] Launch once online; close and cold-launch in airplane mode.
- [ ] Verify cached app shell opens without network.
- [ ] Verify PDF.js and its worker open a real text PDF offline.
- [ ] Import/reopen a PDF, navigate, zoom, search, resume and bookmark.
- [ ] Verify recent-reading history persists after restart.
- [ ] Prepare ZIM engine while online; verify both engine assets appear in readiness.\n- [ ] Click Test engine with local archive and verify actual WASM startup + article count against a genuine archive.
- [ ] Import a genuine ZIM archive; reopen after browser restart.
- [ ] Disconnect network and cold-open archive; search, render articles and follow internal links.
- [ ] Test redirects, relative links and fragments; record missing image/assets behavior.
- [ ] Test local dictionary, encyclopedia, saved topics, curiosity and learning paths offline.
- [ ] Test storage quota behavior and a large archive on target tablet.
- [ ] Record device/browser, archive/book filenames and sizes, results and bugs in OFFLINE-HUB-ACCEPTANCE-TESTS.md.

## Evidence boundary

Automated GitHub Actions checks validate syntax, module references and selected static/data checks. They do not execute the app in a browser, download/test the ZIM engine bundle, or prove airplane-mode behavior. Do not mark any hands-on gate PASS until someone runs it.
