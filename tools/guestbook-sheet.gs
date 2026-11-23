// otla pages guestbook + say hello -> google sheet. paste into extensions > apps script of the sheet
// "Otla Pages guestbook notes" (header row: name, note, time, page), then deploy as a web app
// (execute as: me, who has access: anyone). put the /exec url into SHEET_URL in js/guest.js.
// it only appends rows; it never reads the sheet back, so nothing in the sheet is exposed.
//
// audit fixes batch (15 nov 2026). this file is now the source of truth for the live script.
// guards, in order, for both forms:
//   1. payload size: a body over MAX_BODY characters is dropped before anything else
//   2. honeypot: the hidden "website" field is filled only by bots; we pretend it worked and write nothing
//   3. page check: the page must be on the site (onSite_), the same check for both forms
//   4. cloudflare turnstile: the token from the form is checked with cloudflare's siteverify (secret in a script property)
//   5. per-visitor limit (CacheService, rolling hour) plus a higher global safety cap per clock hour (script properties)
//   6. formula guard on every cell
//
// SCRIPT PROPERTIES (project settings > script properties). nothing secret lives in this file.
//   TURNSTILE_SECRET   the turnstile secret key from the cloudflare dashboard (never commit it)
//   REQUIRE_TURNSTILE  'true' = every post needs a token that passes siteverify. anything else (or unset) = transition mode:
//                      posts without a token are accepted, and a token that fails siteverify is logged (executions log)
//                      and the post is still accepted as unverified (so previews on the test key, and any rollout gap,
//                      cause no outage). only a passing token counts as verified.
// safe order: 1) set TURNSTILE_SECRET, REQUIRE_TURNSTILE 'false', and redeploy this script (new version of the same deployment)
//             2) ship the site (the real site key is already in js/guest.js as TURNSTILE_SITEKEY)
//             3) once the executions log shows no 'turnstile ... failed' lines for live posts, set REQUIRE_TURNSTILE to 'true'
//                (no redeploy needed). from then on preview sites (test key) can no longer post, which is intended.
//
// note: apps script never sees the visitor's ip, and siteverify does not return one. the per-visitor key is the
// visitor id the site binds into the turnstile token as cdata (cloudflare signs it), or, without a token, the posted id.

// the live address moved to otlapages.com on cloudflare (23 nov 2026). the vercel addresses stay accepted while they still
// serve (otlapages.vercel.app, and the old lofi address that 308s there), and the workers.dev address is the cloudflare fallback
var SITES = ['https://otlapages.com', 'https://otla-pages.shreerajnarwade301.workers.dev', 'https://otlapages.vercel.app', 'https://otla-pages-lofi.vercel.app'];
var HOSTS = ['otlapages.com', 'otla-pages.shreerajnarwade301.workers.dev', 'otlapages.vercel.app', 'otla-pages-lofi.vercel.app'];
var MAX_BODY = 50000;               // characters in the whole url-encoded body (a 4000 character message in hindi script encodes to about 36000)
var PER_VISITOR_PER_HOUR = 6;       // per form, per visitor
var MAX_PER_HOUR = 120;             // guestbook, everyone together (safety cap)
var HELLO_TAB = 'say hello';
var HELLO_MAX_PER_HOUR = 120;       // say hello, everyone together (safety cap)
var VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
// audit fixes (16 nov 2026): cheap guards in front of siteverify, so junk posts cannot spend the daily UrlFetch quota
var TOKEN_RE = /^[A-Za-z0-9._\-+\/=:]{20,2048}$/;   // a turnstile token is at most 2048 characters of url-safe text
var FAILS_PER_VISITOR_PER_HOUR = 5;  // failed checks (malformed or refused by cloudflare) before we stop asking cloudflare for this visitor
var FAILS_PER_HOUR = 300;            // failed checks from everyone together before we stop asking cloudflare for the rest of the window

