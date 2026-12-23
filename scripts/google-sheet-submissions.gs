/** @OnlyCurrentDoc */
// Open Republic website submissions (Google Sheet in tochukwu@open-republic.co, Extensions > Apps Script).
// Receives a copy of every website form submission and adds it as a row on the tab for that form.
// The website sends { tab, received, fields: [[column, value], ...] } from netlify/lib/sheets.mjs.
// Deployed as a web app: Execute as Me, Who has access Anyone. Keep the web app address private: it lives
// only in Netlify, as the secret SHEETS_WEBHOOK_URL. New columns are added on the right when a form gains a field.

// Column headings for each tab, in order. They match the labels in netlify/lib/sheets.mjs on the website.
var HEADERS = {
  'Contact': ['Received', 'Name', 'Organisation', 'Email', 'Country', 'Addressed to', 'Topic', 'Message',
    'Preferred language', 'Wants news and insights', 'Consent', 'Page'],
  'Institution registrations': ['Received', 'Institution', 'Country', 'Type of institution', 'Website', 'Contact name',
    'Job title', 'Email', 'Phone or WhatsApp', 'Practice areas', 'How they can take part', 'Message',
    'Show contact name on profile', 'Consent', 'Page'],
  'Learn or teach topics': ['Received', 'Learn or teach', 'Name', 'Institution', 'Email', 'Practice area', 'Workstream',
    'Topic', 'What they want from it, or can share', 'Co-facilitator', 'Consent', 'Page'],
  'Invitation letters': ['Received', 'Reference', 'Letter addressed to', 'Their job title', 'Institution', 'Country',
    'Requested by', 'Email', 'Practice areas', 'Ways to take part', 'Consent', 'Page'],
  'Policy Retainer': ['Received', 'Plan', 'Name', 'Job title', 'Organisation', 'Type of organisation', 'Email',
    'Phone or WhatsApp', 'Region', 'Countries', 'Policy areas', 'Message', 'Consent', 'Page'],
  'Association Policy Desk': ['Received', 'What they need', 'Name', 'Job title', 'Association', 'Country', 'Email',
    'Phone or WhatsApp', 'Issue and deadline', 'Consent', 'Page'],
  'Strategy Co-Pilot': ['Received', 'What they want', 'Name', 'Job title', 'Institution', 'Country', 'Email',
    'Phone or WhatsApp', 'Strategy and where it stands', 'Consent', 'Page'],
  'Newsletter sign-ups': ['Received', 'Email', 'Language', 'Where they signed up', 'Newsletters']
};
var TABS = Object.keys(HEADERS);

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

// Run from the editor: creates the tabs in order with their column headings (adding any missing heading on
// the right, never moving existing columns) and removes the empty first sheet
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  TABS.forEach(function (t) {
    var sheet = getTab_(t);
    var current = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0].filter(String);
    HEADERS[t].forEach(function (h) {
      if (current.indexOf(h) < 0) current.push(h);
    });
    sheet.getRange(1, 1, 1, current.length).setValues([current]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  });
  var first = ss.getSheetByName('Sheet1');
  if (first && ss.getSheets().length > 1) ss.deleteSheet(first);
}
