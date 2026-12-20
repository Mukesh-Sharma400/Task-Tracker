/* Days are kept as "2026-12-31" and times as "14:30", both in local time. */

const pad = (value: number) => String(value).padStart(2, '0');

export const toDay = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const toTime = (date: Date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

export const toDate = (day: string, time = '00:00') => new Date(`${day}T${time}`);

export const addDays = (day: string, count: number) => {
  const date = toDate(day);
  date.setDate(date.getDate() + count);
  return toDay(date);
};

export const isDay = (value: unknown): value is string =>
  typeof value === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(value) &&
  !isNaN(toDate(value).getTime()) &&
  toDay(toDate(value)) === value;

export const isTime = (value: unknown): value is string =>
  typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

const weekday = new Intl.DateTimeFormat('en', { weekday: 'long' });
const dayAndMonth = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long' });
const withYear = new Intl.DateTimeFormat('en', { dateStyle: 'long' });
// In the viewer's own style, with or without AM and PM.
const clock = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

export const formatTime = (time: string) => clock.format(toDate('2000-01-01', time));

/* "Today", "Tomorrow", "Friday", "5 June" or a date with its year */
export const formatDay = (day: string, today: string) => {
  if (day === today) return 'Today';
  if (day === addDays(today, 1)) return 'Tomorrow';
  if (day === addDays(today, -1)) return 'Yesterday';
  if (day > today && day < addDays(today, 7)) return weekday.format(toDate(day));
  const format = day.slice(0, 4) === today.slice(0, 4) ? dayAndMonth : withYear;
  return format.format(toDate(day));
};

/* "Sunday, December 20" */
export const formatFullDay = (day: string) =>
  `${weekday.format(toDate(day))}, ${dayAndMonth.format(toDate(day))}`;
