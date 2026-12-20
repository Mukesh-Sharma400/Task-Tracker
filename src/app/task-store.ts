import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Clock } from './clock';
import { Task, TaskDetails, createTask, readTasks, sampleTasks, toSections } from './task';

const STORAGE_KEY = 'tasks';

/* All tasks, saved in this browser */
@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly clock = inject(Clock);
  private readonly saved = signal(readTasks(localStorage.getItem(STORAGE_KEY)));

  readonly tasks = this.saved.asReadonly();
  readonly canSave = signal(true);
  readonly sections = computed(() => toSections(this.tasks(), this.clock.today()));
  readonly done = computed(() => this.tasks().filter(({ done }) => done));

  constructor() {
    effect(() => {
      const json = JSON.stringify(this.tasks());
      if (json === localStorage.getItem(STORAGE_KEY)) return;
      try {
        localStorage.setItem(STORAGE_KEY, json);
        this.canSave.set(true);
      } catch {
        this.canSave.set(false);
      }
    });
    // Another tab changed the tasks.
    addEventListener('storage', ({ key, newValue }) => {
      if (key === STORAGE_KEY || key === null) this.saved.set(readTasks(newValue));
    });
  }

  add(details: TaskDetails) {
    this.saved.update((tasks) => [...tasks, createTask(details)]);
  }

  edit(task: Task, details: TaskDetails) {
    const isMoved = details.day !== task.day || details.time !== task.time;
    const isSwitchedOn = details.reminder && !task.reminder;
    const reminded = task.reminded && !isMoved && !isSwitchedOn;
    this.change([task.id], { ...details, reminded });
  }

  setDone(task: Task, done: boolean) {
    this.change([task.id], { done });
  }

  setReminded(tasks: Task[]) {
    this.change(
      tasks.map(({ id }) => id),
      { reminded: true },
    );
  }

  /* Removes tasks, and returns a function that puts them back */
  remove(removed: Task[]) {
    const before = this.saved();
    const ids = new Set(removed.map(({ id }) => id));
    this.saved.set(before.filter(({ id }) => !ids.has(id)));
    return () =>
      this.saved.update((tasks) => {
        const current = new Map(tasks.map((task) => [task.id, task]));
        const restored = before
          .filter(({ id }) => ids.has(id) || current.has(id))
          .map((task) => current.get(task.id) ?? task);
        const known = new Set(restored.map(({ id }) => id));
        return [...restored, ...tasks.filter(({ id }) => !known.has(id))];
      });
  }

  addSamples() {
    this.saved.update((tasks) => [...tasks, ...sampleTasks(this.clock.today())]);
  }

  private change(ids: string[], changes: Partial<Task>) {
    this.saved.update((tasks) =>
      tasks.map((task) => (ids.includes(task.id) ? { ...task, ...changes } : task)),
    );
  }
}
