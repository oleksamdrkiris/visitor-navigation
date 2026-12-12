# Siechnice · Guest directions

A company welcome page for visitors. It contains the official Siechnice logo, five language choices, four main destinations and a native expandable "Find a greenhouse" button containing entrances 1–6. Each destination is a native link directly to Google Maps directions, present in the initial HTML response and usable even before JavaScript loads or when JavaScript is unavailable. No editor, account, tabs, text search, intermediate destination screen, QR generator or local location drafts are part of the guest experience.

Public entry: https://oleksamdrkiris.github.io/visitor-navigation/visit.html

The single printed QR continues to use the permanent root address: https://oleksamdrkiris.github.io/visitor-navigation/

## Content

Four destination pins were provided by the owner: office/secretariat, human resources, logistics/sorting and plant protection. Six greenhouse entrance mappings were copied from Hydra's Siechnice module; source links and verified blob SHA are recorded in docs/greenhouse-entrances.md. Entrances 1/2 share one mapped point, as do entrances 3/4. The greenhouse section stays closed until selected, and works without JavaScript. Change published coordinates and names in `locations.json` through GitHub. All guests receive the published file; the app never reads former local editor drafts. All ten destination names and interface copy are translated into Polish, Ukrainian, English, German and Spanish. Names of newly added destinations need corresponding entries in `i18n.mjs`.

## Local preview and checks

`node render-page.mjs index.html` refreshes the local static links after editing destinations.

`node server.mjs` → http://localhost:4173/visit.html

`node --test tests/*.test.mjs`

GitHub Actions runs checks before publishing static files. It renders all three HTML entry points from the same template and validated locations. The static native links, embedded initial data and background refresh therefore use one source of truth. Empty or malformed destination publications fail the build instead of replacing the working site.

## One QR

The only QR is `qr/app.svg`, with the same code also supplied as `qr/app.png`. A branded multilingual printable sheet is `qr/print.html`. `node generate-qr.mjs` regenerates the SVG and printable HTML. The QR does not change when destinations change. QR generation tools are not shipped in the visitor interface.

## Offline behaviour

After the first successful online visit, the service worker saves the guest page, published destinations, company logo, font and print sheet. A malformed location update cannot overwrite the last working copy. A stalled location request falls back to the saved file after 3.5 seconds. The app preserves only the language preference in local storage; it does not store the visitor's location.

The first visit requires connectivity. Google Maps offline driving separately requires a downloaded area covering the route. Google walking directions do not work offline. Internal roads, vehicle access and the exact approach to entrances require an on-site check. This page opens Google Maps and does not provide its own map or turn-by-turn navigation.

Brand SVGs and the Noto Sans font are in `assets`; the font license is `assets/OFL.txt`. The guest page and print sheet use NotoSans-Guest.woff2 (277,832 bytes), preserving variable weights and Latin/Cyrillic characters for the five interface languages; the original TTF remains as a source asset. Installation icons use the original company mark. When releasing code changes, update the service worker cache version and URLs of modified resources.

The visitor layout uses large, full-width direct route links and readable type. No 3D scene, animation or rendering engine is loaded or published.
