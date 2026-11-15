// otla pages guestbook -> google sheet. paste into extensions > apps script of the sheet
// "Otla Pages guestbook notes" (header row: name, note, time, page), then deploy as a web app
// (execute as: me, who has access: anyone). put the /exec url into SHEET_URL in js/guest.js.
// it only appends rows; it never reads the sheet back, so nothing in the sheet is exposed.
// guards: formula guard on every cell, page must be on the site, a hidden honeypot field (bots fill it),
// and a server-side cap of MAX_PER_HOUR rows per clock hour (script properties counter).
// the live address moved to otlapages.vercel.app (15 nov 2026); the old lofi address still 307s there, so both are accepted
var SITES = ['https://otlapages.vercel.app', 'https://otla-pages-lofi.vercel.app'];
var MAX_PER_HOUR = 30;
// say hello (2 nov 2026): posts with action=hello go to the 'say hello' tab instead; the guestbook path below is unchanged.
var HELLO_TAB = 'say hello';
var HELLO_MAX_PER_HOUR = 30;
function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.action === 'hello') return sayHello_(p);
  var out = function (s) { return ContentService.createTextOutput(s); };
  var clean = function (v, max) { return String(v || '').replace(/[\u0000-\u001f]/g, ' ').slice(0, max); };
  // a leading = + - @ (or tab/cr) would be read as a formula; keep it as plain text
  var safe = function (v) { return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; };
  // honeypot: the "website" field is hidden from people; anything in it means a bot. pretend it worked.
  if (String(p.website || '').trim()) return out('ok');
  var note = clean(p.note, 280);
  if (!note.trim()) return out('empty');
  var page = clean(p.page, 200);
  if (!onSite_(page)) return out('bad page');
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var props = PropertiesService.getScriptProperties();
    var hour = Utilities.formatDate(new Date(), 'Etc/UTC', 'yyyyMMddHH');
    var count = props.getProperty('hour') === hour ? Number(props.getProperty('count') || 0) : 0;
    if (count >= MAX_PER_HOUR) return out('busy');
    props.setProperties({ hour: hour, count: String(count + 1) });
    SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow([
      safe(clean(p.name, 40)), safe(note), safe(clean(p.time, 40) || new Date().toISOString()), safe(page)
    ]);
  } finally { lock.releaseLock(); }
  return out('ok');
}

// say hello: appends timestamp, name, email, topic, message to the 'say hello' tab (made with headers if missing).
// answers json the site reads: {"ok":true} or {"ok":false,"error":"..."}. nothing is required.
function sayHello_(p) {
  var json = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };
  var clean = function (v, max) { return String(v || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').slice(0, max); };
  var safe = function (v) { return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; };
  try {
    if (String(p.website || '').trim()) return json({ ok: true });
    var page = clean(p.page, 200);
    // the live site or one of its vercel previews
    if (!/^https:\/\/otla-pages[a-z0-9-]*\.vercel\.app([\/?#]|$)/.test(page)) return json({ ok: false, error: 'bad page' });
    var name = clean(p.name, 120), email = clean(p.email, 200).trim(), topic = clean(p.topic, 80), msg = clean(p.message, 4000);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ ok: false, error: 'bad email' });
    if (!(name.trim() || email || topic.trim() || msg.trim())) return json({ ok: false, error: 'empty' });
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var props = PropertiesService.getScriptProperties();
      var hour = Utilities.formatDate(new Date(), 'Etc/UTC', 'yyyyMMddHH');
      var count = props.getProperty('hello_hour') === hour ? Number(props.getProperty('hello_count') || 0) : 0;
      if (count >= HELLO_MAX_PER_HOUR) return json({ ok: false, error: 'busy' });
      props.setProperties({ hello_hour: hour, hello_count: String(count + 1) });
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var sh = ss.getSheetByName(HELLO_TAB);
      if (!sh) { sh = ss.insertSheet(HELLO_TAB); sh.appendRow(['timestamp', 'name', 'email', 'topic', 'message']); sh.setFrozenRows(1); }
      sh.appendRow([new Date().toISOString(), safe(name), safe(email), safe(topic), safe(msg)]);
    } finally { lock.releaseLock(); }
    return json({ ok: true });
  } catch (err) { return json({ ok: false, error: 'server' }); }
}

// true when the page url is one of the site addresses (exact, or followed by / ? #)
function onSite_(page) {
  return SITES.some(function (site) {
    return page.indexOf(site) === 0 && (page.length === site.length || /^[\/?#]/.test(page.charAt(site.length)));
  });
}
