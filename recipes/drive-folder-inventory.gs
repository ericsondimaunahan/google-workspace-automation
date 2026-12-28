// Drive: Folder inventory
// What it does: lists the files in one Drive folder (name, link, type, last updated) in a new tab of this spreadsheet.
// How to use: replace PASTE_FOLDER_ID_HERE below with your folder's ID, then run buildDriveInventory.
// Safe: it only reads the folder and adds a new tab. It never moves, deletes, or shares files.
// Paste into a spreadsheet-bound Apps Script project. Run buildDriveInventory.
const DRIVE_FOLDER_ID = '0ByiZ0CoIZR-RSnFFOS1rR2pUbnM?resourcekey=0-QwsbgvyT6yFuAo5kKXMArw';
const DRIVE_MAX_FILES = 500;

function buildDriveInventory() {
  if (!/^[A-Za-z0-9_-]{10,}$/.test(DRIVE_FOLDER_ID) || DRIVE_FOLDER_ID === 'PASTE_FOLDER_ID_HERE') {
    throw new Error('Set DRIVE_FOLDER_ID to a test Drive folder ID.');
  }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
  const result = collectDriveFiles_(folder.getFiles(), DRIVE_MAX_FILES);
  const report = ss.insertSheet('Drive inventory ' + Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'yyyyMMdd-HHmmss') + ' ' + Utilities.getUuid().slice(0, 4));
  const rows = [['File name', 'Drive link', 'Type', 'Last updated'], ...result.rows];
  report.getRange(1, 1, rows.length, 4).setValues(rows);
  report.getRange('D:D').setNumberFormat('yyyy-mm-dd hh:mm');
  report.setFrozenRows(1);
  if (result.truncated) report.getRange('A1').setNote('Limited to the first ' + DRIVE_MAX_FILES + ' files returned by Drive.');
  report.autoResizeColumns(1, 4);
}

function collectDriveFiles_(files, max) {
  const rows = [];
  while (rows.length < max && files.hasNext()) {
    const f = files.next();
    rows.push([driveCell_(f.getName()), f.getUrl(), f.getMimeType(), f.getLastUpdated()]);
  }
  return {rows, truncated: files.hasNext()};
}

function driveCell_(value) {
  const s = String(value);
  return /^\s*[=+\-@]/.test(s) ? "'" + s : s;
}
