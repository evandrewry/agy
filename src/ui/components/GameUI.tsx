import type { JSX } from 'preact';
import type { GameSettings } from '@/types/settings';
import type { UIActions, UIViewState } from '@/ui/types';
import { DebugInspector } from './DebugInspector';
import { ErrorOverlay } from './ErrorOverlay';
import { GameHud } from './GameHud';
import { PauseModal } from './PauseModal';
import { TitleOverlay } from './TitleOverlay';
import { ToastStack } from './ToastStack';

interface GameUIProps {
  state: UIViewState;
  actions: UIActions;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onResetSettings: () => void;
}

export function GameUI({
  state,
  actions,
  onUpdateSettings,
  onResetSettings,
}: GameUIProps): JSX.Element {
  if (state.fatalError !== null) {
    return (
      <>
        <ErrorOverlay title="3D Graphics Unavailable" message={state.fatalError} />
        <ToastStack toasts={state.toasts} />
      </>
    );
  }

  return (
    <>
      {state.gameState === 'menu' ? (
        <TitleOverlay
          muted={state.settings.muted}
          inputMode={state.inputMode}
          gamepadConnected={state.gamepadConnected}
          isMobileTouch={state.isMobileTouch}
          onPlay={actions.onPlay}
          onToggleMute={actions.onToggleMute}
        />
      ) : null}

      {state.gameState === 'playing' ? (
        <GameHud
          beaconsCollected={state.beaconsCollected}
          beaconsTotal={state.beaconsTotal}
          interactPrompt={state.interactPrompt}
          pointerLocked={state.pointerLocked}
          inputMode={state.inputMode}
          gamepadConnected={state.gamepadConnected}
          isMobileTouch={state.isMobileTouch}
          muted={state.settings.muted}
          showControlsHint={state.settings.showControlsHint}
          onToggleMute={actions.onToggleMute}
          onToggleDebug={actions.onToggleDebug}
          onPause={actions.onPause}
          touchActions={actions.touch}
        />
      ) : null}

      {state.gameState === 'paused' ? (
        <PauseModal
          settings={state.settings}
          onResume={actions.onResume}
          onRespawn={actions.onRespawn}
          onReturnToMenu={actions.onReturnToMenu}
          onUpdateSettings={onUpdateSettings}
          onResetSettings={onResetSettings}
        />
      ) : null}

      <DebugInspector
        visible={state.debugVisible}
        snapshot={state.debugSnapshot}
        actions={actions.debug}
      />

      <ToastStack toasts={state.toasts} />
    </>
  );
}
