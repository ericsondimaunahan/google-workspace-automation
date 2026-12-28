// Calendar: Seven-day agenda
// What it does: writes your next seven days of events from your main Google Calendar into a new tab of this spreadsheet.
// How to use: paste this file into the Apps Script editor of a PRIVATE spreadsheet, then run buildCalendarAgenda.
// Safe: it only reads your calendar and adds a new tab. It never edits events.
// Use only a private test spreadsheet. Run buildCalendarAgenda.
function buildCalendarAgenda() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const calendar = CalendarApp.getDefaultCalendar();
  const tz = calendar.getTimeZone();
  const now = new Date();
  const end = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const events = calendar.getEvents(now, end);
  events.sort((a, b) => a.getStartTime() - b.getStartTime());
  const day = d => Utilities.formatDate(d, tz, 'yyyy-MM-dd');
  const time = d => Utilities.formatDate(d, tz, 'yyyy-MM-dd HH:mm');
  const rows = [['Start (' + tz + ')', 'End (' + tz + ')', 'Event', 'Type'], ...calendarRows_(events, day, time)];
  const report = ss.insertSheet('Calendar agenda ' + Utilities.formatDate(now, tz, 'yyyyMMdd-HHmmss') + ' ' + Utilities.getUuid().slice(0, 4));
  report.getRange(1, 1, rows.length, 4).setValues(rows);
  report.setFrozenRows(1);
  report.autoResizeColumns(1, 4);
  report.getRange('A1').setNote('Primary calendar only. Rolling seven-day window and displayed in the calendar’s time zone. All-day rows display an inclusive end date.');
}

function calendarRows_(events, day, time) {
  return events.map(event => {
    const allDay = event.isAllDayEvent();
    const title = String(event.getTitle() || '(untitled)');
    const start = event.getStartTime();
    const end = event.getEndTime();
    return [
      allDay ? day(start) : time(start),
      allDay ? day(new Date(end.getTime() - 1)) : time(end),
      /^\s*[=+\-@]/.test(title) ? "'" + title : title,
      allDay ? 'All day' : 'Timed'
    ];
  });
}
