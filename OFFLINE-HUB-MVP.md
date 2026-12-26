# North Star — Offline Hub MVP build

## What this branch adds
- Home-screen catalogue search field.
- Catalogue search across starter dictionary terms, starter encyclopedia articles, and imported PDF book titles.
- Offline Collections screen showing built-in starter resources and personal PDF library availability.
- Local ZIM archive import and IndexedDB shelf metadata/file persistence.
- Clear status text so imported ZIM files are not falsely presented as readable yet.

## Status indicator
The home header now shows whether the browser currently reports online or offline. This is a network-state indicator, not proof that every feature works offline.

## Current limitation (explicit)
The ZIM file is stored locally, but this branch does **not yet** parse the ZIM archive, search its articles, or render internal article links. That requires integrating a ZIM reader engine (likely Kiwix JS/libzim) into North Star's own reader surface. This is the next engineering task, not a completed acceptance criterion.

## Prototype caveats
- PDF.js is still CDN-loaded in the existing prototype; fully offline PDF rendering requires bundling the library and worker locally.
- Browser IndexedDB is a prototype storage layer and may have quotas/large-file limits.
- No production Android storage, permissions, sandboxing, or content safety is implemented yet.

## Run
Open the GitHub Pages site or run a static server locally. For browser storage behavior and service workers, use localhost/HTTPS rather than opening the file directly.
