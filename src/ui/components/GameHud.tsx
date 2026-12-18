import type { JSX } from 'preact';
import type { InputMode } from '@/types/game';

interface GameHudProps {
  beaconsCollected: number;
  beaconsTotal: number;
  interactPrompt: string | null;
  pointerLocked: boolean;
  inputMode: InputMode;
  gamepadConnected: boolean;
  muted: boolean;
  showControlsHint: boolean;
  onToggleMute: () => void;
  onToggleDebug: () => void;
  onPause: () => void;
}

const KEYBOARD_HUD_HINTS: readonly { kbd: string; label: string }[] = [
  { kbd: 'WASD', label: 'Move' },
  { kbd: 'Shift', label: 'Sprint' },
  { kbd: 'Space', label: 'Jump' },
  { kbd: 'Scroll', label: 'Zoom' },
  { kbd: 'P', label: 'Wireframe' },
  { kbd: 'H', label: 'Hide Hints' },
];

const GAMEPAD_HUD_HINTS: readonly { kbd: string; label: string }[] = [
  { kbd: 'L Stick', label: 'Move' },
  { kbd: 'R Stick', label: 'Look' },
  { kbd: 'RT / L3', label: 'Sprint' },
  { kbd: 'A', label: 'Jump' },
  { kbd: 'LB / RB', label: 'Zoom' },
  { kbd: 'Y', label: 'Hide Hints' },
];

export function GameHud({
  beaconsCollected,
  beaconsTotal,
  interactPrompt,
  pointerLocked,
  inputMode,
  gamepadConnected,
  muted,
  showControlsHint,
  onToggleMute,
  onToggleDebug,
  onPause,
}: GameHudProps): JSX.Element {
  const promptText = interactPrompt?.trim();
  const displayPrompt =
    promptText && inputMode === 'gamepad'
      ? promptText.replace(/^Press E\s*·\s*/i, 'Press X · ')
      : promptText;

  const hints = inputMode === 'gamepad' ? GAMEPAD_HUD_HINTS : KEYBOARD_HUD_HINTS;

  let subhint: string;
  if (inputMode === 'gamepad') {
    subhint = 'Controller active — press Start to pause';
  } else if (pointerLocked) {
    subhint = 'Mouse locked — press Esc to pause';
  } else if (gamepadConnected) {
    subhint = 'Click viewport to lock mouse, drag to orbit, or use Controller';
  } else {
    subhint = 'Click viewport to lock mouse or drag to orbit';
  }

  return (
    <section class="hud-layer" aria-label="Game HUD">
      <div class="hud-top">
        <div class="hud-status-group">
          <div class="panel hud-badge">
            <span class="beacon-dot" aria-hidden="true" />
            <span>
              {beaconsCollected} / {beaconsTotal} Landmarks
            </span>
          </div>
          <div class="panel hud-subhint">{subhint}</div>
        </div>
        <div class="hud-toolbar">
          <button class="btn btn-compact panel" type="button" onClick={onToggleMute}>
            {muted ? 'Sound: Muted' : 'Sound: On'}
          </button>
          <button class="btn btn-compact panel" type="button" onClick={onToggleDebug}>
            {inputMode === 'gamepad' ? 'Debug (Back)' : 'Debug (F3)'}
          </button>
          <button class="btn btn-compact panel" type="button" onClick={onPause}>
            {inputMode === 'gamepad' ? 'Pause (Start)' : 'Pause (Esc)'}
          </button>
        </div>
      </div>

      <div class="hud-bottom">
        {displayPrompt ? (
          <div class="hud-interact-prompt" role="status">
            {displayPrompt}
          </div>
        ) : null}
        {showControlsHint ? (
          <div class="panel hud-controls-bar">
            {hints.map((hint) => (
              <span key={hint.kbd}>
                <span class="kbd">{hint.kbd}</span> {hint.label}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
