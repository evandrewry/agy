import type { GameEvents } from '@/types/events';
import type { GameState } from '@/types/game';
import type { EventBus } from './EventBus';

export class GameStateManager {
  private currentState: GameState;
  private readonly eventBus?: EventBus<GameEvents>;

  constructor(initialState: GameState = 'boot', eventBus?: EventBus<GameEvents>) {
    this.currentState = initialState;
    this.eventBus = eventBus;
  }

  get state(): GameState {
    return this.currentState;
  }

  get isPlaying(): boolean {
    return this.currentState === 'playing';
  }

  get isPaused(): boolean {
    return this.currentState === 'paused';
  }

  get isMenu(): boolean {
    return this.currentState === 'menu';
  }

  setState(next: GameState): boolean {
    if (next === this.currentState) {
      return false;
    }
    const previous = this.currentState;
    this.currentState = next;
    this.eventBus?.emit('game:stateChanged', { previous, current: next });
    return true;
  }

  togglePause(): boolean {
    if (this.currentState === 'playing') {
      return this.setState('paused');
    }
    if (this.currentState === 'paused') {
      return this.setState('playing');
    }
    return false;
  }
}
