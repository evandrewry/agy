import type { JSX } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { InputMode } from '@/types/game';
import { MobileTouchControls } from '@/ui/components/MobileTouchControls';
import type { TouchControlActions } from '@/ui/types';

interface GameHudProps {
  beaconsCollected: number;
  beaconsTotal: number;
  interactPrompt: string | null;
  pointerLocked: boolean;
  inputMode: InputMode;
  gamepadConnected: boolean;
  isMobileTouch: boolean;
  muted: boolean;
  showControlsHint: boolean;
  onToggleMute: () => void;
  onToggleDebug: () => void;
  onPause: () => void;
  touchActions?: TouchControlActions;
}

const KEYBOARD_HUD_HINTS: readonly { kbd: string; label: string }[] = [
  { kbd: 'WASD', label: 'Move' },
  { kbd: 'Shift', label: 'Sprint' },
  { kbd: 'Space', label: 'Jump' },
  { kbd: 'E', label: 'Pick Up / Throw' },
  { kbd: 'Scroll', label: 'Zoom' },
  { kbd: 'P', label: 'Wireframe' },
  { kbd: 'H', label: 'Hide Hints' },
];

const GAMEPAD_HUD_HINTS: readonly { kbd: string; label: string }[] = [
  { kbd: 'L Stick', label: 'Move' },
  { kbd: 'R Stick', label: 'Look' },
  { kbd: 'L3 / RT', label: 'Sprint (Toggle)' },
  { kbd: 'A', label: 'Jump' },
  { kbd: 'X', label: 'Pick Up / Throw' },
  { kbd: 'LB / RB', label: 'Zoom' },
  { kbd: 'Y', label: 'Hide Hints' },
];

function deriveInteractButtonLabel(promptText: string | undefined): string {
  if (!promptText) return 'Enter';
  if (/Throw/i.test(promptText)) return 'Throw';
  if (/Pick Up/i.test(promptText)) return 'Pick Up';
  if (/Open/i.test(promptText)) return 'Open';
  if (/Close/i.test(promptText)) return 'Close';
  return 'Enter';
}

export function GameHud({
  beaconsCollected,
  beaconsTotal,
  interactPrompt,
  pointerLocked,
  inputMode,
  gamepadConnected,
  isMobileTouch,
  muted,
  showControlsHint,
  onToggleMute,
  onToggleDebug,
  onPause,
  touchActions,
}: GameHudProps): JSX.Element {
  const showMobileControls = Boolean(isMobileTouch && inputMode !== 'gamepad' && touchActions);
  const [sprintToggled, setSprintToggled] = useState(false);

  useEffect(() => {
    if (!showMobileControls) {
      setSprintToggled(false);
      touchActions?.onSprintChange(false);
    }
  }, [showMobileControls, touchActions]);

  useEffect(() => {
    return () => {
      touchActions?.onSprintChange(false);
    };
  }, [touchActions]);

  const handleSprintToggle = (): void => {
    const next = !sprintToggled;
    setSprintToggled(next);
    touchActions?.onSprintChange(next);
  };

  const promptText = interactPrompt?.trim();
  let displayPrompt = promptText;
  if (promptText && inputMode === 'gamepad') {
    displayPrompt = promptText
      .replace(/^Press E\s*·\s*/i, 'Press X · ')
      .replace(/\s*·\s*Q Drop$/i, ' · B Drop');
  } else if (promptText && showMobileControls) {
    displayPrompt = promptText.replace(/^Press E\s*·\s*/i, 'Tap · ').replace(/\s*·\s*Q Drop$/i, '');
  }
  const interactLabel = deriveInteractButtonLabel(promptText);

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
    <section
      class={showMobileControls ? 'hud-layer hud-layer--mobile' : 'hud-layer'}
      aria-label="Game HUD"
    >
      <div class="hud-top">
        <div class="hud-status-group">
          <div class="panel hud-badge">
            <span class="beacon-dot" aria-hidden="true" />
            <span>
              {beaconsCollected} / {beaconsTotal} Landmarks
            </span>
          </div>
          {!showMobileControls ? <div class="panel hud-subhint">{subhint}</div> : null}
        </div>
        <div class="hud-toolbar">
          <button class="btn btn-compact panel" type="button" onClick={onToggleMute}>
            {showMobileControls
              ? muted
                ? 'Muted'
                : 'Sound'
              : muted
                ? 'Sound: Muted'
                : 'Sound: On'}
          </button>
          {!showMobileControls ? (
            <button class="btn btn-compact panel" type="button" onClick={onToggleDebug}>
              {inputMode === 'gamepad' ? 'Debug (Back)' : 'Debug (F3)'}
            </button>
          ) : null}
          <button class="btn btn-compact panel" type="button" onClick={onPause}>
            {showMobileControls
              ? 'Pause'
              : inputMode === 'gamepad'
                ? 'Pause (Start)'
                : 'Pause (Esc)'}
          </button>
        </div>
      </div>

      {showMobileControls && touchActions ? (
        <MobileTouchControls
          hasInteractPrompt={Boolean(displayPrompt)}
          interactLabel={interactLabel}
          sprintActive={sprintToggled}
          onMove={touchActions.onMove}
          onJumpChange={touchActions.onJumpChange}
          onSprintToggle={handleSprintToggle}
          onInteract={touchActions.onInteract}
        />
      ) : null}

      <div class="hud-bottom">
        {displayPrompt ? (
          showMobileControls && touchActions ? (
            <button
              class="hud-interact-prompt hud-interact-prompt--touch"
              type="button"
              aria-live="polite"
              onClick={touchActions.onInteract}
            >
              {displayPrompt}
            </button>
          ) : (
            <div class="hud-interact-prompt" role="status">
              {displayPrompt}
            </div>
          )
        ) : null}
        {!showMobileControls && showControlsHint ? (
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
