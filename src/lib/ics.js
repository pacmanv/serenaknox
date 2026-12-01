// Builds a downloadable .ics calendar event for a confirmed session.

const SESSION_MINUTES = 90;

// Normalise CR/CRLF first so a stray \r can never start a new ICS property line.
const escapeText = (s) =>
  String(s)
    .replace(/\r\n?/g, '\n')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/([,;])/g, '\\$1');

/** RFC 5545 requires DTSTAMP in UTC: 20261201T153000Z */
const utcStamp = (date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

function stamp(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}${p(date.getMonth() + 1)}${p(date.getDate())}T${p(date.getHours())}${p(date.getMinutes())}00`;
}

/** @param {{id:string,name:string,email:string,shootType:string,date:string,time:string,brief:string}} booking */
export function bookingToIcs(booking, studioName) {
  const [y, m, d] = booking.date.split('-').map(Number);
  const [hh, mm] = booking.time.split(':').map(Number);
  const start = new Date(y, m - 1, d, hh, mm);
  const end = new Date(start.getTime() + SESSION_MINUTES * 60000);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${escapeText(studioName)}//Studio//EN`,
    'BEGIN:VEVENT',
    `UID:${booking.id}@serenaslens`,
    `DTSTAMP:${utcStamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escapeText(`${booking.shootType} — ${booking.name}`)}`,
    `DESCRIPTION:${escapeText(`${booking.email}\n\n${booking.brief}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadIcs(booking, studioName) {
  const blob = new Blob([bookingToIcs(booking, studioName)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${booking.date}-${booking.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
