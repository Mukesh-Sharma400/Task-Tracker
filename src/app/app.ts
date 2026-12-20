import { Component, computed, inject, signal } from '@angular/core';
import { Clock } from './clock';
import { formatDay, formatFullDay, formatTime } from './dates';
import { Reminders } from './reminders';
import { Section, Task } from './task';
import { TaskForm } from './task-form';
import { TaskItem } from './task-item';
import { TaskStore } from './task-store';
import { Toaster } from './toaster';
import { Week } from './week';

@Component({
  selector: 'app-root',
  imports: [TaskForm, TaskItem, Week],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly clock = inject(Clock);
  protected readonly store = inject(TaskStore);
  protected readonly toaster = inject(Toaster);

  /* The day chosen in the week, or empty for all */
  protected readonly selectedDay = signal('');
  protected readonly search = signal('');

  protected readonly date = computed(() => formatFullDay(this.clock.today()));
  protected readonly time = computed(() => formatTime(this.clock.time()));
  protected readonly summary = computed(() => {
    const count = (id: Section['id']) =>
      this.store.sections().find((section) => section.id === id)?.tasks.length ?? 0;
    const today = count('today');
    const late = count('late');
    const text = today ? `${today} to do today` : 'Nothing left for today';
    return late ? `${text}, ${late} late` : text;
  });

  protected readonly sections = computed(() => {
    const day = this.selectedDay();
    if (day) {
      const isToday = day === this.clock.today();
      const tasks = this.store
        .sections()
        .flatMap((section) => section.tasks)
        .filter((task) => task.day === day);
      const title = formatDay(day, this.clock.today());
      return [{ id: isToday ? 'today' : 'day', title, tasks: this.find(tasks) }];
    }
    return this.store
      .sections()
      .map((section) => ({ ...section, tasks: this.find(section.tasks) }))
      .filter(({ tasks }) => tasks.length || !this.search().trim());
  });
  protected readonly done = computed(() => this.find(this.store.done()));

  constructor() {
    inject(Reminders);
  }

  /* The place of the line for the current time, among the tasks of today */
  protected nowIndex(tasks: Task[]) {
    const index = tasks.findIndex(({ time }) => time > this.clock.time());
    return index === -1 ? tasks.length : index;
  }

  protected clearDone() {
    const tasks = this.store.done();
    const text = tasks.length === 1 ? 'Deleted 1 task' : `Deleted ${tasks.length} tasks`;
    this.toaster.show({ text, undo: this.store.remove(tasks) });
  }

  protected undo() {
    this.toaster.toast()?.undo?.();
    this.toaster.close();
  }

  private find(tasks: Task[]) {
    const words = this.search().trim().toLowerCase();
    return tasks.filter(({ text }) => text.toLowerCase().includes(words));
  }
}
