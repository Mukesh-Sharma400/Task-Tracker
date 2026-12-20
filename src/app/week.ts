import { Component, computed, inject, model } from '@angular/core';
import { Clock } from './clock';
import { addDays, formatFullDay, toDate } from './dates';
import { TaskStore } from './task-store';

const weekday = new Intl.DateTimeFormat('en', { weekday: 'short' });

/* The next seven days with how much is open on each. One can be chosen. */
@Component({
  selector: 'app-week',
  template: `
    @for (day of days(); track day.day) {
      <button
        type="button"
        [attr.aria-pressed]="selected() === day.day"
        [attr.aria-label]="day.label"
        (click)="selected.set(selected() === day.day ? '' : day.day)"
      >
        <span>{{ day.weekday }}</span>
        <strong>{{ day.date }}</strong>
        <span class="count">{{ day.count || '' }}</span>
      </button>
    }
  `,
  styleUrl: './week.css',
  host: { role: 'group', 'aria-label': 'Show one day' },
})
export class Week {
  readonly selected = model('');
  private readonly clock = inject(Clock);
  private readonly store = inject(TaskStore);

  protected readonly days = computed(() =>
    Array.from({ length: 7 }, (_, i) => {
      const day = addDays(this.clock.today(), i);
      const count = this.store.tasks().filter((task) => task.day === day && !task.done).length;
      return {
        day,
        count,
        weekday: weekday.format(toDate(day)),
        date: toDate(day).getDate(),
        label: `${formatFullDay(day)}, ${count} open`,
      };
    }),
  );
}
