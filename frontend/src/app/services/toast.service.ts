import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private counter = 0;
  toasts = signal<ToastMessage[]>([]);

  show(text: string, type: 'success' | 'error' | 'info' = 'info') {
    const id = ++this.counter;
    this.toasts.update(list => [...list, { id, type, text }]);
    setTimeout(() => {
      this.toasts.update(list => list.filter(t => t.id !== id));
    }, 3800);
  }

  success(text: string) {
    this.show(text, 'success');
  }

  error(err: any) {
    const msg = err?.error?.message || err?.message || (typeof err === 'string' ? err : 'Something went wrong');
    this.show(msg, 'error');
  }
}
