# otla pages (lo-fi)

a quiet, hand-drawn online library of shreeraj narwade's poetry and stories. you walk in, light the lamp, pick a book off the shelf and read.

## features

- rough ink shelves for poems and stories, drawn in a wobbly hand-inked style
- real books with spines and covers, opening into pdf spreads rendered from the final books
- a diya that works as the sound toggle
- a cassette player with two tracks (the night yard, the overnight flight), with smooth crossfades
- a writing room and a guestbook wall

## file structure

- `index.html`, `site.css`: entry page and styles
- `js/`: stage, rooms, book, reader, music player, guestbook and states
- `js/realbook.js`: the four real poetry books (covers, spines, page sheets)
- `vendor/`: shared drawing helpers and the hardbound book
- `books/`: book pages rendered from the pdfs, 8 pages per webp sheet
- `music/`, `sound/`, `fonts/`: media
- `tools/`: local helper scripts for recording and qa (not deployed)
- `vercel.json`, `robots.txt`: hosting config

## run locally

plain static site, no build step. from this folder:

    python3 -m http.server 8000

then open http://localhost:8000.

## deploy

deploys on vercel as a static site (project otla-pages-lofi). pages are indexable; robots.txt points to sitemap.xml. unknown paths get 404.html.

## licence

all writing, artwork, music and design here are by shreeraj narwade. all rights reserved. this is not an open licence: please do not copy, reuse or redistribute any of it without permission.
