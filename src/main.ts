import '@/styles/main.css';
import { GameApp } from '@/engine/GameApp';

declare global {
  interface Window {
    __GAME__?: GameApp;
  }
}

function dismissBootLoader(bootLoader: HTMLElement | null): void {
  if (!bootLoader) return;
  bootLoader.classList.add('is-fading');
  window.setTimeout(() => {
    bootLoader.remove();
  }, 260);
}

async function bootstrap(): Promise<void> {
  const container = document.getElementById('app');
  const canvas = document.getElementById('game-canvas');
  const uiRoot = document.getElementById('ui-root');
  const bootLoader = document.getElementById('boot-loader');
  const bootStatus = document.getElementById('boot-status');

  if (
    !(container instanceof HTMLElement) ||
    !(canvas instanceof HTMLCanvasElement) ||
    !(uiRoot instanceof HTMLElement)
  ) {
    throw new Error('Missing required DOM mount elements (#app, #game-canvas, #ui-root).');
  }

  const setBootStatus = (message: string): void => {
    if (bootStatus) {
      bootStatus.textContent = message;
    }
  };

  let bootComplete = false;
  const onBootUnhandledRejection = (event: PromiseRejectionEvent): void => {
    if (bootComplete) return;
    console.error('Unhandled error during game boot:', event.reason);
    bootLoader?.remove();
    GameApp.showBootstrapError(uiRoot, event.reason);
  };
  window.addEventListener('unhandledrejection', onBootUnhandledRejection);

  try {
    const app = new GameApp({ container, canvas, uiRoot });
    if (import.meta.env.DEV) {
      window.__GAME__ = app;
    }
    await app.init(setBootStatus);
    bootComplete = true;
    dismissBootLoader(bootLoader);
  } catch (err) {
    bootComplete = true;
    console.error('Failed to bootstrap 3D game:', err);
    bootLoader?.remove();
    GameApp.showBootstrapError(uiRoot, err);
  } finally {
    window.removeEventListener('unhandledrejection', onBootUnhandledRejection);
  }
}

void bootstrap();