function doPost(e) {
  var p = (e && e.parameter) || {};
  var size = (e && e.postData && e.postData.contents) ? e.postData.contents.length : 0;
  if (p.action === 'hello') return sayHello_(p, size);
  var out = function (s) { return ContentService.createTextOutput(s); };
  try {
    if (size > MAX_BODY) return out('too long');
    // honeypot: the "website" field is hidden from people; anything in it means a bot. pretend it worked.
    if (String(p.website || '').trim()) return out('ok');
    var note = clean_(p.note, 280);
    if (!note.trim()) return out('empty');
    var page = clean_(p.page, 200);
    if (!onSite_(page)) return out('bad page');
    var gate = gate_(p, 'guestbook');
    if (!gate.ok) return out('captcha ' + gate.reason);
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      if (!underCaps_('hour', 'count', MAX_PER_HOUR, 'gb', gate.who)) return out('busy');
      SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow([
        safe_(clean_(p.name, 40)), safe_(note), safe_(clean_(p.time, 40) || new Date().toISOString()), safe_(page)
      ]);
    } finally { lock.releaseLock(); }
    return out('ok');
  } catch (err) { return out('server'); }
}

// say hello: appends timestamp, name, email, topic, message to the 'say hello' tab (made with headers if missing).
// answers json the site reads: {"ok":true} or {"ok":false,"error":"..."}. nothing is required.
function sayHello_(p, size) {
  var json = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };
  try {
    if (size > MAX_BODY) return json({ ok: false, error: 'too long' });
    if (String(p.website || '').trim()) return json({ ok: true });
    var page = clean_(p.page, 200);
    // the same check as the guestbook: the live site (old lofi address still accepted, harmless)
    if (!onSite_(page)) return json({ ok: false, error: 'bad page' });
    var name = clean_(p.name, 120), email = clean_(p.email, 200).trim(), topic = clean_(p.topic, 80), msg = clean_(p.message, 4000, true);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ ok: false, error: 'bad email' });
    if (!(name.trim() || email || topic.trim() || msg.trim())) return json({ ok: false, error: 'empty' });
    var gate = gate_(p, 'hello');
    if (!gate.ok) return json({ ok: false, error: 'captcha', reason: gate.reason });
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      if (!underCaps_('hello_hour', 'hello_count', HELLO_MAX_PER_HOUR, 'hi', gate.who)) return json({ ok: false, error: 'busy' });
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var sh = ss.getSheetByName(HELLO_TAB);
      if (!sh) { sh = ss.insertSheet(HELLO_TAB); sh.appendRow(['timestamp', 'name', 'email', 'topic', 'message']); sh.setFrozenRows(1); }
      sh.appendRow([new Date().toISOString(), safe_(name), safe_(email), safe_(topic), safe_(msg)]);
    } finally { lock.releaseLock(); }
    return json({ ok: true, check: gate.reason });
  } catch (err) { return json({ ok: false, error: 'server' }); }
}

