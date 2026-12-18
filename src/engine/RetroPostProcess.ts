import * as THREE from 'three';

export interface RetroPostOptions {
  retroResolution: boolean;
  retroDither: boolean;
}

const RETRO_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const RETRO_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D tDiffuse;
  uniform vec2 uResolution;
  uniform float uExposure;
  uniform float uDitherEnabled;

  varying vec2 vUv;

  vec3 acesFilmicToneMap(vec3 x) {
    float a = 2.51;
    float b = 0.03;
    float c = 2.43;
    float d = 0.59;
    float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  float bayer4x4(vec2 pos) {
    int x = int(mod(pos.x, 4.0));
    int y = int(mod(pos.y, 4.0));
    int index = x + y * 4;
    if (index == 0) return 0.0 / 16.0;
    if (index == 1) return 8.0 / 16.0;
    if (index == 2) return 2.0 / 16.0;
    if (index == 3) return 10.0 / 16.0;
    if (index == 4) return 12.0 / 16.0;
    if (index == 5) return 4.0 / 16.0;
    if (index == 6) return 14.0 / 16.0;
    if (index == 7) return 6.0 / 16.0;
    if (index == 8) return 3.0 / 16.0;
    if (index == 9) return 11.0 / 16.0;
    if (index == 10) return 1.0 / 16.0;
    if (index == 11) return 9.0 / 16.0;
    if (index == 12) return 15.0 / 16.0;
    if (index == 13) return 7.0 / 16.0;
    if (index == 14) return 13.0 / 16.0;
    return 5.0 / 16.0;
  }

  void main() {
    vec3 col = texture2D(tDiffuse, vUv).rgb * uExposure;
    col = acesFilmicToneMap(col);

    // Subtle Queen's Domain-inspired dusk split-tone: indigo shadow & warm amber sheen
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 shadowTint = vec3(0.95, 0.94, 1.08);
    vec3 highlightTint = vec3(1.05, 1.00, 0.92);
    col *= mix(shadowTint, highlightTint, smoothstep(0.12, 0.85, luma));

    // Gentle atmospheric vignette
    vec2 centered = vUv - 0.5;
    float vignette = 1.0 - dot(centered, centered) * 0.28;
    col *= clamp(vignette, 0.72, 1.0);

    // Convert linear scene output to perceptual sRGB before ordered Bayer dithering
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));

    if (uDitherEnabled > 0.5) {
      vec2 pixelCoord = floor(vUv * uResolution);
      float threshold = bayer4x4(pixelCoord) - 0.5;
      float steps = 32.0;
      col = floor(col * steps + threshold + 0.5) / steps;
    }

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

export class RetroPostProcess {
  private readonly renderTarget: THREE.WebGLRenderTarget;
  private readonly quadScene = new THREE.Scene();
  private readonly quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly quadGeometry = new THREE.PlaneGeometry(2, 2);
  private readonly material: THREE.ShaderMaterial;

  private options: RetroPostOptions = {
    retroResolution: true,
    retroDither: true,
  };
  private viewportWidth = 1280;
  private viewportHeight = 720;
  private pixelRatio = 1;

  constructor(webgl: THREE.WebGLRenderer) {
    const supportsHalfFloat =
      webgl.extensions.has('EXT_color_buffer_half_float') ||
      webgl.extensions.has('EXT_color_buffer_float');

    this.renderTarget = new THREE.WebGLRenderTarget(640, 360, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      format: THREE.RGBAFormat,
      type: supportsHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType,
      generateMipmaps: false,
      depthBuffer: true,
    });

    this.material = new THREE.ShaderMaterial({
      vertexShader: RETRO_VERTEX_SHADER,
      fragmentShader: RETRO_FRAGMENT_SHADER,
      uniforms: {
        tDiffuse: { value: this.renderTarget.texture },
        uResolution: { value: new THREE.Vector2(640, 360) },
        uExposure: { value: 1.08 },
        uDitherEnabled: { value: 1.0 },
      },
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });

    const quadMesh = new THREE.Mesh(this.quadGeometry, this.material);
    quadMesh.frustumCulled = false;
    this.quadScene.add(quadMesh);
  }

  setOptions(options: RetroPostOptions): void {
    const resolutionChanged = this.options.retroResolution !== options.retroResolution;
    this.options = { ...options };
    this.material.uniforms.uDitherEnabled.value = options.retroDither ? 1.0 : 0.0;
    if (resolutionChanged) {
      this.applyTargetSize();
    }
  }

  resize(width: number, height: number, pixelRatio = 1): void {
    this.viewportWidth = Math.max(1, width);
    this.viewportHeight = Math.max(1, height);
    this.pixelRatio = Math.max(1, pixelRatio);
    this.applyTargetSize();
  }

  render(webgl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera): void {
    const prevTarget = webgl.getRenderTarget();
    webgl.setRenderTarget(this.renderTarget);
    webgl.clear(true, true, true);
    webgl.render(scene, camera);

    webgl.setRenderTarget(prevTarget);
    webgl.render(this.quadScene, this.quadCamera);
  }

  dispose(): void {
    this.renderTarget.dispose();
    this.quadGeometry.dispose();
    this.material.dispose();
  }

  private applyTargetSize(): void {
    let targetW: number;
    let targetH: number;

    if (this.options.retroResolution) {
      targetH = Math.min(this.viewportHeight, 360);
      const aspect = this.viewportWidth / Math.max(1, this.viewportHeight);
      targetW = Math.min(this.viewportWidth, Math.max(320, Math.round(aspect * targetH)));
    } else {
      targetW = Math.max(1, Math.round(this.viewportWidth * this.pixelRatio));
      targetH = Math.max(1, Math.round(this.viewportHeight * this.pixelRatio));
    }

    if (this.renderTarget.width !== targetW || this.renderTarget.height !== targetH) {
      this.renderTarget.setSize(targetW, targetH);
    }
    this.material.uniforms.uResolution.value.set(targetW, targetH);
  }
}
