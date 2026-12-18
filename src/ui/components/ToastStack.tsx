import type { JSX } from 'preact';
import type { ToastItem } from '@/ui/types';

interface ToastStackProps {
  toasts: readonly ToastItem[];
}

export function ToastStack({ toasts }: ToastStackProps): JSX.Element {
  return (
    <div class="toast-container" aria-live="polite">
      {toasts.map((toast) => {
        const toneClass =
          toast.tone === 'success'
            ? 'toast--success'
            : toast.tone === 'warning'
              ? 'toast--warning'
              : '';
        const visibleClass = toast.visible ? 'is-visible' : '';
        return (
          <div key={toast.id} class={`toast ${toneClass} ${visibleClass}`.trim()}>
            {toast.message}
          </div>
        );
      })}
    </div>
  );
}
