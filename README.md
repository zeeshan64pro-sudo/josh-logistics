# Josh Logistics — 3PL Fulfilment Website

Static 4-page site: `index.html` (Home), `services.html`, `pricing.html`, `contact.html`.
Shared header/footer, design system in `assets/css/main.css`, interactions in
`assets/js/main.js` + `assets/js/globe.js` (+ `globe-data.js` land dots, `legal.js`).

## Run
Any static server, e.g. `python3 -m http.server` in this folder, then open `index.html`.

## Edit points (single source of truth)
- Brand / phone / email / address: footer of every page + `contact.html` contact card.
- Prices: `pricing.html` plans + hero rate chip (sample-labelled). Same $4.10 / $3.45 set everywhere.
- Stats: `.stat` blocks in `index.html#stats` (final values are in the HTML; JS only animates).
- Testimonials: `TESTIMONIALS` array in `assets/js/main.js` (5 samples, labelled).
- FAQs: `.faq-item` markup in `index.html` (preview) and `contact.html#faq` (full) + JSON-LD blocks.
- Globe cities/routes: `SRCS` / `DSTS` / `HUB` in `assets/js/globe.js`.
- Chat answers: `botReply()` in `assets/js/main.js`.

## Note on motion media
No stock-video service was reachable from the build sandbox, so per the brief's fallback
clause all "video" is code-generated cinematic motion: 3-shot Ken Burns crossfade hero,
CSS-driven card motion, and a canvas/WebGL-style animated night-earth globe. Swap any
`assets/img/*.jpg` (or add real `<video>` elements) when real footage is available.
