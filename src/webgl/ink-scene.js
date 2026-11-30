/**
 * InkScene — the site's WebGL backdrop.
 *
 * One particle system with two formations:
 *   • a flowing ribbon of "silk" dust (hero, contact)
 *   • a Chinese character condensed out of that dust (expertise section)
 *
 * All motion happens in the vertex shader; JavaScript only tweens a handful of
 * uniforms, so the scene stays cheap even with tens of thousands of points.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from 'three';
import { gsap } from 'gsap';
import vertexShader from './shaders/particles.vert.glsl?raw';
import fragmentShader from './shaders/particles.frag.glsl?raw';
import { sampleGlyph } from './glyph-sampler.js';
import { lerp } from '../utils/dom.js';

const CAMERA_FOV = 35;
const CAMERA_DISTANCE = 10;
const REFERENCE_HEIGHT = 900;
/** Share of particles that can join a character; the rest stay ambient. */
const GLYPH_SHARE = 0.68;
/** Share of ribbon particles scattered wide as loose dust. */
const DUST_SHARE = 0.14;

/**
 * Quality ladder for slow devices. If the scene cannot hold roughly 30 fps it
 * steps down: first the pixel ratio, then the number of particles drawn.
 */
const QUALITY_STEPS = [
  { pixelRatio: Infinity, share: 1 },
  { pixelRatio: 1, share: 1 },
  { pixelRatio: 1, share: 0.55 },
  { pixelRatio: 1, share: 0.3 },
];
const SLOW_FRAME_MS = 34;
const SAMPLE_FRAMES = 40;
const BASE_POINT_SIZE = 2.6;

const PALETTE = {
  paper: '#f3ecdd',
  gold: '#d9b36a',
  vermilion: '#e8492e',
};

