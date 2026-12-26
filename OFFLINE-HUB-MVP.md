# North Star — Offline Hub MVP build

## What this branch adds
- Home-screen catalogue search field.
- Catalogue search across starter dictionary terms, starter encyclopedia articles, and imported local book/document titles.
- Offline Collections screen showing built-in starter resources and personal local document library availability.
- Local ZIM archive import and IndexedDB shelf metadata/file persistence.
- Clear status text so imported ZIM files are not falsely presented as readable yet.

## Status indicator
The home header now shows whether the browser currently reports online or offline. This is a network-state indicator, not proof that every feature works offline.

## Current limitation (explicit)
Supported local document ingestion now includes selectable-text PDF, EPUB, DOCX, ODT, FB2, HTML/XHTML, TXT, Markdown, CSV, and basic RTF. The local text index can extract and search these documents. Scanned PDF OCR, layout-faithful EPUB/DOCX rendering, local semantic embeddings, and generated answers remain future work. ZIM integration is still experimental and needs real archive/browser validation.

## Prototype caveats
- PDF.js and JSZip are CDN-loaded and opportunistically cached on online service-worker installation; fully cold offline installation still requires local engine bundles.
- Browser IndexedDB is a prototype storage layer and may have quotas/large-file limits.
- No production Android storage, permissions, sandboxing, or content safety is implemented yet.

## Run
Open the GitHub Pages site or run a static server locally. For browser storage behavior and service workers, use localhost/HTTPS rather than opening the file directly.
