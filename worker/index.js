// otla pages on cloudflare workers: the vercel.json routes, redirects and headers, for the paths that reach this worker.
// books, js, css, fonts, img, og, sound, vendor, site.css and favicon.svg skip the worker and come straight from the
// static assets, with their headers from _headers (keep the two in step). music comes through here for byte ranges,
// which cloudflare's static assets do not serve on their own (the player needs them to seek).

const CSP = "default-src 'self'; script-src 'self' https://va.vercel-scripts.com https://challenges.cloudflare.com; frame-src 'self' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' blob: data:; connect-src 'self' https://script.google.com https://script.googleusercontent.com https://va.vercel-scripts.com; form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'";
const SECURITY = {
  'Content-Security-Policy': CSP,
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
};
const WEEK = 'public, max-age=604800, stale-while-revalidate=86400';
const BOOKS = 'the-universe-between-us|window-seat-facing-backward|learning-you-by-heart|two-time-zones-from-home';
const WRITING = 'people-who-remember-me|three-days|becoming-strangers|does-love-live-here|allow-me-this-much|three-feet-away|no-bad-blood|laapata|khabar-banke-milo|almost-her|unlovable|not-violently|six-days-later|six-feet-under|khayali-roop|where-i-stayed|tanha-fasana|same-air|between-the-seconds|she-was-enough|when-the-night-holds-you|i-saw-dreams|unbound|a-love-returned|a-quiet-offering|rest-your-bones|straight-for-the-floor|someones-priority|good-man|yellow-hearts|tumhari-kami|the-psychology-of-my-gut-feeling|what-being-understood-actually-feels-like|the-gut-feeling-part-two|craft-is-what-you-delete';

const REDIRECTS = [
  [/^\/index\.html$/, () => '/'],
  [/^\/about\.html$/, () => '/about'],
  [/^\/resume\.html$/, () => '/resume'],
  [/^\/pages\/(poetry|writing)\/([^/]+)\.html$/, (m) => `/${m[1]}/${m[2]}`],
  [/^\/pages\/say-hello\.html$/, () => '/say-hello'],
  [/^\/pages\/(stories|writing|guestbook|privacy)\.html$/, (m) => `/${m[1]}`],
];

const REWRITES = [
  [/^\/about$/, () => '/about.html'],
  [/^\/resume$/, () => '/resume.html'],
  [/^\/say-hello$/, () => '/pages/say-hello.html'],
  [/^\/poetry$/, () => '/index.html'],
  [/^\/(stories|writing|guestbook|privacy)$/, (m) => `/pages/${m[1]}.html`],
  [new RegExp(`^/poetry/(${BOOKS})(?:/\\d{1,3})?$`), (m) => `/pages/poetry/${m[1]}.html`],
  [new RegExp(`^/writing/(${WRITING})$`), (m) => `/pages/writing/${m[1]}.html`],
];

function find(list, path) {
  for (const [re, to] of list) {
    const m = path.match(re);
    if (m) return to(m);
  }
  return null;
}

function cacheFor(path) {
  if (path.startsWith('/music/')) return WEEK;
  if (path === '/shreeraj-narwade-resume.pdf') return 'public, max-age=3600, stale-while-revalidate=86400';
  return 'public, max-age=0, must-revalidate';
}

function finish(res, path) {
  const out = new Response(res.body, res);
  for (const [k, val] of Object.entries(SECURITY)) out.headers.set(k, val);
  out.headers.set('Cache-Control', cacheFor(path));
  if (path.endsWith('.opus')) out.headers.set('Content-Type', 'audio/ogg');
  if (path === '/shreeraj-narwade-resume.pdf') out.headers.set('Content-Type', 'application/pdf');
  if (path === '/llms.txt') out.headers.set('Content-Type', 'text/plain; charset=utf-8');
  return out;
}

// one byte range per request (what audio elements ask for); anything else gets the whole file.
// the assets binding sends no content-length, so a ranged request reads the file (a few mb) and cuts the bytes out.
async function ranged(request, res, path) {
  const range = request.headers.get('Range');
  const m = range ? /^bytes=(\d*)-(\d*)$/.exec(range.trim()) : null;
  const ifRange = request.headers.get('If-Range');
  const whole = () => { const out = finish(res, path); out.headers.set('Accept-Ranges', 'bytes'); return out; };
  if (!m || (m[1] === '' && m[2] === '') || res.status !== 200 || request.method !== 'GET') return whole();
  if (ifRange && ifRange !== res.headers.get('ETag')) return whole();
  const buf = await res.arrayBuffer();
  const size = buf.byteLength;
  let start, end;
  if (m[1] === '') { start = Math.max(0, size - Number(m[2])); end = size - 1; }
  else { start = Number(m[1]); end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1); }
  if (!size || start >= size || start > end) {
    const bad = finish(new Response(null, { status: 416 }), path);
    bad.headers.set('Content-Range', `bytes */${size}`);
    return bad;
  }
  const part = finish(new Response(new Uint8Array(buf, start, end - start + 1), { status: 206, headers: res.headers }), path);
  part.headers.set('Accept-Ranges', 'bytes');
  part.headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  return part;
}

async function notFound(env, url) {
  const res = await env.ASSETS.fetch(new Request(new URL('/404.html', url)));
  return finish(new Response(res.body, { status: 404, headers: res.headers }), '/404.html');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    let path = url.pathname;
    // vercel's "trailingSlash": false
    if (path.length > 1 && path.endsWith('/')) {
      url.pathname = path.replace(/\/+$/, '') || '/';
      return Response.redirect(url.toString(), 308);
    }
    const to = find(REDIRECTS, path);
    if (to) {
      url.pathname = to;
      return Response.redirect(url.toString(), 301);
    }
    // the vercel analytics scripts the pages still name: nothing to load off vercel, so an empty script instead of a 404
    if (path.startsWith('/_vercel/')) {
      return finish(new Response('', { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } }), path);
    }
    const asset = find(REWRITES, path) || (path === '/' ? '/index.html' : path);
    const res = await env.ASSETS.fetch(new Request(new URL(asset, url), request));
    if (res.status === 404) return notFound(env, url);
    if (path.startsWith('/music/')) return ranged(request, res, path);
    return finish(res, path);
  },
};
