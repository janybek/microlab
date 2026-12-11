// ИФА (непрямой, на IgG): «Поставь анализ» (шаги по порядку → планшет и ОП) и «Прочитай планшет»
// (достоверность по контролям, cut-off, + / − / серая зона). Правила — molec-data.js (проверить преподавателю).
import { t, tr, lang, onLang } from './i18n.js';
import { ELISA, ELISA_STEPS, ELISA_ERR, ELISA_THEORY } from './molec-data.js';
import { showNext } from './pcr.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const r3 = (x) => Math.round(x * 1000) / 1000;
const fmt = (x) => (lang === 'ru' ? x.toFixed(3).replace('.', ',') : x.toFixed(3));
const rnd = (a, b) => a + Math.random() * (b - a);
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const SHELF = ['sample', 'inc', 'wash', 'conj', 'substrate', 'dark', 'stop', 'read'];
const N_SAMPLES = 6;

/** Правильный ответ по числам: достоверность, cut-off, классы образцов. */
export function readPlate(p) {
  const nc = r3(mean(p.nc)), pc = r3(mean(p.pc));
  const valid = !p.blue && nc < ELISA.ncMax && pc > ELISA.pcMin;
  const cut = r3(nc + ELISA.cutAdd);
  const classes = p.s.map((od) => (od >= cut * (1 + ELISA.gray) ? 'pos' : od <= cut * (1 - ELISA.gray) ? 'neg' : 'gray'));
  return { nc, pc, valid, cut, classes };
}
/** Ошибки протокола и что они делают с ОП. */
export function protocolEffects(seq) {
  const steps = seq.filter((s) => s !== 'read');
  const iS = steps.indexOf('sample'), iC = steps.indexOf('conj'), iT = steps.indexOf('substrate'), iStop = steps.indexOf('stop');
  const between = (a, b, x) => a >= 0 && b > a && steps.slice(a + 1, b).includes(x);
  const err = [], fx = { mult: 1, add: 0, colourless: false, blue: false, noSample: false };
  if (iS < 0) { err.push('noSample'); fx.noSample = true; }
  if (iC < 0 || (iT >= 0 && iC > iT)) { err.push('noConj'); fx.colourless = true; }
  if (iT < 0) { err.push('noSubstrate'); fx.colourless = true; }
  if (iS >= 0 && iC > iS) {
    if (!between(iS, iC, 'inc')) { err.push('noInc1'); fx.mult *= 0.35; }
    if (!between(iS, iC, 'wash')) { err.push('noWash1'); fx.add += 0.6; }
  }
  if (iC >= 0 && iT > iC) {
    if (!between(iC, iT, 'inc')) { err.push('noInc2'); fx.mult *= 0.35; }
    if (!between(iC, iT, 'wash')) { err.push('noWash2'); fx.add += 1.5; }
  }
  if (iT >= 0 && !between(iT, iStop >= 0 ? iStop : steps.length, 'dark')) { err.push('noDark'); fx.mult *= 0.6; }
  if (iStop < 0) { err.push('noStop'); fx.blue = true; }
  else if (iT >= 0 && iStop < iT) fx.colourless = true;
  if (!err.length && seq.join() !== ELISA.order.join()) err.push('order');
  if (err.length === 1 && err[0] === 'order' && fx.colourless) fx.colourless = true;
  return { err, fx };
}

