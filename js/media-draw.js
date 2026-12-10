// Рисунки для «Сред и тестов»: чашки, пробирки, бумага оксидазы. Всё схематично.
// drawSpecimen(ctx, rect, task, L): rect — {x, y, w, h} в пикселях холста; task — {topic, org, out, seed, v};
// L — подписи на текущем языке ({ sec }).

/** Детерминированный генератор случайных чисел: рисунок одной задачи не меняется при перерисовке. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MEDIA = {
  blood: ['#A3242B', '#6B1016'],
  mac: ['#D9758F', '#B24C6B'],
  emb: ['#8E4A72', '#5A2848'],
  msa: ['#E46F7C', '#C64C5E'],
  mh: ['#D9B474', '#B48A4A'],
};
const PLATE_MEDIUM = { hemo: 'blood', bacsxt: 'blood', mac: 'mac', emb: 'emb', msa: 'msa', novo: 'mh' };

export function drawSpecimen(ctx, rect, task, L) {
  const kind = { hemo: 'plate', mac: 'plate', emb: 'plate', msa: 'plate', bacsxt: 'plate', novo: 'plate',
    coag: 'coag', oxid: 'paper', cat: 'slide', salt: 'broth', ftm: 'broth', cit: 'slant', mot: 'stab', hiss: 'rack' }[task.topic];
  ctx.save();
  if (kind === 'plate') drawPlate(ctx, rect, task);
  else if (kind === 'coag') drawCoag(ctx, rect, task);
  else if (kind === 'paper') drawOxidase(ctx, rect, task, L);
  else if (kind === 'broth') drawBroth(ctx, rect, task);
  else if (kind === 'slant') drawSlant(ctx, rect, task);
  else if (kind === 'stab') drawStab(ctx, rect, task);
  else if (kind === 'rack') drawRack(ctx, rect, task);
  else if (kind === 'slide') drawCatSlide(ctx, rect, task);
  ctx.restore();
}

/* ---------------- Чашки ---------------- */
function plateFrame(ctx, cx, cy, R, med) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(cx + R * 0.04, cy + R * 0.06, R, R, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = Math.max(1.5, R * 0.012); ctx.stroke();
  const r0 = R * 0.93;
  const g = ctx.createRadialGradient(cx - r0 * 0.3, cy - r0 * 0.3, r0 * 0.1, cx, cy, r0);
  g.addColorStop(0, med[0]); g.addColorStop(1, med[1]);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r0, 0, Math.PI * 2); ctx.fill();
  return r0;
}
function plateGloss(ctx, cx, cy, R) {
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = Math.max(2, R * 0.02);
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.86, Math.PI * 1.1, Math.PI * 1.4); ctx.stroke();
}
/** Колонии «штрихом на изоляцию»: густо в первом секторе, дальше всё реже. */
function streakColonies(rand, small) {
  const out = [];
  const base = small ? 0.022 : 0.04;
  const zones = [[-2.6, -1.2, 0.35, 0.82, 34], [-1.2, 0.4, 0.3, 0.8, 18], [0.4, 2.2, 0.2, 0.78, 9], [2.2, 3.7, 0.05, 0.55, 5]];
  for (const [a0, a1, d0, d1, n0] of zones) {
    const n = small ? Math.round(n0 * 1.6) : n0;
    let tries = 0, made = 0;
    while (made < n && tries++ < 600) {
      const a = a0 + rand() * (a1 - a0), d = d0 + Math.sqrt(rand()) * (d1 - d0);
      const c = { x: Math.cos(a) * d, y: Math.sin(a) * d, r: base * (0.75 + rand() * 0.5) };
      if (out.every((o) => Math.hypot(o.x - c.x, o.y - c.y) > (o.r + c.r) * 1.25)) { out.push(c); made++; }
    }
  }
  return out;
}
function colony(ctx, x, y, r, color, { gloss = 0.35, edge = -18 } = {}) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.08, x, y, r);
  g.addColorStop(0, `rgba(255,253,246,${gloss + 0.4})`); g.addColorStop(0.35, color); g.addColorStop(1, shade(color, edge));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function halo(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
  g.addColorStop(0, color); g.addColorStop(0.75, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

function drawPlate(ctx, rect, task) {
  const { topic, org, out } = task;
  const rand = rng(task.seed);
  const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2, R = Math.min(rect.w, rect.h) / 2 - 8;
  const med = MEDIA[PLATE_MEDIUM[topic]];
  const r0 = plateFrame(ctx, cx, cy, R, med);
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r0, 0, Math.PI * 2); ctx.clip();
  if (topic === 'bacsxt' || topic === 'novo') drawDisks(ctx, cx, cy, r0, task, rand);
  else if (out !== 'none') {
    const cols = streakColonies(rand, org.small);
    if (org.pigment) { ctx.fillStyle = 'rgba(70,150,110,0.22)'; ctx.fillRect(cx - r0, cy - r0, r0 * 2, r0 * 2); }
    if (topic === 'msa' && out === 'yellow') {
      for (const c of cols) halo(ctx, cx + c.x * r0, cy + c.y * r0, c.r * r0 * 4.2, 'rgba(244,206,72,0.55)');
    }
    for (const c of cols) {
      const x = cx + c.x * r0, y = cy + c.y * r0, r = c.r * r0 * (org.mucoid ? 1.35 : 1);
      if (topic === 'hemo') {
        if (out === 'beta') halo(ctx, x, y, r * 2.5, 'rgba(250,196,172,0.72)');
        if (out === 'alpha') halo(ctx, x, y, r * 2.1, 'rgba(92,108,44,0.66)');
        colony(ctx, x, y, r, org.colony);
      } else if (topic === 'mac') {
        if (out === 'lacPosPpt') halo(ctx, x, y, r * 2.3, 'rgba(232,120,160,0.45)');
        if (out === 'lacNeg') colony(ctx, x, y, r, 'rgba(244,228,214,0.62)', { gloss: 0.1, edge: -6 });
        else colony(ctx, x, y, r, out === 'lacPosPpt' ? '#D2306A' : '#DE5A84', { gloss: org.mucoid ? 0.5 : 0.3 });
      } else if (topic === 'emb') {
        if (out === 'sheen') {
          colony(ctx, x, y, r, '#21182B', { gloss: 0.05, edge: -4 });
          ctx.strokeStyle = 'rgba(96,232,150,0.85)'; ctx.lineWidth = Math.max(1, r * 0.28);
          ctx.beginPath(); ctx.arc(x, y, r * 0.62, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
        } else if (out === 'lacPos') {
          colony(ctx, x, y, r, '#B8669F', { gloss: 0.5 });
          ctx.fillStyle = 'rgba(80,30,70,0.7)'; ctx.beginPath(); ctx.arc(x, y, r * 0.32, 0, Math.PI * 2); ctx.fill();
        } else colony(ctx, x, y, r, 'rgba(236,214,190,0.7)', { gloss: 0.1, edge: -6 });
      } else if (topic === 'msa') {
        colony(ctx, x, y, r, out === 'yellow' ? '#F0D056' : '#F5F0E4');
      }
    }
  }
  ctx.restore();
  plateGloss(ctx, cx, cy, R);
}

/** Газон и диски (бацитрацин/SXT или новобиоцин) с зонами задержки роста. */
function drawDisks(ctx, cx, cy, r0, task, rand) {
  const { topic, out } = task;
  const mm = r0 / 42; // внутренний диаметр чашки ~84 мм
  const lawn = topic === 'novo' ? 'rgba(248,238,212,0.62)' : 'rgba(232,214,196,0.5)';
  ctx.fillStyle = lawn; ctx.fillRect(cx - r0, cy - r0, r0 * 2, r0 * 2);
  for (let i = 0; i < 900; i++) { // зернистость газона
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * r0;
    ctx.fillStyle = `rgba(255,250,236,${0.12 + rand() * 0.18})`;
    ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, mm * 0.6, mm * 0.6);
  }
  if (topic === 'bacsxt') {
    ctx.fillStyle = 'rgba(240,150,120,0.22)'; ctx.fillRect(cx - r0, cy - r0, r0 * 2, r0 * 2); // β-гемолиз под газоном
    ctx.strokeStyle = 'rgba(20,20,30,0.55)'; ctx.lineWidth = Math.max(1, mm * 0.5);
    for (const a of [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6]) {
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.stroke();
    }
    const disks = [['B', out[0] === 'S', -Math.PI / 6 - Math.PI / 3], ['SXT', out[1] === 'S', Math.PI / 2]];
    for (const [label, sens, a] of disks) {
      const x = cx + Math.cos(a) * r0 * 0.5, y = cy + Math.sin(a) * r0 * 0.5;
      const zone = sens ? (13 + task.v.z * 6) : 6;
      zoneAndDisk(ctx, x, y, zone * mm / 2, 3 * mm, label, MEDIA.blood[0]);
    }
  } else {
    zoneAndDisk(ctx, cx, cy, task.v.zone * mm / 2, 3 * mm, 'NB', MEDIA.mh[0]);
    ruler(ctx, cx - task.v.zone * mm / 2, cy + 7 * mm, mm, 30);
  }
}
function zoneAndDisk(ctx, x, y, zr, dr, label, agar) {
  if (zr > dr * 1.05) {
    ctx.fillStyle = agar; ctx.beginPath(); ctx.arc(x, y, zr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,245,225,0.35)'; ctx.lineWidth = 1; ctx.stroke();
  }
  ctx.fillStyle = '#FBFAF6'; ctx.beginPath(); ctx.arc(x, y, dr, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = '#2A2233'; ctx.font = `600 ${Math.max(8, dr * 0.75)}px Consolas, monospace`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x, y + 0.5);
}
/** Прозрачная линейка: 0 — у левого края зоны, деления через 1 мм, подписи через 10 мм. */
function ruler(ctx, x0, y, mm, len) {
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.fillRect(x0 - mm * 2, y, (len + 4) * mm, mm * 6);
  ctx.strokeStyle = '#2A2233'; ctx.fillStyle = '#2A2233'; ctx.lineWidth = Math.max(1, mm * 0.18);
  ctx.font = `${Math.max(8, mm * 2.2)}px Consolas, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  for (let i = 0; i <= len; i++) {
    const x = x0 + i * mm, h = i % 10 === 0 ? 3 : i % 5 === 0 ? 2.2 : 1.3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h * mm); ctx.stroke();
    if (i % 10 === 0) ctx.fillText(String(i), x, y + 5.6 * mm);
  }
}

/* ---------------- Пробирки ---------------- */
function tubePath(ctx, x, y, w, h) {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x, y + h - r);
  ctx.arc(x + r, y + h - r, r, Math.PI, 0, true);
  ctx.lineTo(x + w, y);
}
function tubeGlass(ctx, x, y, w, h, cap = '#E6E1D8') {
  tubePath(ctx, x, y, w, h);
  ctx.strokeStyle = 'rgba(235,240,248,0.75)'; ctx.lineWidth = Math.max(1.5, w * 0.05); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x + w * 0.14, y + h * 0.06, w * 0.12, h * 0.8);
  ctx.fillStyle = cap; ctx.beginPath(); ctx.roundRect(x - w * 0.12, y - w * 0.55, w * 1.24, w * 0.62, w * 0.12); ctx.fill();
}
function tubeRect(rect, k = 0.17, top = 0.1) {
  const h = rect.h * 0.8, w = Math.min(rect.w * 0.4, h * k);
  return { x: rect.x + rect.w / 2 - w / 2, y: rect.y + rect.h * top, w, h };
}
function clipTube(ctx, t) { tubePath(ctx, t.x, t.y, t.w, t.h); ctx.closePath(); ctx.clip(); }

function drawBroth(ctx, rect, task) {
  const t = tubeRect(rect), rand = rng(task.seed);
  const level = t.y + t.h * 0.12;
  ctx.save(); clipTube(ctx, t);
  if (task.topic === 'salt') {
    const pos = task.out === 'pos', yellow = pos && task.v.yellow;
    ctx.fillStyle = yellow ? '#E5C84A' : 'rgba(132,70,176,0.82)';
    ctx.fillRect(t.x, level, t.w, t.h);
    if (pos) cloud(ctx, t, level, t.y + t.h, rand, 0.32, 1);
    else { ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(t.x, level, t.w * 0.5, t.h); }
  } else { // FTM
    ctx.fillStyle = 'rgba(232,214,150,0.9)'; ctx.fillRect(t.x, level, t.w, t.h);
    const pink = level + t.h * 0.14;
    const g = ctx.createLinearGradient(0, level, 0, pink);
    g.addColorStop(0, 'rgba(226,110,160,0.8)'); g.addColorStop(1, 'rgba(226,110,160,0)');
    ctx.fillStyle = g; ctx.fillRect(t.x, level, t.w, pink - level);
    const bottom = t.y + t.h;
    if (task.out === 'aerobe') cloud(ctx, t, level, level + t.h * 0.09, rand, 0.85, 1);
    else if (task.out === 'anaerobe') cloud(ctx, t, bottom - t.h * 0.3, bottom, rand, 0.8, 1);
    else { cloud(ctx, t, level, bottom, rand, 0.32, 0.55); cloud(ctx, t, level, level + t.h * 0.25, rand, 0.5, 1); }
  }
  ctx.restore();
  // мениск
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(t.x + 2, level); ctx.quadraticCurveTo(t.x + t.w / 2, level + t.w * 0.18, t.x + t.w - 2, level); ctx.stroke();
  tubeGlass(ctx, t.x, t.y, t.w, t.h);
}
/** Муть роста между y0 и y1; density — плотность в начале, fade — насколько бледнеет книзу. */
function cloud(ctx, t, y0, y1, rand, density, fade) {
  const n = Math.round((y1 - y0) * t.w / 14);
  for (let i = 0; i < n; i++) {
    const f = rand(), y = y0 + f * (y1 - y0), x = t.x + rand() * t.w;
    const a = density * (1 - f * (1 - fade)) * (0.4 + rand() * 0.6);
    ctx.fillStyle = `rgba(250,246,236,${a * 0.5})`;
    ctx.beginPath(); ctx.arc(x, y, t.w * (0.06 + rand() * 0.08), 0, Math.PI * 2); ctx.fill();
  }
}

function drawSlant(ctx, rect, task) {
  const t = tubeRect(rect);
  const pos = task.out === 'pos';
  ctx.save(); clipTube(ctx, t);
  ctx.fillStyle = pos ? '#2E62BE' : '#3C8E5C';
  ctx.beginPath();
  ctx.moveTo(t.x, t.y + t.h * 0.3); ctx.lineTo(t.x + t.w, t.y + t.h * 0.58); ctx.lineTo(t.x + t.w, t.y + t.h); ctx.lineTo(t.x, t.y + t.h); ctx.closePath(); ctx.fill();
  if (pos) { // рост по поверхности скоса
    ctx.strokeStyle = 'rgba(244,238,222,0.85)'; ctx.lineWidth = t.w * 0.14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(t.x + t.w * 0.2, t.y + t.h * 0.35); ctx.lineTo(t.x + t.w * 0.8, t.y + t.h * 0.53); ctx.stroke();
  }
  ctx.restore();
  tubeGlass(ctx, t.x, t.y, t.w, t.h);
}

function drawStab(ctx, rect, task) {
  const t = tubeRect(rect), rand = rng(task.seed);
  const level = t.y + t.h * 0.22, end = t.y + t.h * 0.84, mx = t.x + t.w / 2;
  ctx.save(); clipTube(ctx, t);
  ctx.fillStyle = 'rgba(232,218,170,0.88)'; ctx.fillRect(t.x, level, t.w, t.h);
  if (task.out === 'pos') {
    for (let i = 0; i < 70; i++) {
      const y = level + rand() * (end - level + t.w * 0.3), x = mx + (rand() - 0.5) * t.w * 1.1;
      ctx.fillStyle = `rgba(178,146,92,${0.08 + rand() * 0.12})`;
      ctx.beginPath(); ctx.arc(x, y, t.w * (0.18 + rand() * 0.2), 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(150,118,70,0.9)'; ctx.lineWidth = Math.max(1.5, t.w * 0.07); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(mx, level + 2); ctx.lineTo(mx + t.w * 0.03, end); ctx.stroke();
  ctx.restore();
  tubeGlass(ctx, t.x, t.y, t.w, t.h);
}

function drawCoag(ctx, rect, task) {
  const L = rect.h * 0.72, w = Math.min(rect.w * 0.3, L * 0.17);
  const cx = rect.x + rect.w / 2, cy = rect.y + rect.h * 0.52, deg = -55;
  const m = new DOMMatrix().translate(cx, cy).rotate(deg);
  ctx.save();
  ctx.setTransform(ctx.getTransform().multiply(m));
  const t = { x: -w / 2, y: -L / 2, w, h: L };
  ctx.save(); clipTube(ctx, t);
  if (task.out === 'pos') { // сгусток держит форму: поверхность поперёк пробирки
    ctx.fillStyle = 'rgba(226,186,104,0.95)'; ctx.fillRect(t.x, L / 2 - L * 0.3, w, L * 0.3);
    ctx.strokeStyle = 'rgba(255,240,205,0.6)'; ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(t.x, L / 2 - L * 0.3 + i * L * 0.055); ctx.lineTo(t.x + w, L / 2 - L * 0.28 + i * L * 0.05); ctx.stroke(); }
    ctx.restore();
  } else { // жидкость: поверхность горизонтальна
    ctx.restore();
    ctx.save(); clipTube(ctx, t);
    const bottom = m.transformPoint({ x: 0, y: L / 2 });
    ctx.setTransform(new DOMMatrix());
    ctx.fillStyle = 'rgba(240,214,150,0.8)';
    const level = bottom.y - L * 0.21;
    ctx.fillRect(0, level, ctx.canvas.width, ctx.canvas.height);
    ctx.restore(); // вернуло и поворот пробирки
  }
  tubeGlass(ctx, t.x, t.y, t.w, t.h, '#C9D6E8');
  ctx.restore();
}

function drawOxidase(ctx, rect, task, L) {
  const pw = Math.min(rect.w * 0.8, rect.h * 1.4), ph = pw * 0.55;
  const x = rect.x + (rect.w - pw) / 2, y = rect.y + (rect.h - ph) / 2 - rect.h * 0.04;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + 6, y + 8, pw, ph);
  ctx.fillStyle = '#F5F2EC'; ctx.fillRect(x, y, pw, ph);
  const wet = ctx.createRadialGradient(x + pw / 2, y + ph / 2, ph * 0.05, x + pw / 2, y + ph / 2, ph * 0.62);
  wet.addColorStop(0, 'rgba(200,205,226,0.75)'); wet.addColorStop(1, 'rgba(200,205,226,0)');
  ctx.fillStyle = wet; ctx.fillRect(x, y, pw, ph);
  const col = task.out === 'pos' ? '#3E2470' : task.v.late ? '#B39BCB' : '#E2D8C8';
  ctx.strokeStyle = col; ctx.lineWidth = ph * 0.11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + pw * 0.3, y + ph * 0.55); ctx.lineTo(x + pw * 0.66, y + ph * 0.45); ctx.stroke();
  // деревянная палочка
  ctx.strokeStyle = '#C8A46A'; ctx.lineWidth = ph * 0.06;
  ctx.beginPath(); ctx.moveTo(x + pw * 0.7, y + ph * 0.42); ctx.lineTo(x + pw * 1.02, y - ph * 0.12); ctx.stroke();
  ctx.fillStyle = '#F3DFB6'; ctx.font = `600 ${Math.max(12, ph * 0.13)}px Consolas, monospace`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillText(`⏱ ${task.v.sec} ${L.sec}`, x + pw / 2, y + ph + ph * 0.08);
}

function drawRack(ctx, rect, task) {
  const sugars = Object.entries(task.out).filter(([, v]) => v != null);
  const n = sugars.length;
  const h = rect.h * 0.7, w = Math.min(rect.w / (n * 1.9), h * 0.17);
  const gap = (rect.w - n * w) / (n + 1);
  sugars.forEach(([s, v], i) => {
    const t = { x: rect.x + gap + i * (w + gap), y: rect.y + rect.h * 0.1, w, h };
    const level = t.y + h * 0.15;
    ctx.save(); clipTube(ctx, t);
    ctx.fillStyle = v === 'neg' ? '#D9434F' : '#E8C640';
    ctx.fillRect(t.x, level, w, h);
    ctx.restore();
    // поплавок Дарема (перевёрнутая трубочка) с пузырём газа вверху
    const dw = w * 0.42, dh = h * 0.3, dx = t.x + (w - dw) / 2, dy = t.y + h * 0.58;
    ctx.strokeStyle = 'rgba(245,248,252,0.85)'; ctx.lineWidth = Math.max(1, w * 0.05);
    ctx.beginPath(); ctx.moveTo(dx, dy + dh); ctx.lineTo(dx, dy + dw / 2); ctx.arc(dx + dw / 2, dy + dw / 2, dw / 2, Math.PI, 0); ctx.lineTo(dx + dw, dy + dh); ctx.stroke();
    if (v === 'AG') {
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.beginPath(); ctx.moveTo(dx + 1, dy + dh * 0.42); ctx.lineTo(dx + 1, dy + dw / 2); ctx.arc(dx + dw / 2, dy + dw / 2, dw / 2 - 1, Math.PI, 0); ctx.lineTo(dx + dw - 1, dy + dh * 0.42);
      ctx.quadraticCurveTo(dx + dw / 2, dy + dh * 0.5, dx + 1, dy + dh * 0.42); ctx.fill();
    }
    tubeGlass(ctx, t.x, t.y, w, h);
    ctx.fillStyle = '#EDE8F2'; ctx.font = `600 ${Math.max(11, w * 0.42)}px Consolas, monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText(s[0].toUpperCase() + s.slice(1), t.x + w / 2, t.y + h + w * 0.25);
  });
}