// control characters become spaces (a message may keep its line breaks), then the value is cut to max
function clean_(v, max, keepLines) {
  var re = keepLines ? /[\u0000-\u0008\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g;
  return String(v || '').replace(re, ' ').slice(0, max);
}
// a leading = + - @ (or tab/cr) would be read as a formula; keep it as plain text
function safe_(v) { return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }

// true when the page url is one of the site addresses (exact, or followed by / ? #)
function onSite_(page) {
  return SITES.some(function (site) {
    return page.indexOf(site) === 0 && (page.length === site.length || /^[\/?#]/.test(page.charAt(site.length)));
  });
}

// turnstile gate. returns {ok, who}: who is the per-visitor key for the rate limit.
// the turnstile gate. returns { ok, who, verified, reason }. reason is short and never secret, and is sent back to the browser
// (guestbook: 'captcha <reason>', say hello: { error: 'captcha', reason }) so a failing check can be read in the network panel:
//   no-secret                      TURNSTILE_SECRET is not set (or blank)
//   no-token(<client note>)        the browser sent no token; the note says why (timeout, error:<code>, no-api, interactive-timeout, ...)
//   verify-failed:<error-codes>    cloudflare said no (invalid-input-response, timeout-or-duplicate, invalid-input-secret, ...)
//   siteverify-http:<status>       could not reach cloudflare
//   hostname:<host>  action:<name> the token was made for another site or another form
//   malformed-token                the token is not shaped like a turnstile token; cloudflare is not asked
//   too-many-fails                 this visitor already failed FAILS_PER_VISITOR_PER_HOUR checks this hour; cloudflare is not asked
//   too-many-fails:all             everyone together failed FAILS_PER_HOUR checks this hour; cloudflare is not asked
function gate_(p, action) {
  var props = PropertiesService.getScriptProperties();
  var secret = String(props.getProperty('TURNSTILE_SECRET') || '').trim();
  var required = String(props.getProperty('REQUIRE_TURNSTILE') || '').trim().toLowerCase() === 'true';
  var token = String(p.ts || '').trim();
  var client = String(p.tsr || '').replace(/[^A-Za-z0-9:_-]/g, '').slice(0, 40);
  var posted = String(p.vid || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
  var unverified = function (reason) {
    // transition mode (REQUIRE_TURNSTILE not 'true'): accepted, but not counted as verified. logged either way.
    console.warn('turnstile ' + action + ' ' + reason + (required ? ' (rejected)' : ' (accepted unverified)'));
    return { ok: !required, who: posted || 'anon', verified: false, reason: reason };
  };
  if (!secret) return unverified('no-secret');
  if (!token) return unverified('no-token(' + (client || 'none') + ')');
  // checks that refuse without calling cloudflare: too many recent fails, or a token that cannot be real
  var tooMany = failsOver_(posted);
  if (tooMany) return unverified(tooMany);
  if (!TOKEN_RE.test(token)) { noteFail_(posted); return unverified('malformed-token'); }
  var v = verify_(secret, token);
  if (!v || v.http) return unverified('siteverify-http:' + (v ? v.http : 'error'));
  if (v.success !== true) { noteFail_(posted); return unverified('verify-failed:' + ((v['error-codes'] || []).join(',') || 'unknown')); }
  if (v.hostname && HOSTS.indexOf(String(v.hostname).toLowerCase()) < 0) { noteFail_(posted); return unverified('hostname:' + String(v.hostname).slice(0, 60)); }
  if (v.action && v.action !== action) { noteFail_(posted); return unverified('action:' + String(v.action).slice(0, 32)); }
  var cd = String(v.cdata || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
  return { ok: true, who: cd || posted || 'anon', verified: true, reason: 'ok' };
}

function verify_(secret, token) {
  try {
    // form-encoded post (an object payload is sent as application/x-www-form-urlencoded)
    var r = UrlFetchApp.fetch(VERIFY_URL, {
      method: 'post', payload: { secret: secret, response: token }, muteHttpExceptions: true, followRedirects: true
    });
    var code = r.getResponseCode();
    if (code !== 200) return { http: code };
    return JSON.parse(r.getContentText());
  } catch (err) { return { http: 'fetch' }; }
}

// failed-check counters (CacheService; each count lasts an hour after the latest fail). keyed by the posted visitor id, since a failed
// token carries no signed cdata; a network problem reaching cloudflare (siteverify-http) is never counted against anyone.
function failKey_(who) { return 'tf_' + hash_(who || 'anon'); }
function failsOver_(who) {
  var cache = CacheService.getScriptCache();
  if (Number(cache.get('tf_all') || 0) >= FAILS_PER_HOUR) return 'too-many-fails:all';
  if (Number(cache.get(failKey_(who)) || 0) >= FAILS_PER_VISITOR_PER_HOUR) return 'too-many-fails';
  return '';
}
function noteFail_(who) {
  try {
    var cache = CacheService.getScriptCache(), k = failKey_(who);
    cache.put(k, String(Number(cache.get(k) || 0) + 1), 3600);
    cache.put('tf_all', String(Number(cache.get('tf_all') || 0) + 1), 3600);
  } catch (err) {}
}

// call inside the script lock. true when this visitor and everyone together are both under their caps (and counts them).
function underCaps_(hourKey, countKey, globalMax, form, who) {
  var cache = CacheService.getScriptCache();
  var vkey = form + '_' + hash_(who);
  var mine = Number(cache.get(vkey) || 0);
  if (mine >= PER_VISITOR_PER_HOUR) return false;
  var props = PropertiesService.getScriptProperties();
  var hour = Utilities.formatDate(new Date(), 'Etc/UTC', 'yyyyMMddHH');
  var count = props.getProperty(hourKey) === hour ? Number(props.getProperty(countKey) || 0) : 0;
  if (count >= globalMax) return false;
  var set = {}; set[hourKey] = hour; set[countKey] = String(count + 1);
  props.setProperties(set);
  cache.put(vkey, String(mine + 1), 3600);   // the visitor's window restarts with each accepted post
  return true;
}

function hash_(s) {
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8);
  return Utilities.base64EncodeWebSafe(b).slice(0, 22);
}
