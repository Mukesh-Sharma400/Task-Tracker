import { Injectable, effect, inject, untracked } from '@angular/core';
import { Clock } from './clock';
import { TaskStore } from './task-store';
import { dueAt } from './task';
import { Toaster } from './toaster';

/* Says when a task with a reminder is due, while the app is open */
@Injectable({ providedIn: 'root' })
export class Reminders {
  private readonly clock = inject(Clock);
  private readonly store = inject(TaskStore);
  private readonly toaster = inject(Toaster);

  constructor() {
    effect(() => {
      const now = this.clock.now();
      const due = this.store.tasks().filter((task) => {
        const date = dueAt(task);
        return task.reminder && !task.reminded && !task.done && date && date <= now;
      });
      if (!due.length) return;
      untracked(() => {
        this.store.setReminded(due);
        const text = due.length === 1 ? `Due now: ${due[0].text}` : `${due.length} tasks are due`;
        this.toaster.show({ text });
        this.notify(text, due[0].id);
      });
    });
  }

  /* Has to be called from a click, or browsers ignore it */
  askPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }

  private notify(text: string, tag: string) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      // With the same tag, two open tabs show one notification.
      new Notification('Task Tracker', { body: text, tag, icon: 'favicon.png' });
    } catch {
      // Android only allows this from a service worker. The message in the app is shown.
    }
  }
}
