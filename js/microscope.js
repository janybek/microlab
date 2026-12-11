import { WORLD } from './organisms.js';

// Радиус поля зрения (мкм) для каждого объектива.
const FIELD = { 10: 160, 40: 48, 100: 20 };

const PALETTE = {
  violet: { h: 268, s: 55, outer: 18, inner: 33 },
  pink: { h: 337, s: 62, outer: 45, inner: 62 },
  blue: { h: 221, s: 52, outer: 30, inner: 47 },
  red: { h: 352, s: 72, outer: 30, inner: 45 },
};
export const BACKGROUND = { pink: '#F3E2EA', blue: '#DCE5F2', none: '#EEEEE8', violet: '#E9E1F0' };

function tone(name, c) {
  const p = PALETTE[name];
  const j = (c.w - 0.5) * 8 + (c.shade || 0);
  return [`hsl(${p.h} ${p.s}% ${p.outer + j}%)`, `hsl(${p.h} ${p.s - 8}% ${p.inner + j}%)`];
}

export class Microscope {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ onFocus?: (v:number)=>void }} opts
   */
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.opts = opts;
    this.cells = [];
    this.colorOf = () => 'violet';
    this.hostColor = 'pink';
    this.bg = BACKGROUND.none;
    this.obj = 100;
    this.oil = false;
    this.focus = 0.5;
    this.focusTarget = 0.5;
    this.panX = 0; this.panY = 0;
    this.dirty = true;
    this.ver = 0;
    new ResizeObserver(() => this.invalidate()).observe(canvas);
    this.#bindPointer();
    const tick = () => { if (this.dirty) { this.dirty = false; this.#draw(); } requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  setSample(cells, { colorOf, hostColor = 'pink', bg = BACKGROUND.none, resetView = true } = {}) {
    this.cells = cells;
    if (colorOf) this.colorOf = colorOf;
    this.hostColor = hostColor;
    this.bg = bg;
    if (resetView) {
      // Начинаем с поля, где точно есть микробы.
      const microbes = cells.filter((c) => c.gram && Math.abs(c.x) < WORLD * 0.7 && Math.abs(c.y) < WORLD * 0.7);
      const anchor = microbes[Math.floor(Math.random() * microbes.length)];
      this.panX = anchor ? anchor.x : 0;
      this.panY = anchor ? anchor.y : 0;
      this.focusTarget = 0.3 + Math.random() * 0.4;
    }
    this.invalidate();
  }
  setStain({ colorOf, hostColor, bg }) {
    if (colorOf) this.colorOf = colorOf;
    if (hostColor) this.hostColor = hostColor;
    if (bg) this.bg = bg;
    this.invalidate();
  }
  setObjective(o) { this.obj = o; this.invalidate(); }
  setOil(v) { this.oil = v; this.dirty = true; }
  setFocus(v) { this.focus = Math.min(1, Math.max(0, v)); this.dirty = true; }
  get needsOil() { return this.obj === 100 && !this.oil; }
  get sharp() { return Math.abs(this.focus - this.focusTarget) < 0.06 && !this.needsOil; }
  /** 0…1: насколько резко (для индикатора). */
  get sharpness() { return this.needsOil ? 0.15 * Math.max(0, 1 - Math.abs(this.focus - this.focusTarget) / 0.3) : Math.max(0, 1 - Math.abs(this.focus - this.focusTarget) / 0.3); }
  /** Сдвиг препарата на долю поля зрения. */
  panBy(fx, fy) {
    const f = FIELD[this.obj];
    this.panX = Math.max(-WORLD, Math.min(WORLD, this.panX + fx * f));
    this.panY = Math.max(-WORLD, Math.min(WORLD, this.panY + fy * f));
    this.invalidate();
  }
  /** Полная перерисовка (сменилась окраска, препарат, размер). */
  invalidate() { this.ver++; this.dirty = true; }

  #bindPointer() {
    const c = this.canvas;
    let drag = null;
    c.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const s = this.#scale() / devicePixelRatio;
      this.panX = Math.max(-WORLD, Math.min(WORLD, this.panX - (e.clientX - drag.x) / s));
      this.panY = Math.max(-WORLD, Math.min(WORLD, this.panY - (e.clientY - drag.y) / s));
      drag = { x: e.clientX, y: e.clientY };
      this.invalidate();
    });
    const end = () => { drag = null; };
    // Двойной щелчок: точку под курсором — в центр поля.
    c.addEventListener('dblclick', (e) => {
      const r = c.getBoundingClientRect();
      const s = this.#scale() / devicePixelRatio;
      this.panX = Math.max(-WORLD, Math.min(WORLD, this.panX + (e.clientX - r.left - r.width / 2) / s));
      this.panY = Math.max(-WORLD, Math.min(WORLD, this.panY + (e.clientY - r.top - r.height / 2) / s));
      this.invalidate();
    });
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    c.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.setFocus(this.focus - e.deltaY * 0.0006);
      this.opts.onFocus?.(this.focus);
    }, { passive: false });
  }

  #scale() {
    const R = Math.min(this.canvas.width, this.canvas.height) / 2 - 4 * devicePixelRatio;
    return R / FIELD[this.obj];
  }

  /** Резкий препарат рисуем в отдельный холст только когда он меняется (сдвиг, объектив, окраска).
   *  Микровинт меняет лишь размытие готовой картинки — это один проход, а не по проходу на каждую клетку. */
  #drawLayer(w, h, s) {
    const key = `${w}|${h}|${this.obj}|${this.panX}|${this.panY}|${this.bg}|${this.ver}`;
    if (this.layer && this.layerKey === key) return this.layer;
    if (!this.layer) this.layer = document.createElement('canvas');
    const L = this.layer;
    if (L.width !== w || L.height !== h) { L.width = w; L.height = h; }
    const ctx = L.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = this.bg; ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2); ctx.scale(s, s); ctx.translate(-this.panX, -this.panY);
    const view = FIELD[this.obj] + 25;
    const near = (o) => Math.abs(o.x - this.panX) < view && Math.abs(o.y - this.panY) < view;
    const order = { epi: 0, capsule: 1, leuko: 2, spore: 4 };
    const list = this.cells.filter(near).sort((a, b) => (order[a.kind] ?? 3) - (order[b.kind] ?? 3));
    for (const o of list) this.#drawCell(ctx, o);
    this.layerKey = key;
    return L;
  }

  #draw() {
    const c = this.canvas, ctx = this.ctx, dpr = devicePixelRatio;
    const w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
    if (w < 20 || h < 20) return; // вкладка скрыта; перерисуем, когда появится
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const cx = w / 2, cy = h / 2;
    const R = Math.min(w, h) / 2 - 4 * dpr;
    const s = R / FIELD[this.obj];
    const layer = this.#drawLayer(w, h, s);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = this.bg; ctx.fillRect(0, 0, w, h);

    const blur = Math.abs(this.focus - this.focusTarget) * 16 * dpr + (this.needsOil ? 6 * dpr : 0);
    if (blur <= 0.3) ctx.drawImage(layer, 0, 0);
    else {
      // Размываем уменьшенную копию: на глаз так же, но в разы быстрее.
      const k = Math.max(1, Math.min(8, blur / 2.5));
      const sw = Math.max(1, Math.round(w / k)), sh = Math.max(1, Math.round(h / k));
      if (!this.small) this.small = document.createElement('canvas');
      const S = this.small;
      if (S.width !== sw || S.height !== sh) { S.width = sw; S.height = sh; }
      const sc = S.getContext('2d');
      sc.filter = 'none'; sc.fillStyle = this.bg; sc.fillRect(0, 0, sw, sh);
      sc.filter = `blur(${(blur / k).toFixed(2)}px)`;
      sc.drawImage(layer, 0, 0, sw, sh);
      sc.filter = 'none';
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(S, 0, 0, w, h);
    }
    ctx.restore();

    // Виньетка и край поля зрения.
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, R * 0.55, cx, cy, R);
    g.addColorStop(0, 'rgba(20,16,28,0)');
    g.addColorStop(1, 'rgba(20,16,28,0.42)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  #drawCell(ctx, o) {
    ctx.save();
    ctx.translate(o.x, o.y);
    if (o.a) ctx.rotate(o.a);
    switch (o.kind) {
      case 'capsule':
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.beginPath(); ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, Math.PI * 2); ctx.fill();
        break;
      case 'spore':
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.strokeStyle = o.ring ? 'rgba(70,40,90,0.75)' : 'rgba(70,40,90,0.35)';
        ctx.lineWidth = o.ring ? 0.16 : 0.08;
        ctx.beginPath(); ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        break;
      case 'epi': this.#host(ctx, o, true); break;
      case 'leuko': this.#host(ctx, o, false); break;
      default: this.#microbe(ctx, o);
    }
    ctx.restore();
  }

  #host(ctx, o, epi) {
    const name = this.colorOf(o) ?? this.hostColor;
    if (name === 'hidden') return;
    const ghost = name === 'ghost';
    const p = PALETTE[name] ?? PALETTE.pink;
    ctx.fillStyle = ghost ? 'rgba(120,110,130,0.08)' : `hsla(${p.h} ${p.s}% 70% / ${epi ? 0.28 : 0.35})`;
    ctx.strokeStyle = ghost ? 'rgba(120,110,130,0.25)' : `hsla(${p.h} ${p.s}% 45% / 0.35)`;
    ctx.lineWidth = 0.15;
    ctx.beginPath();
    if (epi) {
      const n = 7;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2, r = o.r * (0.85 + 0.15 * Math.sin(i * 2.3 + o.u * 6));
        i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.8) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.8);
      }
    } else ctx.arc(0, 0, o.r, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    if (ghost) return;
    ctx.fillStyle = `hsla(${p.h} ${p.s}% ${name === 'pink' ? 42 : 34}% / 0.8)`;
    if (epi) { ctx.beginPath(); ctx.ellipse(o.r * 0.1, 0, 2.2, 1.8, 0, 0, Math.PI * 2); ctx.fill(); return; }
    for (let i = 0; i < o.lobes; i++) {
      const a = (i / o.lobes) * Math.PI * 1.6;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * 2.1, Math.sin(a) * 2.1, 1.5, 1.1, a, 0, Math.PI * 2); ctx.fill();
    }
  }

  #microbe(ctx, o) {
    const name = this.colorOf(o);
    if (!name || name === 'hidden') return;
    const ghost = name === 'ghost';
    const [outer, inner] = ghost ? ['rgba(110,95,120,0.22)', 'rgba(255,255,255,0)'] : tone(name, o);
    const pass = (col, k) => {
      ctx.fillStyle = col; ctx.strokeStyle = col;
      switch (o.kind) {
        case 'coccus':
          ctx.beginPath(); ctx.arc(0, 0, o.r * k, 0, Math.PI * 2); ctx.fill(); break;
        case 'yeast':
          ctx.beginPath(); ctx.ellipse(0, 0, o.rx * k, o.ry * k, 0, 0, Math.PI * 2); ctx.fill(); break;
        case 'bean':
          ctx.beginPath(); ctx.ellipse(0, 0, o.r * 0.6 * k, o.r * k, 0, 0, Math.PI * 2); ctx.fill(); break;
        case 'lancet': {
          const L = o.len * k, W = o.wid * k;
          ctx.beginPath(); ctx.moveTo(-L / 2, 0);
          ctx.quadraticCurveTo(-L / 4, -W, L / 2, 0); ctx.quadraticCurveTo(-L / 4, W, -L / 2, 0); ctx.fill(); break;
        }
        case 'rod': {
          const W = o.wid * k, half = o.len / 2 - (o.square ? 0 : o.wid / 2);
          ctx.lineWidth = W; ctx.lineCap = o.square ? 'butt' : 'round';
          ctx.beginPath(); ctx.moveTo(-half * (o.square ? k : 1), 0);
          if (o.bend) ctx.quadraticCurveTo(0, o.bend * o.len * 0.5, half * (o.square ? k : 1), 0);
          else ctx.lineTo(half * (o.square ? k : 1), 0);
          ctx.stroke();
          if (o.club) { ctx.beginPath(); ctx.arc(half, 0, o.wid * 0.62 * k, 0, Math.PI * 2); ctx.fill(); }
          break;
        }
        case 'comma':
          ctx.lineWidth = o.wid * k; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(0, o.len * 0.9, o.len * 0.9, -Math.PI / 2 - o.bend, -Math.PI / 2 + o.bend); ctx.stroke(); break;
        case 'spiral': {
          ctx.lineWidth = o.wid * k; ctx.lineCap = 'round'; ctx.beginPath();
          for (let i = 0; i <= 24; i++) {
            const t = i / 24, x = (t - 0.5) * o.len, y = Math.sin(t * Math.PI * 2 * o.waves) * 0.45;
            i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          }
          ctx.stroke(); break;
        }
      }
    };
    pass(outer, 1);
    if (!ghost) pass(inner, 0.62);
  }
}
