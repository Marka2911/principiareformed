'use strict';
function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
const format = date => date.toISOString().slice(0, 10);
function capDate(start) {
  const date = new Date(`${start}T00:00:00Z`);
  const day = date.getUTCDate();
  date.setUTCFullYear(date.getUTCFullYear() + 2);
  if (date.getUTCDate() !== day) date.setUTCDate(0);
  return format(date);
}
function expandOccurrences(meeting, des = meeting.data, fins = meeting.recurrencia?.fins || capDate(meeting.data)) {
  if (!validDate(meeting.data) || !validDate(des) || !validDate(fins) || des > fins) return [];
  if (meeting.tipus === 'espontania') return meeting.data >= des && meeting.data <= fins ? [meeting.data] : [];
  const end = [fins, meeting.recurrencia?.fins || capDate(meeting.data)].sort()[0];
  const start = new Date(`${meeting.data}T00:00:00Z`);
  const result = [];
  if (meeting.recurrencia?.freq === 'mensual') {
    const day = start.getUTCDate();
    const cursor = new Date(start);
    cursor.setUTCDate(1);
    while (format(cursor) <= end) {
      const candidate = new Date(cursor);
      candidate.setUTCDate(day);
      const value = format(candidate);
      if (candidate.getUTCMonth() === cursor.getUTCMonth() && value >= meeting.data && value >= des && value <= end) result.push(value);
      cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    }
  } else {
    const step = meeting.recurrencia?.freq === 'setmanal' ? 7 : meeting.recurrencia?.freq === 'quinzenal' ? 14 : 0;
    if (!step) return [];
    const cursor = new Date(start);
    if (des > meeting.data) cursor.setUTCDate(cursor.getUTCDate() + Math.ceil((new Date(`${des}T00:00:00Z`) - start) / (step * 86400000)) * step);
    while (format(cursor) <= end) { result.push(format(cursor)); cursor.setUTCDate(cursor.getUTCDate() + step); }
  }
  return result;
}
const isValidOccurrence = (meeting, date) => validDate(date) && expandOccurrences(meeting, date, date).includes(date);
module.exports = { validDate, expandOccurrences, isValidOccurrence };
