import type { JSX } from 'preact';

interface GameHudProps {
  beaconsCollected: number;
  beaconsTotal: number;
  interactPrompt: string | null;
  pointerLocked: boolean;
  muted: boolean;
  showControlsHint: boolean;
  onToggleMute: () => void;
  onToggleDebug: () => void;
  onPause: () => void;
}

const HUD_HINTS: readonly { kbd: string; label: string }[] = [
  { kbd: 'WASD', label: 'Move' },
  { kbd: 'Shift', label: 'Sprint' },
  { kbd: 'Space', label: 'Jump' },
  { kbd: 'Scroll', label: 'Zoom' },
  { kbd: 'P', label: 'Wireframe' },
  { kbd: 'H', label: 'Hide Hints' },
];

export function GameHud({
  beaconsCollected,
  beaconsTotal,
  interactPrompt,
  pointerLocked,
  muted,
  showControlsHint,
  onToggleMute,
  onToggleDebug,
  onPause,
}: GameHudProps): JSX.Element {
  const promptText = interactPrompt?.trim();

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
          <div class="panel hud-subhint">
            {pointerLocked
              ? 'Mouse locked — press Esc to pause'
              : 'Click viewport to lock mouse or drag to orbit'}
          </div>
        </div>
        <div class="hud-toolbar">
          <button class="btn btn-compact panel" type="button" onClick={onToggleMute}>
            {muted ? 'Sound: Muted' : 'Sound: On'}
          </button>
          <button class="btn btn-compact panel" type="button" onClick={onToggleDebug}>
            Debug (F3)
          </button>
          <button class="btn btn-compact panel" type="button" onClick={onPause}>
            Pause (Esc)
          </button>
        </div>
      </div>

      <div class="hud-bottom">
        {promptText ? (
          <div class="hud-interact-prompt" role="status">
            {promptText}
          </div>
        ) : null}
        {showControlsHint ? (
          <div class="panel hud-controls-bar">
            {HUD_HINTS.map((hint) => (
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
