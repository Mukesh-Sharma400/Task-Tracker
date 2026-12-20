import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { Clock } from './clock';
import { addDays } from './dates';
import { Reminders } from './reminders';
import { Task, TaskDetails } from './task';

let count = 0;

/* Adds a task, or edits the given one */
@Component({
  selector: 'app-task-form',
  templateUrl: './task-form.html',
  styleUrl: './task-form.css',
})
export class TaskForm {
  readonly task = input<Task>();
  /* The day that a new task starts with */
  readonly startDay = input('');
  readonly saved = output<TaskDetails>();
  readonly cancelled = output();

  private readonly clock = inject(Clock);
  private readonly reminders = inject(Reminders);

  protected readonly id = `task-form-${count++}`;
  protected readonly text = linkedSignal(() => this.task()?.text ?? '');
  protected readonly day = linkedSignal(() => this.task()?.day ?? this.startDay());
  protected readonly time = linkedSignal(() => this.task()?.time ?? '');
  protected readonly reminder = linkedSignal(() => this.task()?.reminder ?? false);

  protected readonly shortcuts = computed(() => {
    const today = this.clock.today();
    return [
      { label: 'Today', day: today },
      { label: 'Tomorrow', day: addDays(today, 1) },
      { label: 'Any day', day: '' },
    ];
  });

  protected valueOf(event: Event) {
    return (event.target as HTMLInputElement).value;
  }

  protected setDay(day: string) {
    this.day.set(day);
    if (!day) this.setTime('');
  }

  protected setTime(time: string) {
    this.time.set(time);
    if (time && !this.day()) this.day.set(this.clock.today());
    if (!time) this.reminder.set(false);
  }

  protected setReminder(event: Event) {
    const { checked } = event.target as HTMLInputElement;
    this.reminder.set(checked);
    if (checked) this.reminders.askPermission();
  }

  protected save(event: Event) {
    event.preventDefault();
    const text = this.text().trim();
    if (!text) return;
    this.saved.emit({
      text,
      day: this.day(),
      time: this.time(),
      reminder: this.reminder(),
    });
    if (this.task()) return;
    // The day stays, since tasks are often added for the same one.
    this.text.set('');
    this.setTime('');
    (event.target as HTMLFormElement).querySelector('input')?.focus();
  }
}
