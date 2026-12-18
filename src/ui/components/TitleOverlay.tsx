import type { JSX } from 'preact';

interface TitleOverlayProps {
  muted: boolean;
  onPlay: () => void;
  onToggleMute: () => void;
}

const CONTROLS_LEGEND: readonly { label: string; kbd: string }[] = [
  { label: 'Move', kbd: 'W A S D' },
  { label: 'Sprint', kbd: 'Shift' },
  { label: 'Jump', kbd: 'Space' },
  { label: 'Look', kbd: 'Mouse / Drag' },
  { label: 'Inspector', kbd: 'F3' },
  { label: 'Pause', kbd: 'Esc' },
];

export function TitleOverlay({ muted, onPlay, onToggleMute }: TitleOverlayProps): JSX.Element {
  return (
    <section class="overlay-backdrop">
      <div class="panel title-card">
        <p class="title-eyebrow">Lower Manhattan · Broadway to Church St</p>
        <h1 class="title-heading">10 Barclay Street</h1>
        <p class="title-copy">
          Walkable architectural exterior featuring Barclay Tower, St. Peter&apos;s Church, the Four
          Seasons Hotel and public plaza park, and the Woolworth Building.
        </p>
        <div class="title-actions">
          <button class="btn btn-primary" type="button" onClick={onPlay}>
            Explore Street
          </button>
          <button class="btn" type="button" onClick={onToggleMute}>
            {muted ? 'Sound: Muted' : 'Sound: On'}
          </button>
        </div>
        <div class="controls-legend">
          {CONTROLS_LEGEND.map((item) => (
            <div class="legend-item" key={item.label}>
              <span>{item.label}</span>
              <span>
                <span class="kbd">{item.kbd}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
