/** @OnlyCurrentDoc */
// Open Republic website submissions (Google Sheet in tochukwu@open-republic.co, Extensions > Apps Script).
// Receives a copy of every website form submission and adds it as a row on the tab for that form.
// The website sends { tab, received, fields: [[column, value], ...] } from netlify/lib/sheets.mjs.
// Deployed as a web app: Execute as Me, Who has access Anyone. Keep the web app address private: it lives
// only in Netlify, as the secret SHEETS_WEBHOOK_URL. New columns are added on the right when a form gains a field.

var TABS = ['Contact', 'Institution registrations', 'Learn or teach topics', 'Invitation letters', 'Newsletter sign-ups'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var body = JSON.parse(e.postData.contents);
    var fields = body.fields || [];
    var sheet = getTab_(String(body.tab || 'Other').slice(0, 60));
    var headers = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0];
    if (!headers[0]) headers = ['Received'];
    fields.forEach(function (f) {
      if (headers.indexOf(f[0]) < 0) headers.push(f[0]);
    });
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    var values = {};
    fields.forEach(function (f) {
      values[f[0]] = safe_(f[1]);
    });
    var when = body.received ? new Date(body.received) : new Date();
    var row = headers.map(function (h) {
      if (h === 'Received') return when;
      return values[h] === undefined ? '' : values[h];
    });
    sheet.appendRow(row);
    return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function getTab_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.getRange(1, 1).setValue('Received').setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Keeps a value that starts with = + - or @ as plain text, so it is never read as a formula
function safe_(v) {
  v = v == null ? '' : String(v);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

// Run once from the editor: creates the five tabs in order and removes the empty first sheet
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  TABS.forEach(function (t) {
    getTab_(t);
  });
  var first = ss.getSheetByName('Sheet1');
  if (first && ss.getSheets().length > 1) ss.deleteSheet(first);
}
