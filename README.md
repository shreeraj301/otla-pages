# otla pages (lo-fi)

live site: [https://otlapages.com](https://otlapages.com)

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
- `wrangler.jsonc`, `worker/index.js`, `_headers`, `.assetsignore`: cloudflare hosting config (routes, redirects, headers)
- `vercel.json`, `robots.txt`: old vercel hosting config: its first redirects send the old vercel.app addresses to https://otlapages.com with a 301, crawler rules

## run locally

plain static site, no build step. from this folder:

    python3 -m http.server 8000

then open http://localhost:8000.

after changing the data or copy, rebuild the route pages and their plain text copies (the words of each view in the static html, for readers and crawlers without javascript, plus llms.txt):

    node tools/build-routes.js && node tools/build-text.js && node tools/build-sitemap.js

`build-sitemap.js` sets each sitemap url's lastmod from the last git commit of the file behind it, so commit your changes first and run it again before pushing.

after a merge to main has deployed, tell indexnow the urls changed (the key is the public `<key>.txt` at the root; without `--send` it is a dry run):

    node tools/indexnow.js --send

## deploy

deploys on cloudflare workers (worker otla-pages, https://otlapages.com): every push to main builds and runs `npx wrangler deploy` (workers builds). the old vercel project (otla-pages-lofi) still builds from main, but only to send its vercel.app addresses to https://otlapages.com. pages are indexable; robots.txt points to sitemap.xml. unknown paths get 404.html.

## checks

github actions (`.github/workflows/ci.yml`) runs on pull requests and on every push. it checks that local files linked from the html, css and site js are in the repo, that each sitemap url maps to a page, that each html page has a doctype, a title and a utf-8 charset, and that no `.env` file, private key or similar secret is in git history. gitleaks scans that same history.

## licence

all writing, artwork, music and design here are by shreeraj narwade. all rights reserved. this is not an open licence: please do not copy, reuse or redistribute any of it without permission.
