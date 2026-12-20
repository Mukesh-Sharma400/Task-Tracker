import { Injectable, signal } from '@angular/core';

export interface Toast {
  text: string;
  undo?: () => void;
}

const VISIBLE_FOR = 8000;

/* Shows one short message at a time */
@Injectable({ providedIn: 'root' })
export class Toaster {
  readonly toast = signal<Toast | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  show(toast: Toast) {
    this.toast.set(toast);
    clearTimeout(this.timer);
    // Reminders stay until they are closed.
    if (toast.undo) this.timer = setTimeout(() => this.close(), VISIBLE_FOR);
  }

  close() {
    clearTimeout(this.timer);
    this.toast.set(null);
  }
}
