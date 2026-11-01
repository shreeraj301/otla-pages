// otla pages guestbook -> google sheet. paste into extensions > apps script of the sheet
// "Otla Pages guestbook notes" (header row: name, note, time, page), then deploy as a web app
// (execute as: me, who has access: anyone). put the /exec url into SHEET_URL in js/guest.js.
// it only appends rows; it never reads the sheet back, so nothing in the sheet is exposed.
// guards: formula guard on every cell, page must be on the site, a hidden honeypot field (bots fill it),
// and a server-side cap of MAX_PER_HOUR rows per clock hour (script properties counter).
var SITE = 'https://otla-pages-lofi.vercel.app';
var MAX_PER_HOUR = 30;
function doPost(e) {
  var p = (e && e.parameter) || {};
  var out = function (s) { return ContentService.createTextOutput(s); };
  var clean = function (v, max) { return String(v || '').replace(/[\u0000-\u001f]/g, ' ').slice(0, max); };
  // a leading = + - @ (or tab/cr) would be read as a formula; keep it as plain text
  var safe = function (v) { return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; };
  // honeypot: the "website" field is hidden from people; anything in it means a bot. pretend it worked.
  if (String(p.website || '').trim()) return out('ok');
  var note = clean(p.note, 280);
  if (!note.trim()) return out('empty');
  var page = clean(p.page, 200);
  if (page.indexOf(SITE) !== 0 || (page.length > SITE.length && !/^[\/?#]/.test(page.charAt(SITE.length)))) return out('bad page');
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
