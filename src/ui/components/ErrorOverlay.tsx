import type { JSX } from 'preact';

interface ErrorOverlayProps {
  title: string;
  message: string;
}

export function ErrorOverlay({ title, message }: ErrorOverlayProps): JSX.Element {
  return (
    <section class="overlay-backdrop" role="alert">
      <div class="panel error-card">
        <h2>{title}</h2>
        <p>{message}</p>
      </div>
    </section>
  );
}
