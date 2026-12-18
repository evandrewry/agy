import * as THREE from 'three';
import { RetroPostProcess, type RetroPostOptions } from '@/engine/RetroPostProcess';
import type { RenderStats, ShadowQuality } from '@/types/game';

export class WebGLUnavailableError extends Error {
  constructor(message = 'WebGL2 rendering context could not be initialized.') {
    super(message);
    this.name = 'WebGLUnavailableError';
  }
}

export function getShadowMapResolution(quality: ShadowQuality): number {
  switch (quality) {
    case 'low':
      return 1024;
    case 'medium':
      return 2048;
    case 'high':
      return 4096;
    case 'off':
    default:
      return 0;
  }
}

export interface RendererContextLifecycle {
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

export class Renderer {
  readonly webgl: THREE.WebGLRenderer;
  private readonly canvas: HTMLCanvasElement;
  private readonly container: HTMLElement;
  private readonly postProcess: RetroPostProcess;
  private readonly resizeObserver: ResizeObserver | null = null;
  private readonly onResizeCallback?: (width: number, height: number) => void;
  private readonly onContextLostCallback?: () => void;
  private readonly onContextRestoredCallback?: () => void;
  private shadowQuality: ShadowQuality = 'medium';
  private shadowsForceDisabled = false;

  constructor(
    canvas: HTMLCanvasElement,
    container: HTMLElement,
    onResize?: (width: number, height: number) => void,
    lifecycle?: RendererContextLifecycle,
  ) {
    this.canvas = canvas;
    this.container = container;
    this.onResizeCallback = onResize;
    this.onContextLostCallback = lifecycle?.onContextLost;
    this.onContextRestoredCallback = lifecycle?.onContextRestored;

    if (!this.supportsWebGL2(canvas)) {
      throw new WebGLUnavailableError(
        'Your browser or environment does not support WebGL2, which is required to render the 3D scene.',
      );
    }

    try {
      this.webgl = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      throw new WebGLUnavailableError(
        err instanceof Error ? err.message : 'Failed to create WebGLRenderer.',
      );
    }

    this.webgl.outputColorSpace = THREE.SRGBColorSpace;
    this.webgl.toneMapping = THREE.NoToneMapping;
    this.webgl.shadowMap.type = THREE.PCFShadowMap;
    this.webgl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    this.postProcess = new RetroPostProcess(this.webgl);
    this.applyShadowState();
    this.resize();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.container);
    }
    window.addEventListener('resize', this.handleWindowResize);
    this.canvas.addEventListener('webglcontextlost', this.handleContextLost);
    this.canvas.addEventListener('webglcontextrestored', this.handleContextRestored);
  }

  get shadowsEnabled(): boolean {
    return !this.shadowsForceDisabled && this.shadowQuality !== 'off';
  }

  setShadowQuality(quality: ShadowQuality): void {
    this.shadowQuality = quality;
    this.applyShadowState();
  }

  setShadowsEnabled(enabled: boolean): void {
    this.shadowsForceDisabled = !enabled;
    this.applyShadowState();
  }

  setRetroMode(options: RetroPostOptions): void {
    this.postProcess.setOptions(options);
  }

  render(scene: THREE.Scene, camera: THREE.Camera): void {
    this.postProcess.render(this.webgl, scene, camera);
  }

  resize(): void {
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.webgl.setPixelRatio(pixelRatio);
    this.webgl.setSize(width, height, false);
    this.postProcess.resize(width, height, pixelRatio);
    this.onResizeCallback?.(width, height);
  }

  getRenderStats(): RenderStats {
    const { render, memory } = this.webgl.info;
    return {
      drawCalls: render.calls,
      triangles: render.triangles,
      geometries: memory.geometries,
      textures: memory.textures,
    };
  }

  dispose(): void {
    window.removeEventListener('resize', this.handleWindowResize);
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.resizeObserver?.disconnect();
    this.postProcess.dispose();
    this.webgl.dispose();
  }

  private readonly handleWindowResize = (): void => {
    this.resize();
  };

  private readonly handleContextLost = (event: Event): void => {
    event.preventDefault();
    this.onContextLostCallback?.();
  };

  private readonly handleContextRestored = (): void => {
    this.applyShadowState();
    this.resize();
    this.onContextRestoredCallback?.();
  };

  private applyShadowState(): void {
    this.webgl.shadowMap.enabled = !this.shadowsForceDisabled && this.shadowQuality !== 'off';
    this.webgl.shadowMap.needsUpdate = true;
  }

  private supportsWebGL2(canvas: HTMLCanvasElement): boolean {
    try {
      const ctx = canvas.getContext('webgl2', {
        antialias: false,
        powerPreference: 'high-performance',
      });
      return ctx !== null;
    } catch {
      return false;
    }
  }
}
