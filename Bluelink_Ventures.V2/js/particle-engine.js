/**
 * Bluelink Ventures — Universal Three.js Particle Engine
 * Templates: hearts, flowers, Saturn, fireworks, galaxy, nebula
 */
(function (global) {
  'use strict';

  const PALETTE = {
    navy:   [0.04, 0.18, 0.43],
    white:  [1.0, 1.0, 1.0],
    yellow: [0.96, 0.77, 0.09],
    grey:   [0.55, 0.58, 0.65],
    black:  [0.04, 0.04, 0.06],
  };

  const TEMPLATE_NAMES = ['Galaxy', 'Hearts', 'Flowers', 'Saturn', 'Fireworks', 'Nebula'];

  function randColor(paletteIdx) {
    const sets = [
      [PALETTE.navy, PALETTE.yellow, PALETTE.white],
      [PALETTE.yellow, PALETTE.white, PALETTE.navy],
      [PALETTE.white, PALETTE.yellow, PALETTE.grey],
      [PALETTE.navy, PALETTE.white, PALETTE.yellow],
      [PALETTE.yellow, PALETTE.white, PALETTE.navy],
      [PALETTE.navy, PALETTE.grey, PALETTE.yellow],
    ];
    const s = sets[paletteIdx % 6];
    const r = Math.random();
    const c = r < 0.42 ? s[0] : r < 0.78 ? s[1] : s[2];
    return c;
  }

  function applyColors(cols, COUNT, tmplIdx) {
    for (let i = 0; i < COUNT; i++) {
      const c = randColor(tmplIdx);
      cols[i * 3] = c[0];
      cols[i * 3 + 1] = c[1];
      cols[i * 3 + 2] = c[2];
    }
  }

  /* ── Shape generators ── */

  function galaxy(COUNT, tgt, expand) {
    for (let i = 0; i < COUNT; i++) {
      const t = i / COUNT;
      const angle = t * Math.PI * 14 + (Math.random() - 0.5) * 0.4;
      const r = (0.08 + Math.pow(Math.random(), 0.55) * 0.92) * 48 * expand;
      tgt[i * 3] = Math.cos(angle) * r;
      tgt[i * 3 + 1] = Math.sin(angle) * r * 0.35 + (Math.random() - 0.5) * 4;
      tgt[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
  }

  function hearts(COUNT, tgt, expand) {
    for (let i = 0; i < COUNT; i++) {
      const t = (i / COUNT) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      const jitter = (Math.random() - 0.5) * 2.2;
      tgt[i * 3] = (x + jitter) * expand * 1.1;
      tgt[i * 3 + 1] = (y + jitter) * expand * 1.1;
      tgt[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
  }

  function flowers(COUNT, tgt, expand) {
    const petals = 6;
    for (let i = 0; i < COUNT; i++) {
      const t = (i / COUNT) * Math.PI * 2;
      const r = (2.5 + Math.sin(petals * t) * 1.8 + Math.random() * 0.6) * 14 * expand;
      tgt[i * 3] = Math.cos(t) * r;
      tgt[i * 3 + 1] = Math.sin(t) * r;
      tgt[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
  }

  function saturn(COUNT, tgt, expand) {
    const planetN = Math.floor(COUNT * 0.55);
    const R = 22 * expand;
    for (let i = 0; i < planetN; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * R;
      tgt[i * 3] = Math.cos(a) * r;
      tgt[i * 3 + 1] = Math.sin(a) * r * 0.88;
      tgt[i * 3 + 2] = (Math.random() - 0.5) * R * 0.5;
    }
    for (let i = planetN; i < COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = (R * 1.35 + Math.random() * R * 0.55);
      tgt[i * 3] = Math.cos(a) * r;
      tgt[i * 3 + 1] = Math.sin(a) * r * 0.22;
      tgt[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }
  }

  function fireworks(COUNT, tgt, expand) {
    const bursts = 5;
    const perBurst = Math.floor(COUNT / bursts);
    for (let b = 0; b < bursts; b++) {
      const cx = (Math.random() - 0.5) * 60 * expand;
      const cy = (Math.random() - 0.5) * 40 * expand;
      for (let j = 0; j < perBurst; j++) {
        const idx = b * perBurst + j;
        if (idx >= COUNT) break;
        const a = Math.random() * Math.PI * 2;
        const dist = (0.2 + Math.random() * 0.8) * 28 * expand;
        tgt[idx * 3] = cx + Math.cos(a) * dist;
        tgt[idx * 3 + 1] = cy + Math.sin(a) * dist;
        tgt[idx * 3 + 2] = (Math.random() - 0.5) * 12;
      }
    }
  }

  function nebula(COUNT, tgt, expand) {
    const clouds = 4;
    const centers = [
      [-18, 8], [14, -6], [0, 16], [-8, -14],
    ];
    for (let i = 0; i < COUNT; i++) {
      const c = centers[i % clouds];
      const a = Math.random() * Math.PI * 2;
      const r = Math.pow(Math.random(), 0.4) * 22 * expand;
      tgt[i * 3] = c[0] + Math.cos(a) * r + (Math.random() - 0.5) * 3;
      tgt[i * 3 + 1] = c[1] + Math.sin(a) * r * 0.7 + (Math.random() - 0.5) * 3;
      tgt[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
  }

  const SHAPES = [galaxy, hearts, flowers, saturn, fireworks, nebula];

  class ParticleEngine {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.opts = opts;
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.ready = false;
      this.currentTmpl = 0;
      this.expandFactor = 1;
      this.visible = true;
      if (this.reducedMotion) return;
      this._init();
    }

    _init() {
      if (!global.THREE) return;
      const THREE = global.THREE;
      const isMobile = window.innerWidth < 768;
      this.COUNT = isMobile ? 600 : 1600;

      this.scene = new THREE.Scene();
      const W = window.innerWidth;
      const H = window.innerHeight;
      this.camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 600);
      this.camera.position.z = 75;

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        alpha: true,
        antialias: !isMobile,
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.setSize(W, H);
      this.renderer.setClearColor(0x000000, 0);

      this.pos = new Float32Array(this.COUNT * 3);
      this.tgtPos = new Float32Array(this.COUNT * 3);
      this.cols = new Float32Array(this.COUNT * 3);

      for (let i = 0; i < this.COUNT; i++) {
        this.pos[i * 3] = (Math.random() - 0.5) * 100;
        this.pos[i * 3 + 1] = (Math.random() - 0.5) * 70;
        this.pos[i * 3 + 2] = (Math.random() - 0.5) * 30;
      }

      this.geo = new THREE.BufferGeometry();
      this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
      this.geo.setAttribute('color', new THREE.BufferAttribute(this.cols, 3));

      this.mat = new THREE.PointsMaterial({
        size: isMobile ? 0.5 : 0.62,
        vertexColors: true,
        transparent: true,
        opacity: this.opts.opacity ?? 0.72,
        sizeAttenuation: true,
      });

      this.pts = new THREE.Points(this.geo, this.mat);
      this.scene.add(this.pts);

      this.setTemplate(0);
      this.ready = true;
      this._tick = this._tick.bind(this);
      requestAnimationFrame(this._tick);

      window.addEventListener('resize', () => this._resize());
    }

    setTemplate(idx) {
      this.currentTmpl = ((idx % 6) + 6) % 6;
      applyColors(this.cols, this.COUNT, this.currentTmpl);
      SHAPES[this.currentTmpl](this.COUNT, this.tgtPos, this.expandFactor);
      this.geo.attributes.color.needsUpdate = true;
      global.dispatchEvent(new CustomEvent('bluelink:template', {
        detail: { index: this.currentTmpl, name: TEMPLATE_NAMES[this.currentTmpl] },
      }));
    }

    setExpand(f) {
      this.expandFactor = Math.max(0.15, Math.min(2.4, f));
      SHAPES[this.currentTmpl](this.COUNT, this.tgtPos, this.expandFactor);
    }

    setColorShift(hue) {
      /* hue 0–1 shifts yellow accent intensity via expand proxy */
      this.setExpand(0.8 + hue * 1.2);
    }

    nextTemplate() { this.setTemplate(this.currentTmpl + 1); }
    prevTemplate() { this.setTemplate(this.currentTmpl - 1); }

    _resize() {
      if (!this.renderer) return;
      const W = window.innerWidth;
      const H = window.innerHeight;
      this.renderer.setSize(W, H);
      this.camera.aspect = W / H;
      this.camera.updateProjectionMatrix();
    }

    _tick() {
      requestAnimationFrame(this._tick);
      if (!this.ready || !this.visible) return;

      const LERP = 0.036;
      const DRIFT = 0.038;
      const arr = this.geo.attributes.position.array;

      for (let i = 0; i < this.COUNT; i++) {
        arr[i * 3] += (this.tgtPos[i * 3] - arr[i * 3]) * LERP + (Math.random() - 0.5) * DRIFT;
        arr[i * 3 + 1] += (this.tgtPos[i * 3 + 1] - arr[i * 3 + 1]) * LERP + (Math.random() - 0.5) * DRIFT;
        arr[i * 3 + 2] += (this.tgtPos[i * 3 + 2] - arr[i * 3 + 2]) * LERP;
      }
      this.geo.attributes.position.needsUpdate = true;

      if (this.currentTmpl === 3) this.pts.rotation.y += 0.003;
      else if (this.currentTmpl === 0) this.pts.rotation.z += 0.001;
      else { this.pts.rotation.y *= 0.98; this.pts.rotation.z *= 0.98; }

      this.renderer.render(this.scene, this.camera);
    }
  }

  function loadThree(callback) {
    if (global.THREE) { callback(); return; }
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    s.onload = callback;
    document.head.appendChild(s);
  }

  global.BluelinkParticles = { ParticleEngine, loadThree, TEMPLATE_NAMES };
})(window);
