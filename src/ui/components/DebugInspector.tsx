import type { JSX } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { DebugSnapshot } from '@/types/game';
import type { DebugActions } from '@/ui/types';

interface DebugInspectorProps {
  visible: boolean;
  snapshot: DebugSnapshot | null;
  actions: DebugActions;
}

type SliderField = 'gravity' | 'timeScale' | 'camDist';

export function DebugInspector({
  visible,
  snapshot,
  actions,
}: DebugInspectorProps): JSX.Element | null {
  const [focusedSlider, setFocusedSlider] = useState<SliderField | null>(null);
  const [gravity, setGravity] = useState<number>(snapshot?.gravityScale ?? 1.0);
  const [timeScale, setTimeScale] = useState<number>(snapshot?.timeScale ?? 1.0);
  const [camDist, setCamDist] = useState<number>(snapshot?.cameraDistance ?? 7.2);

  useEffect(() => {
    if (!snapshot) return;
    if (focusedSlider !== 'gravity') {
      setGravity(snapshot.gravityScale);
    }
    if (focusedSlider !== 'timeScale') {
      setTimeScale(snapshot.timeScale);
    }
    if (focusedSlider !== 'camDist') {
      setCamDist(snapshot.cameraDistance);
    }
  }, [snapshot, focusedSlider]);

  if (!visible) return null;

  const fps = snapshot?.frame.fps ?? 0;
  const frameMs = snapshot ? `${snapshot.frame.frameTimeMs.toFixed(2)} ms` : '0.00 ms';
  const drawCalls = snapshot?.render.drawCalls ?? 0;
  const triangles = snapshot ? snapshot.render.triangles.toLocaleString() : '0';
  const bodies = snapshot?.scene.physicsBodies ?? 0;
  const pos = snapshot?.scene.playerPosition;
  const playerPos = pos
    ? `${pos.x.toFixed(1)}, ${pos.y.toFixed(1)}, ${pos.z.toFixed(1)}`
    : '0, 0, 0';
  const speed = snapshot ? `${snapshot.scene.playerSpeed.toFixed(2)} m/s` : '0.00 m/s';
  const grounded = snapshot?.scene.playerGrounded ? 'Yes' : 'No';
  const pointerLock = snapshot?.pointerLocked ? 'Locked' : 'Unlocked';

  return (
    <aside class="panel debug-panel" aria-label="Engine Debug Inspector">
      <div class="debug-header">
        <div>
          <h2 class="debug-title">Inspector</h2>
          <span class="debug-meta">v{__APP_VERSION__}</span>
        </div>
        <button class="btn btn-compact" type="button" onClick={actions.onClose}>
          Close
        </button>
      </div>

      <dl class="debug-metrics">
        <dt>FPS</dt>
        <dd>{fps}</dd>
        <dt>Frame Time</dt>
        <dd>{frameMs}</dd>
        <dt>Draw Calls</dt>
        <dd>{drawCalls}</dd>
        <dt>Triangles</dt>
        <dd>{triangles}</dd>
        <dt>Physics Bodies</dt>
        <dd>{bodies}</dd>
        <dt>Player Pos</dt>
        <dd>{playerPos}</dd>
        <dt>Speed</dt>
        <dd>{speed}</dd>
        <dt>Grounded</dt>
        <dd>{grounded}</dd>
        <dt>Pointer Lock</dt>
        <dd>{pointerLock}</dd>
        <dt>Music</dt>
        <dd>{snapshot?.musicTrack ?? 'Idle'}</dd>
      </dl>

      <div class="debug-controls">
        <label class="debug-row">
          <span>Physics Wireframe</span>
          <input
            type="checkbox"
            checked={snapshot?.wireframeVisible ?? false}
            onChange={(event) => {
              actions.onToggleWireframe(event.currentTarget.checked);
            }}
          />
        </label>

        <label class="debug-row">
          <span>Shadows</span>
          <input
            type="checkbox"
            checked={snapshot?.shadowsEnabled ?? true}
            onChange={(event) => {
              actions.onToggleShadows(event.currentTarget.checked);
            }}
          />
        </label>

        <label class="debug-row">
          <span>
            Gravity <span class="setting-value">{gravity.toFixed(1)}x</span>
          </span>
          <input
            type="range"
            min={0.2}
            max={2.5}
            step={0.1}
            value={gravity}
            onFocus={() => setFocusedSlider('gravity')}
            onBlur={() => setFocusedSlider((curr) => (curr === 'gravity' ? null : curr))}
            onInput={(event) => {
              const val = Number(event.currentTarget.value);
              setGravity(val);
              actions.onGravityScaleChange(val);
            }}
          />
        </label>

        <label class="debug-row">
          <span>
            Time Scale <span class="setting-value">{timeScale.toFixed(1)}x</span>
          </span>
          <input
            type="range"
            min={0.1}
            max={2.0}
            step={0.1}
            value={timeScale}
            onFocus={() => setFocusedSlider('timeScale')}
            onBlur={() => setFocusedSlider((curr) => (curr === 'timeScale' ? null : curr))}
            onInput={(event) => {
              const val = Number(event.currentTarget.value);
              setTimeScale(val);
              actions.onTimeScaleChange(val);
            }}
          />
        </label>

        <label class="debug-row">
          <span>
            Cam Dist <span class="setting-value">{camDist.toFixed(1)}</span>
          </span>
          <input
            type="range"
            min={3.5}
            max={16}
            step={0.1}
            value={camDist}
            onFocus={() => setFocusedSlider('camDist')}
            onBlur={() => setFocusedSlider((curr) => (curr === 'camDist' ? null : curr))}
            onInput={(event) => {
              const val = Number(event.currentTarget.value);
              setCamDist(val);
              actions.onCameraDistanceChange(val);
            }}
          />
        </label>

        <div class="debug-actions-grid">
          <button class="btn btn-compact" type="button" onClick={actions.onSpawnCrate}>
            + Crate
          </button>
          <button class="btn btn-compact" type="button" onClick={actions.onSpawnSphere}>
            + Sphere
          </button>
          <button class="btn btn-compact" type="button" onClick={actions.onResetPlayer}>
            Reset Player
          </button>
          <button class="btn btn-compact" type="button" onClick={actions.onResetBeacons}>
            Reset Landmarks
          </button>
        </div>
      </div>
    </aside>
  );
}