export function initElisa() {
  const $ = (id) => document.getElementById(id);
  const canvas = $('elisaPlate');
  const st = { mode: 'set', n: 0, cs: null, score: { done: 0, ok: 0 } };

  /** Настоящие ОП правильно поставленного анализа. */
  function truePlate() {
    for (;;) {
      const nc = [0, 0, 0].map(() => r3(rnd(0.04, 0.11)));
      const cut = r3(r3(mean(nc)) + ELISA.cutAdd);
      const kinds = ['pos', 'neg', 'pos', 'neg', Math.random() < 0.6 ? 'gray' : 'pos', Math.random() < 0.5 ? 'neg' : 'pos'].sort(() => Math.random() - 0.5);
      const s = kinds.map((k) => r3(cut * (k === 'pos' ? rnd(1.3, 6) : k === 'neg' ? rnd(0.25, 0.8) : rnd(0.94, 1.06))));
      const p = { nc, pc: [r3(rnd(1.5, 2.2)), r3(rnd(1.5, 2.2))], s, blue: false };
      const rd = readPlate(p);
      if (rd.classes.join() === kinds.join()) return p;
    }
  }
  function apply(p, fx) {
    const f = (od) => {
      if (fx.colourless) return r3(rnd(0.03, 0.06));
      if (fx.noSample) return r3(rnd(0.04, 0.08) + fx.add * 0.2);
      return r3(od * fx.mult + fx.add * rnd(0.85, 1.15));
    };
    return { nc: p.nc.map(f), pc: p.pc.map(f), s: p.s.map(f), blue: fx.blue && !fx.colourless };
  }
  function newCase({ scenario = null } = {}) {
    if (scenario) st.mode = 'read';
    const cs = { n: ++st.n, seq: [], finished: false, ans: { valid: null, cut: '', cls: {} }, checked: false, err: [], truth: truePlate() };
    if (st.mode === 'read') {
      const sc = scenario ?? ['valid', 'valid', 'ncHigh', 'pcLow'][Math.floor(Math.random() * 4)];
      const p = structuredClone(cs.truth);
      if (sc === 'ncHigh') p.nc = p.nc.map(() => r3(rnd(0.25, 0.45)));
      if (sc === 'pcLow') p.pc = p.pc.map(() => r3(rnd(0.35, 0.7)));
      cs.plate = p; cs.finished = true;
    }
    st.cs = cs;
    render();
  }
  const expected = () => readPlate(st.cs.plate);
  const answered = () => {
    const a = st.cs.ans;
    if (a.valid === 'no') return true;
    return a.valid === 'yes' && a.cut.trim() !== '' && Object.keys(a.cls).length === N_SAMPLES;
  };
  function verdict() {
    const ex = expected(), a = st.cs.ans, issues = [];
    const validRight = (a.valid === 'yes') === ex.valid;
    if (!validRight) issues.push(ex.valid ? t('elisaWasValid') : t('elisaWasInvalid'));
    let cutRight = true, wrongS = [];
    if (ex.valid && a.valid === 'yes') {
      const v = parseFloat(a.cut.replace(',', '.'));
      cutRight = Number.isFinite(v) && Math.abs(v - ex.cut) <= 0.006;
      if (!cutRight) issues.push(t('elisaCutBad', { x: fmt(ex.cut) }));
      wrongS = ex.classes.map((c, i) => (a.cls[i + 1] === c ? null : i + 1)).filter(Boolean);
      if (wrongS.length) issues.push(t('elisaClsBad', { x: wrongS.join(', ') }));
    }
    return { ex, readRight: !issues.length, issues, wrongS };
  }

  /* ---------- действия ---------- */
  $('elisaShelf').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-step]');
    const { cs } = st;
    if (!b || cs.finished) return;
    cs.seq.push(b.dataset.step);
    if (b.dataset.step === 'read') {
      const r = protocolEffects(cs.seq);
      cs.err = r.err; cs.plate = apply(cs.truth, r.fx); cs.finished = true;
    }
    render();
    if (cs.finished) showNext($('elisaAnsBox'), $('elisaPlate'));
  });
  $('elisaUndo').addEventListener('click', () => { if (!st.cs.finished && st.cs.seq.length) { st.cs.seq.pop(); render(); } });
  $('elisaModes').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-mode]');
    if (b && b.dataset.mode !== st.mode) { st.mode = b.dataset.mode; newCase(); }
  });
  $('elisaAnsBox').addEventListener('change', (e) => {
    const i = e.target, a = st.cs.ans;
    if (i.name === 'elisaValid') { a.valid = i.value; $('elisaDetail').hidden = i.value !== 'yes'; }
    else if (i.name.startsWith('el-')) a.cls[i.name.slice(3)] = i.value;
    updCheck();
  });
  $('elisaCut').addEventListener('input', () => { st.cs.ans.cut = $('elisaCut').value; updCheck(); });
  function updCheck() {
    const { cs } = st, a = cs.ans;
    $('elisaCheck').disabled = !answered() || cs.checked;
    let need = '';
    if (cs.finished && !cs.checked && !answered()) {
      if (!a.valid) need = t('elisaNeedValid');
      else if (!a.cut.trim()) need = t('elisaNeedCut');
      else need = t('elisaNeedSamples', { n: N_SAMPLES - Object.keys(a.cls).length });
    }
    $('elisaNeed').textContent = need;
  }
  $('elisaCheck').addEventListener('click', () => {
    const { cs } = st;
    if (!answered() || cs.checked) return;
    cs.checked = true;
    st.score.done++;
    if (verdict().readRight && !cs.err.length) st.score.ok++;
    render();
    $('elisaResult').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  $('elisaNew').addEventListener('click', () => newCase());

  /* ---------- отрисовка ---------- */
  function render() {
    const { cs } = st;
    document.querySelectorAll('#elisaModes button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === st.mode)));
    $('elisaSetBox').hidden = st.mode !== 'set';
    $('elisaReadHelp').hidden = st.mode !== 'read';
    $('elisaScore').innerHTML = t('procScore', st.score);
    $('elisaTask').innerHTML = t(st.mode === 'set' ? 'elisaTaskSet' : 'elisaTaskRead', { n: cs.n });
    $('elisaShelf').innerHTML = SHELF.map((k) => `<button type="button" class="ghost-btn" data-step="${k}"${cs.finished ? ' disabled' : ''}>${esc(tr(ELISA_STEPS[k]))}</button>`).join('');
    $('elisaUndo').disabled = cs.finished || !cs.seq.length;
    const mark = cs.checked && cs.err.length;
    $('elisaProtoH').hidden = !cs.seq.length;
    $('elisaProto').innerHTML = cs.seq.map((k) => `<li>${esc(tr(ELISA_STEPS[k]))}</li>`).join('');
    $('elisaProto').classList.toggle('err', !!mark);
    // таблица ОП
    const tb = $('elisaTable');
    tb.hidden = !cs.finished;
    if (cs.finished) {
      const p = cs.plate;
      const rows = [...p.nc.map((v, i) => [`${t('wellNC')} ${i + 1}`, v]), ...p.pc.map((v, i) => [`${t('wellPC')} ${i + 1}`, v]), ...p.s.map((v, i) => [`${t('wellS')} ${i + 1}`, v])];
      tb.innerHTML = `<tr><th>${t('elisaWell')}</th><th>${t('elisaOD')}</th></tr>${rows.map(([n, v]) => `<tr><td>${esc(n)}</td><td>${fmt(v)}</td></tr>`).join('')}`;
    }
    // ответ
    $('elisaAnsBox').hidden = !cs.finished;
    const lock = cs.checked ? ' disabled' : '';
    $('elisaValidOpts').innerHTML = ['yes', 'no'].map((k) => `<label><input type="radio" name="elisaValid" value="${k}"${cs.ans.valid === k ? ' checked' : ''}${lock}><span>${t(k === 'yes' ? 'elisaYes' : 'elisaNo')}</span></label>`).join('');
    $('elisaDetail').hidden = cs.ans.valid !== 'yes';
    $('elisaCut').value = cs.ans.cut; $('elisaCut').disabled = cs.checked;
    $('elisaSamples').innerHTML = Array.from({ length: N_SAMPLES }, (_, i) => i + 1).map((k) => `<div class="hiss-row"><span class="hiss-name">${k}</span><fieldset class="chips">${
      ['pos', 'neg', 'gray'].map((c) => `<label><input type="radio" name="el-${k}" value="${c}"${cs.ans.cls[k] === c ? ' checked' : ''}${lock}><span>${t('cls_' + c)}</span></label>`).join('')}</fieldset></div>`).join('');
    updCheck();
    const box = $('elisaResult');
    box.hidden = !cs.checked;
    if (cs.checked) {
      const v = verdict(), ex = v.ex, ok = v.readRight && !cs.err.length;
      const parts = [`<h3>${ok ? t('right') : t('wrong')}</h3>`];
      if (st.mode === 'set') {
        parts.push(cs.err.length ? `<p><b>${t('procErrH')}</b></p><ul>${cs.err.map((k) => `<li>${esc(tr(ELISA_ERR[k]).replace('{x}', ELISA.order.map((s) => tr(ELISA_STEPS[s])).join(' → ')))}</li>`).join('')}</ul>` : `<p>${t('elisaNoErr')}</p>`);
        parts.push(`<p>${v.readRight ? t('pcrReadOk') : t('elisaReadBad')}</p>`);
      }
      if (v.issues.length) parts.push(`<ul>${v.issues.map((x) => `<li>${x}</li>`).join('')}</ul>`);
      parts.push(`<p>${cs.plate.blue ? t('elisaBlue') : t(ex.valid ? 'elisaValidWhy' : 'elisaInvalidWhy', { nc: fmt(ex.nc), pc: fmt(ex.pc), ncMax: fmt(ELISA.ncMax), pcMin: fmt(ELISA.pcMin) })}</p>`);
      if (ex.valid) parts.push(`<p>${t('elisaCutWhy', { nc: fmt(ex.nc), add: fmt(ELISA.cutAdd), cut: fmt(ex.cut), hi: fmt(r3(ex.cut * 1.1)), lo: fmt(r3(ex.cut * 0.9)) })}</p>`);
      box.className = `result ${ok ? 'ok' : 'bad'}`;
      box.innerHTML = parts.join('');
    }
    $('elisaTheory').innerHTML = ELISA_THEORY[lang].map((x) => `<li>${esc(x)}</li>`).join('');
    draw();
  }

  function wellColor(od, blue) {
    if (od == null) return '#F4F1EA';
    const a = Math.max(0, Math.min(1, (od - 0.03) / 1.8));
    if (blue) return `rgb(${244 - 200 * a | 0},${241 - 140 * a | 0},${234 - 20 * a | 0})`;
    return `rgb(${244 - 4 * a | 0},${241 - 40 * a | 0},${234 - 215 * a | 0})`;
  }
  function draw() {
    const dpr = devicePixelRatio, w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w < 20 || h < 20 || !st.cs) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const c = canvas.getContext('2d');
    c.clearRect(0, 0, w, h);
    const cols = 12, rows = 8, pad = 0.06;
    const cell = Math.min((w * (1 - 2 * pad)) / (cols + 1), (h * 0.84) / (rows + 1));
    const pw = cell * (cols + 1), ph = cell * (rows + 1), px = (w - pw) / 2, py = (h - ph) / 2 - cell * 0.3;
    c.fillStyle = '#E9E6EF'; c.strokeStyle = '#B9B2C6'; c.lineWidth = 2 * dpr;
    c.beginPath(); c.roundRect(px - cell * 0.2, py - cell * 0.2, pw + cell * 0.4, ph + cell * 0.4, cell * 0.4); c.fill(); c.stroke();
    c.fillStyle = '#5D5368'; c.font = `600 ${Math.round(cell * 0.36)}px Consolas, monospace`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < cols; i++) c.fillText(String(i + 1), px + cell * (i + 1.5), py + cell * 0.5);
    for (let j = 0; j < rows; j++) c.fillText('ABCDEFGH'[j], px + cell * 0.5, py + cell * (j + 1.5));
    // раскладка: столбец 1 — К− (A–C), К+ (D–E); столбец 2 — образцы 1–6 (A–F)
    const od = {};
    const p = st.cs.finished ? st.cs.plate : null;
    const filled = st.cs.seq.includes('sample') || st.cs.finished;
    [0, 1, 2].forEach((i) => { od[`0-${i}`] = p ? p.nc[i] : filled ? 0 : null; });
    [0, 1].forEach((i) => { od[`0-${i + 3}`] = p ? p.pc[i] : filled ? 0 : null; });
    for (let i = 0; i < N_SAMPLES; i++) od[`1-${i}`] = p ? p.s[i] : filled ? 0 : null;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const v = od[`${i}-${j}`], x = px + cell * (i + 1.5), y = py + cell * (j + 1.5);
      c.beginPath(); c.arc(x, y, cell * 0.4, 0, Math.PI * 2);
      c.fillStyle = v == null ? '#F7F5FA' : p ? wellColor(v, p.blue) : '#F1EEE6';
      c.fill(); c.strokeStyle = v == null ? '#CFC8DA' : '#8F86A0'; c.lineWidth = 1.2 * dpr; c.stroke();
    }
    c.fillStyle = '#5D5368'; c.font = `600 ${Math.round(cell * 0.3)}px Manrope, Segoe UI, sans-serif`; c.textAlign = 'left';
    c.fillText(`1: ${t('wellNC')} A–C, ${t('wellPC')} D–E`, px + cell * 3.2, py + ph + cell * 0.55);
    c.fillText(`2: ${t('wellS')} 1–6 (A–F)`, px + cell * 8.6, py + ph + cell * 0.55);
  }

  new ResizeObserver(draw).observe(canvas);
  onLang(render);
  newCase();
  window.__elisa = {
    setCase: (o = {}) => newCase(o),
    current: () => {
      const cs = st.cs, ex = cs.finished ? expected() : null;
      return { mode: st.mode, finished: cs.finished, valid: ex?.valid, cut: ex?.cut, classes: ex?.classes, err: cs.err, seq: cs.seq };
    },
    score: () => st.score,
  };
  return { redraw: draw };
}
