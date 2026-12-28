// Sheets: Due-soon list
// What it does: copies overdue and upcoming unfinished tasks from the "Tasks" tab into a new tab, without changing your list.
// How to use: name your task tab "Tasks" with headers Task, Owner, Due, Status, then run buildDueSoonList.
// Safe: it only reads the Tasks tab and adds a new tab.
// Spreadsheet-bound. Tasks sheet headers: Task, Owner, Due, Status.
const DUE_INPUT_TAB = 'Tasks';
const DUE_DAYS_AHEAD = 7;

function buildDueSoonList() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const source = ss.getSheetByName(DUE_INPUT_TAB);
  if (!source) throw new Error('Create a tab named ' + DUE_INPUT_TAB + ' first.');
  const tz = ss.getSpreadsheetTimeZone();
  const dayKey = date => Utilities.formatDate(date, tz, 'yyyy-MM-dd');
  const today = dayKey(new Date());
  const result = selectDueTasks_(source.getDataRange().getValues(), today, addDueDays_(today, DUE_DAYS_AHEAD), dayKey);
  const rows = [['Task', 'Owner', 'Due', 'Status', 'Timing'], ...result.rows];
  const report = ss.insertSheet('Due soon ' + Utilities.formatDate(new Date(), tz, 'yyyyMMdd-HHmmss') + ' ' + Utilities.getUuid().slice(0, 4));
  report.getRange(1, 1, rows.length, 5).setValues(rows);
  report.setFrozenRows(1);
  report.autoResizeColumns(1, 5);
  report.getRange('A1').setNote('Includes open overdue tasks and open tasks due from today through the next ' + DUE_DAYS_AHEAD + ' days. Open rows skipped for missing or invalid dates: ' + result.invalidDates + '.');
}

function addDueDays_(key, days) {
  const d = new Date(key + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function selectDueTasks_(data, today, through, dayKey) {
  const headers = (data[0] || []).map(v => String(v).trim().toLowerCase());
  const keys = ['task', 'owner', 'due', 'status'];
  if (keys.some(key => headers.filter(h => h === key).length !== 1)) {
    throw new Error('Include exactly one Task, Owner, Due, and Status header in row 1.');
  }
  const col = keys.map(k => headers.indexOf(k));
  let invalidDates = 0;
  const rows = [];
  for (const row of data.slice(1)) {
    const [task, owner, due, status] = col.map(i => row[i]);
    if (!String(task ?? '').trim()) continue;
    if (/^(done|complete|completed|closed|cancelled|canceled)$/i.test(String(status).trim())) continue;
    if (!(due instanceof Date) || Number.isNaN(due.getTime())) { invalidDates++; continue; }
    const key = dayKey(due);
    if (key <= through) rows.push([dueCell_(task), dueCell_(owner), key, dueCell_(status), key < today ? 'Overdue' : key === today ? 'Today' : 'Upcoming']);
  }
  rows.sort((a, b) => a[2].localeCompare(b[2]));
  return {rows, invalidDates};
}

function dueCell_(value) {
  const s = String(value ?? '');
  return /^\s*[=+\-@]/.test(s) ? "'" + s : s;
}