export class InkScene {
  #renderer;
  #scene = new Scene();
  #camera = new PerspectiveCamera(CAMERA_FOV, 1, 0.1, 100);
  #geometry = new BufferGeometry();
  #material;
  #points;
  #count;
  #glyphs = new Map();
  #currentGlyph = null;
  #running = false;
  #frame = 0;
  #startTime = performance.now();
  #view = { width: 1, height: 1 };
  #pointer = { x: 0, y: 0, targetX: 0, targetY: 0, tiltX: 0, tiltY: 0 };
  #quality = { level: 0, frames: 0, elapsed: 0, last: 0 };
  /** Layouts are stored as viewport fractions and resolved on resize. */
  #layout = {
    glyph: { x: 0, y: 0, scale: 0.6 },
    ribbon: { x: 0, y: 0, tilt: -0.2, amp: 0.11, width: 0.15 },
  };

  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ count?: number, maxPixelRatio?: number, pointer?: boolean }} [options]
   */
  constructor(canvas, { count = 32000, maxPixelRatio = 2, pointer = true } = {}) {
    this.canvas = canvas;
    this.#count = count;
    this.maxPixelRatio = maxPixelRatio;

    this.#renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });
    this.#renderer.setClearColor(0x000000, 0);
    this.#camera.position.z = CAMERA_DISTANCE;

    this.#buildGeometry();
    this.#material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: 1 },
        uViewport: { value: 1 },
        uSize: { value: BASE_POINT_SIZE },
        uOpacity: { value: 1 },
        uGlyph: { value: 0 },
        uMorph: { value: 1 },
        uGlyphScale: { value: 1 },
        uGlyphOffset: { value: new Vector2() },
        uRibbonSpan: { value: 10 },
        uRibbonAmp: { value: 0.6 },
        uRibbonWidth: { value: 0.9 },
        uRibbonTilt: { value: -0.2 },
        uRibbonOffset: { value: new Vector2() },
        uPointer: { value: new Vector2(99, 99) },
        uPointerForce: { value: pointer ? 0.42 : 0 },
        uColorPaper: { value: new Color(PALETTE.paper) },
        uColorGold: { value: new Color(PALETTE.gold) },
        uColorVermilion: { value: new Color(PALETTE.vermilion) },
      },
    });

    this.#points = new Points(this.#geometry, this.#material);
    this.#points.frustumCulled = false;
    this.#scene.add(this.#points);

    this.resize();
    window.addEventListener('resize', this.resize);
    if (pointer) window.addEventListener('pointermove', this.#onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', this.#onVisibilityChange);
  }

  get uniforms() {
    return this.#material.uniforms;
  }

  #buildGeometry() {
    const count = this.#count;
    const ribbon = new Float32Array(count * 2);
    const random = new Float32Array(count * 4);
    const role = new Float32Array(count);

    for (let i = 0; i < count; i += 1) {
      const isDust = Math.random() < DUST_SHARE;
      // Across-ribbon coordinate: a soft bell curve, or a wide scatter for dust.
      const across = isDust
        ? (Math.random() * 2 - 1) * 5
        : (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
      ribbon[i * 2] = Math.random();
      ribbon[i * 2 + 1] = across;
      random[i * 4] = Math.random();
      random[i * 4 + 1] = Math.random();
      random[i * 4 + 2] = Math.random();
      random[i * 4 + 3] = Math.random();
      role[i] = Math.random() < GLYPH_SHARE ? 1 : 0;
    }

    // Three.js needs a `position` attribute to know how many vertices to draw.
    this.#geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
    this.#geometry.setAttribute('aGlyphFrom', new BufferAttribute(new Float32Array(count * 3), 3));
    this.#geometry.setAttribute('aGlyphTo', new BufferAttribute(new Float32Array(count * 3), 3));
    this.#geometry.setAttribute('aRibbon', new BufferAttribute(ribbon, 2));
    this.#geometry.setAttribute('aRandom', new BufferAttribute(random, 4));
    this.#geometry.setAttribute('aRole', new BufferAttribute(role, 1));
  }

  /** Rasterises and caches the given characters ahead of time. */
  async prepareGlyphs(chars) {
    await Promise.all(
      chars.map(async (char) => {
        if (!this.#glyphs.has(char)) this.#glyphs.set(char, await sampleGlyph(char, this.#count));
      }),
    );
  }

  /** Condenses the particles into `char` (which must have been prepared). */
  showGlyph(char) {
    const target = this.#glyphs.get(char);
    if (!target || char === this.#currentGlyph) return;

    const { uGlyph, uMorph } = this.uniforms;
    const from = this.#geometry.getAttribute('aGlyphFrom');
    const to = this.#geometry.getAttribute('aGlyphTo');
    const previous = this.#currentGlyph ? this.#glyphs.get(this.#currentGlyph) : null;

    gsap.killTweensOf(uMorph);
    if (previous && uGlyph.value > 0.2) {
      // Already showing a character: morph from it into the next one.
      from.array.set(previous);
      to.array.set(target);
      uMorph.value = 0;
      gsap.to(uMorph, { value: 1, duration: 1.5, ease: 'power2.inOut' });
    } else {
      from.array.set(target);
      to.array.set(target);
      uMorph.value = 1;
    }
    from.needsUpdate = true;
    to.needsUpdate = true;
    this.#currentGlyph = char;

    gsap.to(uGlyph, { value: 1, duration: 1.9, ease: 'power2.inOut', overwrite: true });
  }

  /** Releases the particles back into the ribbon. */
  showRibbon() {
    this.#currentGlyph = null;
    gsap.to(this.uniforms.uGlyph, {
      value: 0,
      duration: 1.7,
      ease: 'power2.inOut',
      overwrite: true,
    });
  }

  /** @param {{ x?: number, y?: number, scale?: number }} layout viewport fractions */
  setGlyphLayout(layout, { immediate = false } = {}) {
    this.#tweenLayout(this.#layout.glyph, layout, immediate);
  }

  /** @param {{ x?: number, y?: number, tilt?: number, amp?: number, width?: number }} layout */
  setRibbonLayout(layout, { immediate = false } = {}) {
    this.#tweenLayout(this.#layout.ribbon, layout, immediate);
  }

  #tweenLayout(target, values, immediate) {
    if (immediate) {
      Object.assign(target, values);
      this.#applyLayout();
      return;
    }
    gsap.to(target, {
      ...values,
      duration: 1.6,
      ease: 'power3.inOut',
      overwrite: true,
      onUpdate: () => this.#applyLayout(),
    });
  }

  #applyLayout() {
    const { width, height } = this.#view;
    const { glyph, ribbon } = this.#layout;
    const u = this.uniforms;
    u.uGlyphOffset.value.set(glyph.x * width, glyph.y * height);
    u.uGlyphScale.value = glyph.scale * Math.min(height, width * 1.15);
    u.uRibbonOffset.value.set(ribbon.x * width, ribbon.y * height);
    u.uRibbonTilt.value = ribbon.tilt;
    u.uRibbonAmp.value = ribbon.amp * height;
    u.uRibbonWidth.value = ribbon.width * height;
    u.uRibbonSpan.value = Math.max(width * 1.7, height * 1.7);
  }

  resize = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      this.maxPixelRatio,
      QUALITY_STEPS[this.#quality.level].pixelRatio,
    );

    this.#renderer.setPixelRatio(pixelRatio);
    this.#renderer.setSize(width, height, false);
    this.#camera.aspect = width / height;
    this.#camera.updateProjectionMatrix();

    const viewHeight = 2 * Math.tan((CAMERA_FOV * Math.PI) / 360) * CAMERA_DISTANCE;
    this.#view = { width: viewHeight * this.#camera.aspect, height: viewHeight };
    this.uniforms.uPixelRatio.value = pixelRatio;
    this.uniforms.uViewport.value = height / REFERENCE_HEIGHT;
    this.#applyLayout();
    if (!this.#running) this.#render();
  };

  #onPointerMove = (event) => {
    this.#pointer.targetX = event.clientX / window.innerWidth - 0.5;
    this.#pointer.targetY = 0.5 - event.clientY / window.innerHeight;
  };

  #onVisibilityChange = () => {
    if (document.hidden) cancelAnimationFrame(this.#frame);
    else if (this.#running) this.#loop();
  };

  /** Starts or stops the render loop (stopped while the canvas is covered). */
  setRunning(running) {
    if (running === this.#running) return;
    this.#running = running;
    cancelAnimationFrame(this.#frame);
    this.#quality.last = 0;
    if (running) this.#loop();
  }

  #loop = () => {
    this.#measure();
    this.#render();
    this.#frame = requestAnimationFrame(this.#loop);
  };

  /** Samples frame times and steps the quality down when the device struggles. */
  #measure() {
    const quality = this.#quality;
    const now = performance.now();
    const delta = now - quality.last;
    quality.last = now;
    // Ignore the first frame and pauses (tab switches, the loop being stopped).
    if (delta <= 0 || delta > 250) return;

    quality.frames += 1;
    quality.elapsed += delta;
    if (quality.frames < SAMPLE_FRAMES) return;

    const average = quality.elapsed / quality.frames;
    quality.frames = 0;
    quality.elapsed = 0;
    if (average < SLOW_FRAME_MS || quality.level >= QUALITY_STEPS.length - 1) return;

    quality.level += 1;
    const { share } = QUALITY_STEPS[quality.level];
    this.#geometry.setDrawRange(0, Math.floor(this.#count * share));
    // Fewer particles, each slightly larger, keeps the overall density.
    this.uniforms.uSize.value = BASE_POINT_SIZE * (1 + (1 - share) * 0.6);
    this.resize();
  }

  #render() {
    const pointer = this.#pointer;
    pointer.x = lerp(pointer.x, pointer.targetX, 0.08);
    pointer.y = lerp(pointer.y, pointer.targetY, 0.08);
    pointer.tiltX = lerp(pointer.tiltX, pointer.targetX, 0.03);
    pointer.tiltY = lerp(pointer.tiltY, pointer.targetY, 0.03);

    this.uniforms.uTime.value = (performance.now() - this.#startTime) / 1000;
    this.uniforms.uPointer.value.set(pointer.x * this.#view.width, pointer.y * this.#view.height);
    this.#points.rotation.y = pointer.tiltX * 0.16;
    this.#points.rotation.x = -pointer.tiltY * 0.1;
    this.#renderer.render(this.#scene, this.#camera);
  }

  dispose() {
    this.setRunning(false);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.#onPointerMove);
    document.removeEventListener('visibilitychange', this.#onVisibilityChange);
    this.#geometry.dispose();
    this.#material.dispose();
    this.#renderer.dispose();
  }
}
