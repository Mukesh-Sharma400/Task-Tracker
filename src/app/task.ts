import { addDays, isDay, isTime, toDate } from './dates';

export interface TaskDetails {
  text: string;
  /* "2026-12-31", or empty for any day */
  day: string;
  /* "14:30", or empty for any time. Only with a day. */
  time: string;
  reminder: boolean;
}

export interface Task extends TaskDetails {
  id: string;
  done: boolean;
  /* Whether the reminder has been shown */
  reminded: boolean;
}

export interface Section {
  id: 'late' | 'today' | 'later' | 'undated';
  title: string;
  tasks: Task[];
}

export const createTask = (details: TaskDetails): Task => ({
  ...details,
  id: crypto.randomUUID(),
  done: false,
  reminded: false,
});

/* The moment a task is due, or null without a time */
export const dueAt = ({ day, time }: Task) => (day && time ? toDate(day, time) : null);

// Tasks for any time of the day come first, and ones for any day last.
const byDue = (a: Task, b: Task) =>
  (a.day || '9').localeCompare(b.day || '9') || a.time.localeCompare(b.time);

/* Open tasks, grouped by when they are due */
export const toSections = (tasks: Task[], today: string): Section[] => {
  const open = tasks.filter((task) => !task.done).sort(byDue);
  const sections: Section[] = [
    { id: 'late', title: 'Late', tasks: open.filter(({ day }) => day && day < today) },
    { id: 'today', title: 'Today', tasks: open.filter(({ day }) => day === today) },
    { id: 'later', title: 'Coming up', tasks: open.filter(({ day }) => day > today) },
    { id: 'undated', title: 'Any day', tasks: open.filter(({ day }) => !day) },
  ];
  return sections.filter(({ id, tasks }) => id === 'today' || tasks.length);
};

/* The tasks in saved data, without anything that isn't one */
export const readTasks = (json: string | null): Task[] => {
  let data: unknown;
  try {
    data = JSON.parse(json ?? '[]');
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  return data
    .filter((item) => typeof item?.id === 'string' && typeof item.text === 'string')
    .map((item) => {
      const day = isDay(item.day) ? item.day : '';
      const time = day && isTime(item.time) ? item.time : '';
      return {
        id: item.id,
        text: item.text,
        day,
        time,
        reminder: Boolean(time && item.reminder),
        done: item.done === true,
        reminded: item.reminded === true,
      };
    });
};

export const sampleTasks = (today: string): Task[] =>
  [
    { text: 'Return library books', day: addDays(today, -1), time: '', reminder: false },
    { text: 'Water the plants', day: today, time: '', reminder: false },
    { text: 'Doctor’s appointment', day: today, time: '09:30', reminder: true },
    { text: 'Food shopping', day: today, time: '18:00', reminder: false },
    { text: 'Meeting at school', day: addDays(today, 1), time: '14:30', reminder: true },
    { text: 'Call the bank', day: addDays(today, 3), time: '11:00', reminder: false },
    { text: 'Plan a weekend trip', day: '', time: '', reminder: false },
  ].map((details) => ({
    ...createTask(details),
    // Nobody needs to be reminded of examples.
    reminded: true,
  }));