/** Каталаза на стекле: капля 3 % H₂O₂ на колонии, пузырьки — если каталаза есть. */
function drawCatSlide(ctx, rect, task) {
  const rand = rng(task.seed);
  const gw = Math.min(rect.w * 0.9, rect.h * 2.6), gh = gw * 0.36;
  const gx = rect.x + (rect.w - gw) / 2, gy = rect.y + (rect.h - gh) / 2;
  ctx.fillStyle = 'rgba(214,230,240,0.22)'; ctx.strokeStyle = 'rgba(230,240,248,0.6)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(gx, gy, gw * 0.16, gh);
  const cx = gx + gw * 0.58, cy = gy + gh / 2, R = gh * 0.4;
  ctx.fillStyle = task.org.colony;
  ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.32, R * 0.26, 0, 0, Math.PI * 2); ctx.fill();
  const dg = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.05, cx, cy, R);
  dg.addColorStop(0, 'rgba(255,255,255,0.55)'); dg.addColorStop(0.5, 'rgba(210,230,245,0.22)'); dg.addColorStop(1, 'rgba(190,215,235,0.35)');
  ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.82, 0, 0, Math.PI * 2); ctx.fill();
  if (task.out !== 'pos') return;
  for (let i = 0; i < 70; i++) {
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * 0.85;
    const x = cx + Math.cos(a) * d * R, y = cy + Math.sin(a) * d * R * 0.8, r = R * (0.04 + rand() * 0.11);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = Math.max(1, r * 0.18); ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
}

function shade(color, d) {
  if (!color.startsWith('#')) return color;
  const n = parseInt(color.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, v + d)));
  return `rgb(${c.join(',')})`;
}
