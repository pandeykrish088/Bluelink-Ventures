/**
 * Bluelink Ventures — Site Bootstrap
 * Initializes global particles, gesture UI, hand control on every page.
 */
(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function injectShell() {
    if (document.getElementById('gesture-ui')) return;

    document.body.classList.add('has-global-particles');

    const gCanvas = document.createElement('canvas');
    gCanvas.id = 'global-particle-canvas';
    gCanvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(gCanvas);

    const airCanvas = document.createElement('canvas');
    airCanvas.id = 'air-draw-canvas';
    airCanvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(airCanvas);

    const cursor = document.createElement('div');
    cursor.id = 'virtual-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cursor);

    const ui = document.createElement('div');
    ui.id = 'gesture-ui';
    ui.innerHTML = `
      <canvas id="hand-preview-canvas" aria-hidden="true"></canvas>
      <div id="gesture-hint-global" aria-live="polite"></div>
      <div class="gui-row">
        <button type="button" id="btn-mode-nav" class="on">🖐️ Navigate</button>
        <button type="button" id="btn-mode-draw">✍️ Air Write</button>
        <button type="button" id="btn-clear-draw">Clear</button>
      </div>
      <div class="gui-row">
        <button type="button" id="btn-cam-toggle">📷 Enable Camera</button>
        <button type="button" id="btn-template-next">✨ Next Shape</button>
      </div>
      <p class="gui-label">Dark blue · black · white · yellow — hand control via computer vision</p>
    `;
    document.body.appendChild(ui);
  }

  function wireUI(particleEngine, handCtrl) {
    const hint = document.getElementById('gesture-hint-global');
    handCtrl.onHint = (t) => { if (hint) hint.textContent = t; };

    const btnNav = document.getElementById('btn-mode-nav');
    const btnDraw = document.getElementById('btn-mode-draw');
    const btnClear = document.getElementById('btn-clear-draw');
    const btnCam = document.getElementById('btn-cam-toggle');
    const btnNext = document.getElementById('btn-template-next');

    btnNav.addEventListener('click', () => {
      handCtrl.setMode('nav');
      btnNav.classList.add('on');
      btnDraw.classList.remove('on');
    });
    btnDraw.addEventListener('click', () => {
      handCtrl.setMode('draw');
      btnDraw.classList.add('on');
      btnNav.classList.remove('on');
    });
    btnClear.addEventListener('click', () => handCtrl.clearDraw());

    btnCam.addEventListener('click', async () => {
      if (handCtrl.active) {
        handCtrl.stopCamera();
        btnCam.textContent = '📷 Enable Camera';
        return;
      }
      btnCam.textContent = 'Loading…';
      btnCam.disabled = true;
      try {
        await handCtrl.startCamera();
        btnCam.textContent = '● Camera On';
      } catch (e) {
        btnCam.textContent = '📷 Camera Denied';
        if (hint) hint.textContent = 'Allow camera access for hand control';
      }
      btnCam.disabled = false;
    });

    btnNext.addEventListener('click', () => {
      if (particleEngine) particleEngine.nextTemplate();
    });

    global.addEventListener('bluelink:template', (e) => {
      if (hint) hint.textContent = `Particle shape: ${e.detail.name}`;
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' && particleEngine) particleEngine.nextTemplate();
      if (e.key === 'ArrowLeft' && particleEngine) particleEngine.prevTemplate();
      if (e.key === 'd' || e.key === 'D') btnDraw.click();
      if (e.key === 'n' || e.key === 'N') btnNav.click();
    });
  }

  function boot() {
    injectShell();

    if (reducedMotion) return;

    const handCtrl = new BluelinkHand.HandController();
    handCtrl.attachUI({
      drawCanvas: document.getElementById('air-draw-canvas'),
      cursorEl: document.getElementById('virtual-cursor'),
      previewCanvas: document.getElementById('hand-preview-canvas'),
    });

    BluelinkParticles.loadThree(() => {
      const canvas = document.getElementById('global-particle-canvas');
      const engine = new BluelinkParticles.ParticleEngine(canvas, { opacity: 0.65 });
      handCtrl.particleSys = engine;
      wireUI(engine, handCtrl);
      global.BluelinkSite = { particleEngine: engine, handController: handCtrl };
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
