/**
 * Bluelink Ventures — Hand Gestures, Virtual Cursor, Air Draw
 * NAV mode: hand controls scroll + virtual mouse
 * DRAW mode: index finger writes in the air on overlay canvas
 */
(function (global) {
  'use strict';

  const TIPS = [4, 8, 12, 16, 20];
  const BONES = [
    [0,1],[1,2],[2,3],[3,4],
    [0,5],[5,6],[6,7],[7,8],
    [0,9],[9,10],[10,11],[11,12],
    [0,13],[13,14],[14,15],[15,16],
    [0,17],[17,18],[18,19],[19,20],
  ];

  class HandController {
    constructor(opts = {}) {
      this.mode = 'nav'; // 'nav' | 'draw'
      this.particleSys = opts.particleSys || null;
      this.onHint = opts.onHint || (() => {});
      this.model = null;
      this.video = null;
      this.stream = null;
      this.active = false;
      this.swipeCooldown = 0;
      this.spreadSmooth = 0.18;
      this.prevWristNX = null;
      this.prevTip = null;
      this.isDrawing = false;
      this.drawCtx = null;
      this.drawCanvas = null;
      this.cursorEl = null;
      this.previewCanvas = null;
      this.previewCtx = null;
      this.lastClickTime = 0;
    }

    attachUI({ drawCanvas, cursorEl, previewCanvas }) {
      this.drawCanvas = drawCanvas;
      this.drawCtx = drawCanvas ? drawCanvas.getContext('2d') : null;
      this.cursorEl = cursorEl;
      this.previewCanvas = previewCanvas;
      this.previewCtx = previewCanvas ? previewCanvas.getContext('2d') : null;
      if (this.drawCanvas) {
        this._resizeDrawCanvas();
        window.addEventListener('resize', () => this._resizeDrawCanvas());
      }
    }

    _resizeDrawCanvas() {
      if (!this.drawCanvas) return;
      this.drawCanvas.width = window.innerWidth;
      this.drawCanvas.height = window.innerHeight;
      this.drawCtx.lineCap = 'round';
      this.drawCtx.lineJoin = 'round';
    }

    setMode(mode) {
      this.mode = mode;
      if (this.drawCanvas) {
        this.drawCanvas.classList.toggle('active', mode === 'draw');
      }
      if (this.cursorEl) {
        this.cursorEl.classList.toggle('on', mode === 'nav' && this.active);
      }
      this.onHint(mode === 'draw'
        ? '✍️ DRAW — trace letters in the air with your index finger'
        : '🖐️ NAV — point ↑↓ scroll · palm expand · pinch switch shape');
    }

    clearDraw() {
      if (this.drawCtx && this.drawCanvas) {
        this.drawCtx.clearRect(0, 0, this.drawCanvas.width, this.drawCanvas.height);
      }
    }

    async startCamera() {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 320, height: 240 },
      });
      this.video = document.createElement('video');
      this.video.playsInline = true;
      this.video.muted = true;
      this.video.srcObject = this.stream;
      await this.video.play();
      await this._loadModel();
      this.active = true;
      if (this.previewCanvas) this.previewCanvas.classList.add('active');
      if (this.mode === 'nav' && this.cursorEl) this.cursorEl.classList.add('on');
      this._loop();
      return true;
    }

    stopCamera() {
      this.active = false;
      if (this.stream) this.stream.getTracks().forEach(t => t.stop());
      if (this.previewCanvas) this.previewCanvas.classList.remove('active');
      if (this.cursorEl) this.cursorEl.classList.remove('on');
    }

    _loadModel() {
      return new Promise((resolve, reject) => {
        const loadScript = (src) => new Promise((res, rej) => {
          if (document.querySelector(`script[src="${src}"]`)) { res(); return; }
          const s = document.createElement('script');
          s.src = src;
          s.crossOrigin = 'anonymous';
          s.onload = res;
          s.onerror = rej;
          document.head.appendChild(s);
        });

        loadScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@3.21.0/dist/tf.min.js')
          .then(() => loadScript('https://cdn.jsdelivr.net/npm/@tensorflow-models/handpose@0.1.0/dist/handpose.min.js'))
          .then(async () => {
            this.model = await handpose.load({ maxContinuousChecks: 13, detectionConfidence: 0.78 });
            resolve();
          })
          .catch(reject);
      });
    }

    _drawSkeleton(lm, VW, VH) {
      if (!this.previewCtx || !this.previewCanvas) return;
      const pCtx = this.previewCtx;
      const pw = this.previewCanvas.width;
      const ph = this.previewCanvas.height;
      pCtx.clearRect(0, 0, pw, ph);
      pCtx.save();
      pCtx.scale(-1, 1);
      pCtx.drawImage(this.video, -pw, 0, pw, ph);
      pCtx.restore();
      pCtx.strokeStyle = 'rgba(245,197,24,0.6)';
      pCtx.lineWidth = 1.2;
      BONES.forEach(([a, b]) => {
        const ax = (1 - lm[a][0] / VW) * pw;
        const ay = (lm[a][1] / VH) * ph;
        const bx = (1 - lm[b][0] / VW) * pw;
        const by = (lm[b][1] / VH) * ph;
        pCtx.beginPath();
        pCtx.moveTo(ax, ay);
        pCtx.lineTo(bx, by);
        pCtx.stroke();
      });
    }

    _screenPos(lm, idx, VW, VH) {
      const nx = 1 - lm[idx][0] / VW;
      const ny = lm[idx][1] / VH;
      return { x: nx * window.innerWidth, y: ny * window.innerHeight };
    }

    _isPointing(lm, VW, VH) {
      const idxNX = (lm[8][0] - lm[0][0]) / VW;
      const idxNY = (lm[8][1] - lm[0][1]) / VH;
      const midNX = (lm[12][0] - lm[0][0]) / VW;
      const midNY = (lm[12][1] - lm[0][1]) / VH;
      const rngNX = (lm[16][0] - lm[0][0]) / VW;
      const rngNY = (lm[16][1] - lm[0][1]) / VH;
      const indexDist = Math.hypot(idxNX, idxNY);
      const middleDist = Math.hypot(midNX, midNY);
      const ringDist = Math.hypot(rngNX, rngNY);
      return indexDist > 0.14 && indexDist > middleDist * 1.22 && indexDist > ringDist * 1.18;
    }

    _handleNav(lm, VW, VH, spread) {
      const pointing = this._isPointing(lm, VW, VH);

      if (pointing) {
        const fvX = lm[8][0] - lm[5][0];
        const fvY = lm[8][1] - lm[5][1];
        const fLen = Math.hypot(fvX, fvY);
        if (fLen > 15) {
          const vertComp = fvY / fLen;
          const DEAD = 0.18;
          if (Math.abs(vertComp) > DEAD) {
            const t = (Math.abs(vertComp) - DEAD) / (1 - DEAD);
            const speed = Math.sign(vertComp) * Math.pow(t, 0.55) * 380;
            window.scrollBy({ top: speed, behavior: 'auto' });
            this.onHint(vertComp < 0 ? `☝️ Scroll up ${Math.round(t * 100)}%` : `👇 Scroll down ${Math.round(t * 100)}%`);
          } else {
            this.onHint('☞ Tilt finger ↑↓ to scroll');
          }
        }
        /* Virtual cursor at index tip while pointing horizontally */
        const tip = this._screenPos(lm, 8, VW, VH);
        this._moveCursor(tip.x, tip.y);
        if (this.particleSys) this.particleSys.setExpand(1);

      } else {
        /* Palm center drives cursor */
        const palm = this._screenPos(lm, 9, VW, VH);
        this._moveCursor(palm.x, palm.y);

        if (spread > 0.28) {
          if (this.particleSys) this.particleSys.setExpand(0.9 + spread * 4.2);
          this.onHint('✋ Open palm — particles expand');
        } else if (spread < 0.11) {
          if (this.particleSys) this.particleSys.setExpand(0.2);
          this.onHint('✊ Fist — particles contract');
        } else {
          if (this.particleSys) this.particleSys.setExpand(1);
          this.onHint('');
        }
      }

      /* Pinch → next template */
      const ptx = (lm[4][0] - lm[8][0]) / VW;
      const pty = (lm[4][1] - lm[8][1]) / VH;
      if (Math.hypot(ptx, pty) < 0.04 && this.swipeCooldown === 0) {
        if (this.particleSys) this.particleSys.nextTemplate();
        this.onHint('🤏 Pinch — next particle shape');
        this.swipeCooldown = 32;
      }

      /* Wrist swipe */
      const wristNX = lm[0][0] / VW;
      if (this.prevWristNX !== null) {
        const vx = this.prevWristNX - wristNX;
        if (Math.abs(vx) > 0.10 && this.swipeCooldown === 0) {
          if (this.particleSys) vx > 0 ? this.particleSys.nextTemplate() : this.particleSys.prevTemplate();
          this.onHint(vx > 0 ? '→ Swipe — next' : '← Swipe — prev');
          this.swipeCooldown = 26;
        }
      }
      this.prevWristNX = wristNX;
    }

    _handleDraw(lm, VW, VH) {
      const tip = this._screenPos(lm, 8, VW, VH);
      const indexUp = this._isPointing(lm, VW, VH) || lm[8][1] < lm[6][1];

      if (indexUp) {
        if (this.prevTip) {
          const dx = tip.x - this.prevTip.x;
          const dy = tip.y - this.prevTip.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 2 && this.drawCtx) {
            const grad = this.drawCtx.createLinearGradient(this.prevTip.x, this.prevTip.y, tip.x, tip.y);
            grad.addColorStop(0, 'rgba(245,197,24,0.85)');
            grad.addColorStop(1, 'rgba(255,255,255,0.95)');
            this.drawCtx.strokeStyle = grad;
            this.drawCtx.lineWidth = 3.5;
            this.drawCtx.shadowBlur = 8;
            this.drawCtx.shadowColor = 'rgba(245,197,24,0.8)';
            this.drawCtx.beginPath();
            this.drawCtx.moveTo(this.prevTip.x, this.prevTip.y);
            this.drawCtx.lineTo(tip.x, tip.y);
            this.drawCtx.stroke();
            this.isDrawing = true;
          }
        }
        this.prevTip = tip;
        this.onHint('✍️ Drawing — lift finger to pause stroke');
      } else {
        this.prevTip = null;
        this.isDrawing = false;
        this.onHint('☝️ Extend index finger to write in the air');
      }

      if (this.particleSys) this.particleSys.setExpand(1.1);
    }

    _moveCursor(x, y) {
      if (!this.cursorEl || this.mode !== 'nav') return;
      this.cursorEl.style.left = x + 'px';
      this.cursorEl.style.top = y + 'px';
      this.cursorEl.classList.add('on');

      const el = document.elementFromPoint(x, y);
      if (el && el !== this._lastHoverEl) {
        this._lastHoverEl = el;
      }
    }

    async _loop() {
      if (!this.active || !this.model || !this.video) return;

      if (this.video.readyState >= 2) {
        const VW = this.video.videoWidth || 320;
        const VH = this.video.videoHeight || 240;

        if (this.previewCanvas) {
          this.previewCanvas.width = 140;
          this.previewCanvas.height = Math.round(140 * VH / VW);
        }

        let predictions;
        try {
          predictions = await this.model.estimateHands(this.video);
        } catch (e) {
          requestAnimationFrame(() => this._loop());
          return;
        }

        if (predictions.length > 0) {
          const lm = predictions[0].landmarks;
          this._drawSkeleton(lm, VW, VH);

          const rawSpread = TIPS.reduce((sum, ti) => {
            const dx = (lm[ti][0] - lm[0][0]) / VW;
            const dy = (lm[ti][1] - lm[0][1]) / VH;
            return sum + Math.hypot(dx, dy);
          }, 0) / TIPS.length;
          this.spreadSmooth = this.spreadSmooth * 0.75 + rawSpread * 0.25;

          if (this.mode === 'draw') {
            this._handleDraw(lm, VW, VH);
          } else {
            this._handleNav(lm, VW, VH, this.spreadSmooth);
          }
        } else {
          this.prevWristNX = null;
          this.prevTip = null;
          this.onHint('No hand detected — show your hand to the camera');
        }

        if (this.swipeCooldown > 0) this.swipeCooldown--;
      }

      requestAnimationFrame(() => this._loop());
    }
  }

  global.BluelinkHand = { HandController };
})(window);
