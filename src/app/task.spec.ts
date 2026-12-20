import { addDays, formatDay, isDay } from './dates';
import { Task, TaskDetails, createTask, readTasks, toSections } from './task';

const TODAY = '2026-03-28';

const task = (details: Partial<Task>): Task => ({
  ...createTask({ text: '', day: '', time: '', reminder: false, ...details } as TaskDetails),
  ...details,
});

describe('dates', () => {
  it('moves over months, leap days and clock changes', () => {
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays(TODAY, 2)).toBe('2026-03-30');
    expect(addDays(TODAY, -1)).toBe('2026-03-27');
  });

  it('only accepts days that exist', () => {
    expect(isDay('2024-02-29')).toBe(true);
    expect(isDay('2023-02-29')).toBe(false);
    expect(isDay('May 5th')).toBe(false);
  });

  it('names days close by', () => {
    expect(formatDay(TODAY, TODAY)).toBe('Today');
    expect(formatDay('2026-03-29', TODAY)).toBe('Tomorrow');
    expect(formatDay('2026-03-31', TODAY)).toBe('Tuesday');
    expect(formatDay('2027-03-31', TODAY)).toContain('2027');
  });
});

describe('toSections', () => {
  it('groups open tasks by when they are due, in order', () => {
    const tasks = [
      task({ text: 'undated' }),
      task({ text: 'evening', day: TODAY, time: '18:00' }),
      task({ text: 'later', day: '2026-04-01' }),
      task({ text: 'morning', day: TODAY, time: '09:00' }),
      task({ text: 'any time', day: TODAY }),
      task({ text: 'late', day: '2026-03-01' }),
      task({ text: 'done', day: TODAY, done: true }),
    ];
    const sections = toSections(tasks, TODAY).map(({ id, tasks }) => [
      id,
      ...tasks.map(({ text }) => text),
    ]);
    expect(sections).toEqual([
      ['late', 'late'],
      ['today', 'any time', 'morning', 'evening'],
      ['later', 'later'],
      ['undated', 'undated'],
    ]);
  });

  it('always has a section for today', () => {
    expect(toSections([], TODAY).map(({ id }) => id)).toEqual(['today']);
  });
});

describe('readTasks', () => {
  it('ignores damaged data', () => {
    expect(readTasks(null)).toEqual([]);
    expect(readTasks('{')).toEqual([]);
    expect(readTasks('{}')).toEqual([]);
    expect(readTasks('[null, 1, {"id": 1, "text": "a"}]')).toEqual([]);
  });

  it('drops a day, time or reminder that makes no sense', () => {
    const [saved] = readTasks(
      '[{"id":"1","text":"a","day":"May 5","time":"9:00","reminder":true}]',
    );
    expect(saved).toMatchObject({ day: '', time: '', reminder: false });
  });
});
