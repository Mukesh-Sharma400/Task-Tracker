import { Component, ElementRef, computed, inject, input, signal } from '@angular/core';
import { Clock } from './clock';
import { formatDay, formatTime } from './dates';
import { Task, TaskDetails } from './task';
import { TaskForm } from './task-form';
import { TaskStore } from './task-store';
import { Toaster } from './toaster';

@Component({
  selector: 'app-task-item',
  imports: [TaskForm],
  templateUrl: './task-item.html',
  styleUrl: './task-item.css',
})
export class TaskItem {
  readonly task = input.required<Task>();
  /* Whether to show the day, for lists with more than one */
  readonly showDay = input(false);

  private readonly clock = inject(Clock);
  private readonly store = inject(TaskStore);
  private readonly toaster = inject(Toaster);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly isEditing = signal(false);
  protected readonly day = computed(() => {
    const { day } = this.task();
    return this.showDay() && day ? formatDay(day, this.clock.today()) : '';
  });
  protected readonly time = computed(() => {
    const { time } = this.task();
    return time && formatTime(time);
  });
  protected readonly isLate = computed(() => {
    const { day, time, done } = this.task();
    const today = this.clock.today();
    if (done || !day) return false;
    return day < today || (day === today && time !== '' && time < this.clock.time());
  });

  protected toggle(event: Event) {
    const task = this.task();
    const { checked } = event.target as HTMLInputElement;
    this.store.setDone(task, checked);
    if (checked) {
      this.toaster.show({
        text: `Done: ${task.text}`,
        undo: () => this.store.setDone(task, false),
      });
    }
  }

  protected save(details: TaskDetails) {
    this.store.edit(this.task(), details);
    this.close();
  }

  protected close() {
    this.isEditing.set(false);
    // Puts the focus back where editing started, once that button is there again.
    setTimeout(() => this.element.nativeElement.querySelector<HTMLElement>('.edit')?.focus());
  }

  protected remove() {
    const task = this.task();
    this.toaster.show({ text: `Deleted: ${task.text}`, undo: this.store.remove([task]) });
  }
}
