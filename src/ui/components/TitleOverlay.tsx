import type { JSX } from 'preact';
import type { InputMode } from '@/types/game';

interface TitleOverlayProps {
  muted: boolean;
  inputMode: InputMode;
  gamepadConnected: boolean;
  isMobileTouch: boolean;
  onPlay: () => void;
  onToggleMute: () => void;
}

const KEYBOARD_LEGEND: readonly { label: string; kbd: string }[] = [
  { label: 'Move', kbd: 'W A S D' },
  { label: 'Sprint', kbd: 'Shift' },
  { label: 'Jump', kbd: 'Space' },
  { label: 'Pick Up / Throw', kbd: 'E / Q' },
  { label: 'Look', kbd: 'Mouse / Drag' },
  { label: 'Inspector', kbd: 'F3' },
  { label: 'Pause', kbd: 'Esc' },
];

const GAMEPAD_LEGEND: readonly { label: string; kbd: string }[] = [
  { label: 'Move', kbd: 'Left Stick' },
  { label: 'Sprint', kbd: 'L3 Toggle / RT' },
  { label: 'Jump', kbd: 'A / Cross' },
  { label: 'Pick Up / Throw', kbd: 'X / B' },
  { label: 'Look', kbd: 'Right Stick' },
  { label: 'Zoom', kbd: 'LB / RB' },
  { label: 'Start / Pause', kbd: 'Start' },
];

const TOUCH_LEGEND: readonly { label: string; kbd: string }[] = [
  { label: 'Move', kbd: 'Left Stick' },
  { label: 'Look', kbd: 'Drag Screen' },
  { label: 'Zoom', kbd: 'Pinch' },
  { label: 'Jump', kbd: 'Jump Button' },
  { label: 'Sprint', kbd: 'Run Toggle' },
  { label: 'Interact / Throw', kbd: 'Tap Prompt' },
];

export function TitleOverlay({
  muted,
  inputMode,
  gamepadConnected,
  isMobileTouch,
  onPlay,
  onToggleMute,
}: TitleOverlayProps): JSX.Element {
  const legend =
    inputMode === 'gamepad'
      ? GAMEPAD_LEGEND
      : isMobileTouch || inputMode === 'touch'
        ? TOUCH_LEGEND
        : KEYBOARD_LEGEND;

  return (
    <section class="overlay-backdrop">
      <div class="panel title-card">
        <p class="title-eyebrow">
          Lower Manhattan · Broadway to Church St
          {gamepadConnected ? ' · Controller Ready' : ''}
        </p>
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
          {legend.map((item) => (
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
