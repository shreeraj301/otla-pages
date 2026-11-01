// otla pages guestbook -> google sheet. paste into extensions > apps script of the sheet
// "Otla Pages guestbook notes" (header row: name, note, time, page), then deploy as a web app
// (execute as: me, who has access: anyone). put the /exec url into SHEET_URL in js/guest.js.
// it only appends rows; it never reads the sheet back, so nothing in the sheet is exposed.
function doPost(e) {
  var p = (e && e.parameter) || {};
  var clean = function (v, max) { return String(v || '').replace(/[\u0000-\u001f]/g, ' ').slice(0, max); };
  var note = clean(p.note, 280);
  if (!note.trim()) return ContentService.createTextOutput('empty');
  // a leading = + - @ would be read as a formula; keep it as plain text
  var safe = function (v) { return /^[=+\-@]/.test(v) ? "'" + v : v; };
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow([
      safe(clean(p.name, 40)), safe(note), clean(p.time, 40) || new Date().toISOString(), clean(p.page, 200)
    ]);
  } finally { lock.releaseLock(); }
  return ContentService.createTextOutput('ok');
}
