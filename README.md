# otla pages (lo-fi)

The hand-drawn reading room for the writing of Shreeraj Narwade: a poetry shelf, a story shelf, a writing room and a guestbook wall.

Plain static site, no build step. Open `index.html` through any static server, for example:

    python3 -m http.server 8000

## layout

- `index.html`, `site.css`: entry and styles
- `js/`: stage, rooms, book, reader, music player, states
- `js/realbook.js`: the four real poetry books (covers, spines, page sheets)
- `vendor/`: shared drawing helpers and the hardbound book
- `books/`: pages rendered from the final PDFs, 8 pages per WebP sheet
- `music/`, `sound/`, `fonts/`: media
- `tools/`: local helper scripts (not deployed)

Deployed on Vercel (otla-pages-lofi). Production pages carry a noindex robots tag.
