const MAX_PHONE_SHORT_SIDE_PX = 640;
const MOBILE_USER_AGENT_PATTERN = /Android|iPhone|iPod|Mobile/i;

export interface DeviceWindowLike {
  readonly innerWidth: number;
  readonly innerHeight: number;
  matchMedia?: (query: string) => {
    readonly matches: boolean;
    addEventListener?: (type: 'change', listener: () => void) => void;
    removeEventListener?: (type: 'change', listener: () => void) => void;
    addListener?: (listener: () => void) => void;
    removeListener?: (listener: () => void) => void;
  };
}

export interface DeviceNavigatorLike {
  readonly maxTouchPoints?: number;
  readonly userAgent?: string;
}

/**
 * Returns true only for phone-sized touch devices (portrait or landscape),
 * keeping desktop browsers and fine-pointer touchscreen laptops completely free
 * of onscreen touch controls.
 */
export function isPhoneTouchDevice(
  win: DeviceWindowLike | undefined = typeof window !== 'undefined' ? window : undefined,
  nav: DeviceNavigatorLike | undefined = typeof navigator !== 'undefined' ? navigator : undefined,
): boolean {
  if (!win || !nav) return false;

  const shortSide = Math.min(win.innerWidth, win.innerHeight);
  if (!Number.isFinite(shortSide) || shortSide <= 0 || shortSide > MAX_PHONE_SHORT_SIDE_PX) {
    return false;
  }

  const coarse = Boolean(win.matchMedia?.('(pointer: coarse)').matches);
  const noHover = Boolean(win.matchMedia?.('(hover: none)').matches);
  if (coarse && noHover) {
    return true;
  }

  const touchPoints = nav.maxTouchPoints ?? 0;
  const userAgent = nav.userAgent ?? '';
  return touchPoints > 0 && MOBILE_USER_AGENT_PATTERN.test(userAgent);
}

/**
 * Subscribes to viewport resize, orientation changes, and pointer/hover media
 * query updates, invoking listener only when phone-touch status changes.
 */
export function subscribePhoneTouchDevice(listener: (isPhone: boolean) => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  let current = isPhoneTouchDevice();
  const evaluate = (): void => {
    const next = isPhoneTouchDevice();
    if (next === current) return;
    current = next;
    listener(next);
  };

  window.addEventListener('resize', evaluate);
  window.addEventListener('orientationchange', evaluate);

  const coarseMq = window.matchMedia?.('(pointer: coarse)');
  const hoverMq = window.matchMedia?.('(hover: none)');

  const bindMq = (mq: MediaQueryList | undefined): (() => void) => {
    if (!mq) return () => {};
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', evaluate);
      return () => mq.removeEventListener('change', evaluate);
    }
    if (typeof mq.addListener === 'function') {
      mq.addListener(evaluate);
      return () => mq.removeListener(evaluate);
    }
    return () => {};
  };

  const unbindCoarse = bindMq(coarseMq);
  const unbindHover = bindMq(hoverMq);

  return () => {
    window.removeEventListener('resize', evaluate);
    window.removeEventListener('orientationchange', evaluate);
    unbindCoarse();
    unbindHover();
  };
}
