import { Injectable, computed, signal } from '@angular/core';
import { toDay, toTime } from './dates';

/* The current time, for everything that changes as time passes */
@Injectable({ providedIn: 'root' })
export class Clock {
  readonly now = signal(new Date());
  readonly today = computed(() => toDay(this.now()));
  readonly time = computed(() => toTime(this.now()));

  constructor() {
    const tick = () => this.now.set(new Date());
    setInterval(tick, 10_000);
    // Timers stop while a computer sleeps.
    document.addEventListener('visibilitychange', tick);
  }
}
