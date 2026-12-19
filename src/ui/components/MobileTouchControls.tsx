import type { JSX } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

export interface MobileTouchControlsProps {
  hasInteractPrompt: boolean;
  interactLabel?: string;
  sprintActive: boolean;
  onMove: (x: number, y: number) => void;
  onJumpChange: (pressed: boolean) => void;
  onSprintToggle: () => void;
  onInteract: () => void;
}

const MAX_KNOB_RADIUS_PX = 42;

export function MobileTouchControls({
  hasInteractPrompt,
  interactLabel = 'Enter',
  sprintActive,
  onMove,
  onJumpChange,
  onSprintToggle,
  onInteract,
}: MobileTouchControlsProps): JSX.Element {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLDivElement | null>(null);
  const movePointerIdRef = useRef<number | null>(null);
  const jumpPointerIdRef = useRef<number | null>(null);

  const onMoveRef = useRef(onMove);
  const onJumpChangeRef = useRef(onJumpChange);
  onMoveRef.current = onMove;
  onJumpChangeRef.current = onJumpChange;

  const setKnobOffset = (dx: number, dy: number): void => {
    const knob = knobRef.current;
    if (knob) {
      knob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    }
  };

  const resetStick = (): void => {
    movePointerIdRef.current = null;
    setKnobOffset(0, 0);
    onMoveRef.current(0, 0);
  };

  const updateStickFromPoint = (clientX: number, clientY: number): void => {
    const ring = ringRef.current;
    if (!ring) return;
    const rect = ring.getBoundingClientRect();
    const centerX = rect.left + rect.width * 0.5;
    const centerY = rect.top + rect.height * 0.5;

    let dx = clientX - centerX;
    let dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_KNOB_RADIUS_PX && dist > 0) {
      const scale = MAX_KNOB_RADIUS_PX / dist;
      dx *= scale;
      dy *= scale;
    }

    setKnobOffset(dx, dy);
    // Screen +Y points down, whereas game forward move vector +Y points forward/up.
    onMoveRef.current(dx / MAX_KNOB_RADIUS_PX, -dy / MAX_KNOB_RADIUS_PX);
  };

  useEffect(() => {
    return () => {
      onMoveRef.current(0, 0);
      onJumpChangeRef.current(false);
    };
  }, []);

  const handleStickPointerDown = (event: PointerEvent): void => {
    if (movePointerIdRef.current !== null && movePointerIdRef.current !== event.pointerId) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    movePointerIdRef.current = event.pointerId;
    const target = event.currentTarget as HTMLElement | null;
    try {
      target?.setPointerCapture?.(event.pointerId);
    } catch {
      // Ignore synthetic pointer capture errors.
    }
    updateStickFromPoint(event.clientX, event.clientY);
  };

  const handleStickPointerMove = (event: PointerEvent): void => {
    if (movePointerIdRef.current !== event.pointerId) return;
    event.preventDefault();
    event.stopPropagation();
    updateStickFromPoint(event.clientX, event.clientY);
  };

  const handleStickPointerEnd = (event: PointerEvent): void => {
    if (movePointerIdRef.current !== event.pointerId) return;
    event.preventDefault();
    event.stopPropagation();
    resetStick();
  };

  const handleJumpPointerDown = (event: PointerEvent): void => {
    event.preventDefault();
    event.stopPropagation();
    jumpPointerIdRef.current = event.pointerId;
    const target = event.currentTarget as HTMLElement | null;
    try {
      target?.setPointerCapture?.(event.pointerId);
    } catch {
      // Ignore synthetic pointer capture errors.
    }
    onJumpChangeRef.current(true);
  };

  const handleJumpPointerEnd = (event: PointerEvent): void => {
    if (jumpPointerIdRef.current !== null && jumpPointerIdRef.current !== event.pointerId) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    jumpPointerIdRef.current = null;
    onJumpChangeRef.current(false);
  };

  const handleSprintPointerDown = (event: PointerEvent): void => {
    event.preventDefault();
    event.stopPropagation();
    onSprintToggle();
  };

  const handleInteractPointerDown = (event: PointerEvent): void => {
    event.preventDefault();
    event.stopPropagation();
    onInteract();
  };

  return (
    <div class="mobile-touch-controls" aria-label="Touch controls">
      <div
        class="touch-joystick"
        role="application"
        aria-label="Movement joystick"
        onPointerDown={handleStickPointerDown}
        onPointerMove={handleStickPointerMove}
        onPointerUp={handleStickPointerEnd}
        onPointerCancel={handleStickPointerEnd}
        onLostPointerCapture={handleStickPointerEnd}
      >
        <div class="touch-joystick-ring" ref={ringRef}>
          <div class="touch-joystick-knob" ref={knobRef} />
        </div>
      </div>

      <div class="touch-actions">
        {hasInteractPrompt ? (
          <button
            class="touch-btn touch-btn--interact"
            type="button"
            aria-label={interactLabel}
            onPointerDown={handleInteractPointerDown}
          >
            {interactLabel}
          </button>
        ) : null}

        <button
          class={
            sprintActive ? 'touch-btn touch-btn--sprint is-active' : 'touch-btn touch-btn--sprint'
          }
          type="button"
          aria-label="Toggle sprint"
          aria-pressed={sprintActive}
          onPointerDown={handleSprintPointerDown}
        >
          Run
        </button>

        <button
          class="touch-btn touch-btn--jump"
          type="button"
          aria-label="Jump"
          onPointerDown={handleJumpPointerDown}
          onPointerUp={handleJumpPointerEnd}
          onPointerCancel={handleJumpPointerEnd}
          onLostPointerCapture={handleJumpPointerEnd}
        >
          Jump
        </button>
      </div>
    </div>
  );
}
