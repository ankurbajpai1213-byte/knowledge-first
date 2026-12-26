# North Star — full offline dictionary and encyclopedia

## Status

The current prototype includes a small authored starter dictionary and encyclopedia. It can import ZIM archives into OPFS and has an experimental OpenZIM libzim WebAssembly reader. Dictionary and encyclopedia lookup views now also query imported ZIM archives, so real reference datasets can be searched from those screens rather than only from the archive shelf.

This is not yet a complete preloaded reference library: the large data archives are not shipped in the Git repository, the browser engine must be prepared, and archive-based lookup needs real-device testing.

## Content sources

### Encyclopedia

Use the official Kiwix/OpenZIM English Wikipedia ZIM catalogue:
- Browse/download: https://library.kiwix.org/
- Archive directory: https://download.kiwix.org/zim/wikipedia/
- Kiwix JS PWA reader/features: https://pwa.kiwix.org/
- Reader source: https://github.com/kiwix/kiwix-js-pwa

Choose archive variant according to storage:
- **mini**: article introductions and infoboxes; compact, but not full article coverage.
- **nopic**: full articles without images; the recommended initial broad-coverage option.
- **maxi**: full article text and images; much larger.
Always check the current catalogue's exact size and archive date before downloading; archive sizes and release dates change.

### Dictionary

Use English Wiktionary ZIM from the Kiwix library/catalogue:
- Browse: https://library.kiwix.org/
- Archive directory: https://download.kiwix.org/zim/other/wiktionary/
- Wiktionary offline software references: https://en.wiktionary.org/wiki/Wiktionary:Wiktionary-supported_software

Wiktionary includes definitions and additional lexical information, but is not a professionally edited learner's dictionary. Later, North Star can add a separate child-friendly learner dictionary dataset if its licence and redistribution terms permit it. Avoid scraping or bundling proprietary dictionary content without permission.

## Prototype workflow

1. Prepare the pinned libzim reader engine online from **Offline Collections → Prepare ZIM reader for offline use**.
2. Download an English Wikipedia ZIM and an English Wiktionary ZIM from the official Kiwix library/catalogue.
3. Import each archive into North Star's Offline Collections. Archive bytes are written to OPFS; only metadata is stored in IndexedDB.
4. Open the archive from the collection shelf to test article access and search.
5. Enter a word or topic in the Dictionary or Encyclopedia view. The view queries both North Star starter content/local book index and installed archives.
6. Repeat after closing the app and disconnecting the device from the internet.

## Storage and hardware

Wikipedia archive sizes vary by release and variant. The official Kiwix catalogue describes mini as introductions/infoboxes, nopic as full articles without images, and maxi as full content. Check the live catalogue rather than hard-coding a stale size into the product.

For an affordable tablet, make archive choice an explicit parent/device setup decision:
- Compact starter: selected topical archives or Wikipedia mini.
- Broad text coverage: English Wikipedia nopic plus Wiktionary.
- Image-rich reference: maxi only on devices with sufficient storage.

North Star should not silently download multi-gigabyte datasets or imply that a full encyclopedia is preinstalled when it is not.

## Current engineering limitations

- The ZIM engine is experimental; browser acceptance testing with real archives is pending.
- Search is archive-level ZIM search, not an AI-generated answer engine.
- Imported archive content must be rendered safely; keep scripts/external navigation restricted by default.
- GPL-family Kiwix/libzim code has redistribution and source-notice obligations. Review licences and include required notices before shipping a commercial device.
- Offline cold-launch testing, archive open/search/link navigation, storage pressure, and Android packaging are still required.

## Acceptance criteria

- [ ] Import a genuine Wikipedia ZIM and Wiktionary ZIM.
- [ ] Search archive titles and full-text where archive/index/browser support it.
- [ ] Open an article from dictionary/encyclopedia results and follow internal links.
- [ ] Archive remains available after app restart.
- [ ] Reader engine and app shell start without network after initial preparation.
- [ ] Verify all lookup and article navigation in airplane mode.
- [ ] Confirm storage estimate, archive integrity, and graceful quota failure.
- [ ] Audit licence notices and sandbox behavior before distribution.
