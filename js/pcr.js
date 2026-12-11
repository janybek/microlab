// ПЦР: «Поставь реакцию» (смесь, контроли, программа амплификатора → гель) и «Прочитай гель».
// Числа и правила — в molec-data.js (проверить преподавателю). Гель — схематичный рисунок.
import { t, tr, lang, onLang } from './i18n.js';
import { PCR, PCR_PATHOGENS, PCR_TEXT, PCR_THEORY } from './molec-data.js';

/** После запуска: на телефоне (одна колонка) показать результат, на компьютере — блок ответа. */
export function showNext(ansBox, stage) {
  const oneCol = matchMedia('(max-width: 900px)').matches;
  (oneCol ? stage : ansBox).scrollIntoView({ behavior: 'smooth', block: oneCol ? 'start' : 'nearest' });
}
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
const T = PCR.target;
const has = (lane) => lane.some((b) => b.bp === T);
const EXTRA = [{ bp: 180, i: 0.55 }, { bp: 650, i: 0.45 }, { bp: 900, i: 0.3 }];
const SCENARIOS = ['pos', 'neg', 'contam', 'kposFail', 'wrongSize'];

/** Гель по постановке. Возвращает { lanes, errors }. lanes: P, N, S — массивы полос или null (дорожки нет). */
export function simulatePcr(set, truth) {
  const errors = [];
  const missing = (x) => ({ ru: `Не добавлено: ${x.ru}. ${x.why.ru}`, en: `Missing: ${x.en}. ${x.why.en}` });
  for (const c of PCR.components) if (!set.comps.includes(c)) errors.push(missing(PCR_TEXT.comp[c]));
  for (const k of ['kpos', 'kneg']) if (!set.ctrls.includes(k)) errors.push(missing(PCR_TEXT.ctrl[k]));
  const essentialMissing = PCR.essential.some((c) => !set.comps.includes(c));
  let I = set.comps.includes('water') ? 1 : 0.6, none = essentialMissing, extra = false, smear = false;
  if (set.den !== '95') { errors.push(PCR_TEXT.den.why); none = true; }
  if (set.ext !== '72') { errors.push(PCR_TEXT.ext.why); if (set.ext === '94') none = true; else I *= 0.4; }
  if (set.ann < PCR.annOk[0]) { errors.push(PCR_TEXT.annLow); extra = true; }
  else if (set.ann > PCR.annOk[1]) { errors.push(PCR_TEXT.annHigh); if (set.ann > PCR.annWeak) none = true; else I *= 0.35; }
  if (set.cyc < PCR.cycOk[0]) { errors.push(PCR_TEXT.cycLow); if (set.cyc < 20) none = true; else I *= 0.4; }
  else if (set.cyc > PCR.cycOk[1]) { errors.push(PCR_TEXT.cycHigh); extra = true; smear = true; }
  const lane = (target, dna) => {
    if (none || !dna) return [];
    const b = target ? [{ bp: T, i: I }] : [];
    if (extra && dna === 'human') b.push(...EXTRA.map((x) => ({ bp: x.bp, i: x.i * I })));
    return b;
  };
  return {
    errors,
    smear: smear && !none,
    lanes: {
      P: set.ctrls.includes('kpos') ? lane(true, 'plasmid') : null,
      N: set.ctrls.includes('kneg') ? lane(false, null) : null,
      S: lane(truth === 'pos', set.comps.includes('template') ? 'human' : null),
    },
  };
}
/** Что правильно сказать по гелю. */
export function readGel(lanes) {
  if (!lanes.P || !has(lanes.P)) return { ans: 'invalid', why: 'noKpos' };
  if (!lanes.N || lanes.N.length) return { ans: 'invalid', why: 'noKneg' };
  if (has(lanes.S)) return { ans: 'pos', why: 'pos' };
  return { ans: 'neg', why: lanes.S.length ? 'wrongSize' : 'neg' };
}

export function initPcr() {
  const $ = (id) => document.getElementById(id);
  const canvas = $('pcrGel');
  const st = { mode: 'set', n: 0, cs: null, score: { done: 0, ok: 0 } };

  function newCase({ truth = null, scenario = null } = {}) {
    if (scenario) st.mode = 'read';
    else if (truth) st.mode = 'set';
    const cs = { n: ++st.n, path: pick(PCR_PATHOGENS), ans: null, checked: false, ran: false, smear: false, errors: [] };
    if (st.mode === 'set') {
      cs.truth = truth ?? pick(['pos', 'neg']);
      cs.lanes = { P: [], N: [], S: [] };
    } else {
      const sc = scenario ?? pick(SCENARIOS);
      cs.scenario = sc;
      const b = (bp, i = 1) => ({ bp, i });
      const L = {
        pos: { P: [b(T)], N: [], S: [b(T, 0.6 + Math.random() * 0.4)] },
        neg: { P: [b(T)], N: [], S: [] },
        contam: { P: [b(T)], N: [b(T, 0.45)], S: Math.random() < 0.5 ? [b(T)] : [] },
        kposFail: { P: [], N: [], S: Math.random() < 0.5 ? [b(T)] : [] },
        wrongSize: { P: [b(T)], N: [], S: [b(pick([250, 650]), 0.8)] },
      }[sc];
      cs.lanes = L; cs.ran = true;
      cs.truth = has(L.S) ? 'pos' : 'neg';
    }
    st.cs = cs;
    if (st.mode === 'set') resetSetup();
    render();
  }
  function resetSetup() {
    document.querySelectorAll('#pcrSetBox input[type="checkbox"]').forEach((i) => { i.checked = false; i.disabled = false; });
    ['pcrDen', 'pcrExt', 'pcrAnn', 'pcrCyc'].forEach((id) => { $(id).value = ''; $(id).disabled = false; });
  }
  const setup = () => ({
    comps: [...document.querySelectorAll('input[name="pcrComp"]:checked')].map((i) => i.value),
    ctrls: [...document.querySelectorAll('input[name="pcrCtrl"]:checked')].map((i) => i.value),
    den: $('pcrDen').value, ext: $('pcrExt').value, ann: +$('pcrAnn').value, cyc: +$('pcrCyc').value,
  });
  const ready = () => {
    const s = setup();
    return s.comps.length > 0 && s.den && s.ext && $('pcrAnn').value !== '' && $('pcrCyc').value !== '';
  };
  const expected = () => readGel(st.cs.lanes);

  /* ---------- полки ---------- */
  function buildShelf() {
    const keep = st.cs && !st.cs.ran ? setup() : null;
    const chk = (name, key, label) => `<label><input type="checkbox" name="${name}" value="${key}"><span>${esc(label)}</span></label>`;
    $('pcrComps').innerHTML = `<fieldset class="chips stack">${PCR.components.map((c) => chk('pcrComp', c, tr(PCR_TEXT.comp[c]))).join('')}</fieldset>`;
    $('pcrCtrls').innerHTML = `<fieldset class="chips stack">${['kpos', 'kneg'].map((c) => chk('pcrCtrl', c, tr(PCR_TEXT.ctrl[c]))).join('')}</fieldset>`;
    const opts = (vals) => `<option value="">—</option>${vals.map((v) => `<option value="${v}">${v} °C</option>`).join('')}`;
    $('pcrDen').innerHTML = opts(PCR.den); $('pcrExt').innerHTML = opts(PCR.ext);
    if (keep) {
      document.querySelectorAll('input[name="pcrComp"]').forEach((i) => { i.checked = keep.comps.includes(i.value); });
      document.querySelectorAll('input[name="pcrCtrl"]').forEach((i) => { i.checked = keep.ctrls.includes(i.value); });
      $('pcrDen').value = keep.den; $('pcrExt').value = keep.ext;
    }
  }
  $('pcrSetBox').addEventListener('input', () => { $('pcrRun').disabled = !ready() || st.cs.ran; });
  $('pcrSetBox').addEventListener('change', () => { $('pcrRun').disabled = !ready() || st.cs.ran; });
  $('pcrRun').addEventListener('click', () => {
    const { cs } = st;
    if (!ready() || cs.ran) return;
    const r = simulatePcr(setup(), cs.truth);
    Object.assign(cs, { lanes: r.lanes, errors: r.errors, smear: r.smear, ran: true });
    render();
    showNext($('pcrAnsBox'), canvas);
  });
  $('pcrModes').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-mode]');
    if (b && b.dataset.mode !== st.mode) { st.mode = b.dataset.mode; newCase(); }
  });
  $('pcrAns').addEventListener('change', (e) => { if (e.target.name === 'pcrAns') { st.cs.ans = e.target.value; $('pcrCheck').disabled = st.cs.checked; $('pcrNeed').textContent = ''; } });
  $('pcrCheck').addEventListener('click', () => {
    const { cs } = st;
    if (!cs.ans || cs.checked) return;
    cs.checked = true;
    st.score.done++;
    if (cs.ans === expected().ans && !cs.errors.length) st.score.ok++;
    render();
    $('pcrResult').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  $('pcrNew').addEventListener('click', () => newCase());

  /* ---------- отрисовка ---------- */
  function render() {
    const { cs } = st;
    document.querySelectorAll('#pcrModes button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === st.mode)));
    $('pcrSetBox').hidden = st.mode !== 'set';
    $('pcrReadHelp').hidden = st.mode !== 'read';
    $('pcrScore').innerHTML = t('procScore', st.score);
    $('pcrTask').innerHTML = t(st.mode === 'set' ? 'pcrTaskSet' : 'pcrTaskRead', { n: cs.n, path: esc(tr(cs.path)), t: T });
    document.querySelectorAll('#pcrSetBox input, #pcrSetBox select').forEach((i) => { i.disabled = cs.ran && st.mode === 'set'; });
    $('pcrRun').disabled = !ready() || cs.ran;
    $('pcrAnsBox').hidden = !cs.ran;
    const lock = cs.checked ? ' disabled' : '';
    $('pcrAns').innerHTML = `<fieldset class="chips stack">${['pos', 'neg', 'invalid'].map((k) =>
      `<label><input type="radio" name="pcrAns" value="${k}"${cs.ans === k ? ' checked' : ''}${lock}><span>${esc(tr(PCR_TEXT.answers[k]))}</span></label>`).join('')}</fieldset>`;
    $('pcrCheck').disabled = !cs.ans || cs.checked;
    $('pcrNeed').textContent = cs.ran && !cs.checked && !cs.ans ? t('pcrNeed') : '';
    const box = $('pcrResult');
    box.hidden = !cs.checked;
    if (cs.checked) {
      const ex = expected(), readRight = cs.ans === ex.ans, ok = readRight && !cs.errors.length;
      const parts = [`<h3>${ok ? t('right') : t('wrong')}</h3>`];
      if (st.mode === 'set') {
        parts.push(cs.errors.length ? `<p><b>${t('procErrH')}</b></p><ul>${cs.errors.map((x) => `<li>${esc(tr(x))}</li>`).join('')}</ul>` : `<p>${t('pcrNoErr')}</p>`);
        parts.push(`<p>${readRight ? t('pcrReadOk') : t('pcrReadBad', { x: esc(tr(PCR_TEXT.answers[ex.ans])) })}</p>`);
      } else if (!readRight) parts.push(`<p>${t('pcrRight', { x: esc(tr(PCR_TEXT.answers[ex.ans])) })}</p>`);
      parts.push(`<p>${esc(fill(tr(PCR_TEXT.explain[ex.why]), { t: T }))}</p>`);
      if (st.mode === 'set') parts.push(`<p>${t(cs.truth === 'pos' ? 'pcrTruthPos' : 'pcrTruthNeg')}</p>`);
      box.className = `result ${ok ? 'ok' : 'bad'}`;
      box.innerHTML = parts.join('');
    }
    $('pcrTheory').innerHTML = PCR_THEORY[lang].map((x) => `<li>${esc(x)}</li>`).join('');
    draw();
  }

  function draw() {
    const dpr = devicePixelRatio, w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w < 20 || h < 20 || !st.cs) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const c = canvas.getContext('2d'), s = Math.min(w / 640, h / 460);
    c.clearRect(0, 0, w, h);
    const gw = Math.min(w * 0.86, 560 * s), gh = h * 0.8, gx = (w - gw) / 2, gy = h * 0.1;
    // гель на УФ-столе
    c.fillStyle = '#0E0B1A'; c.fillRect(gx - 14 * s, gy - 14 * s, gw + 28 * s, gh + 28 * s);
    const g = c.createLinearGradient(0, gy, 0, gy + gh);
    g.addColorStop(0, '#2A1F4A'); g.addColorStop(1, '#1D1636');
    c.fillStyle = g; c.fillRect(gx, gy, gw, gh);
    const lanes = [['M', PCR.ladder.map((bp) => ({ bp, i: bp === 500 ? 1 : 0.55 }))], ['P', st.cs.lanes.P], ['N', st.cs.lanes.N], ['S', st.cs.lanes.S]];
    const lw = gw / (lanes.length + 0.6), top = gy + 34 * s, bot = gy + gh - 16 * s;
    const yOf = (bp) => top + (Math.log(1150) - Math.log(bp)) / (Math.log(1150) - Math.log(70)) * (bot - top);
    c.textAlign = 'center'; c.font = `600 ${Math.round(13 * s)}px Manrope, Segoe UI, sans-serif`;
    lanes.forEach(([key, bands], k) => {
      const cx = gx + lw * (k + 0.8), bw = lw * 0.62;
      c.fillStyle = '#0B0816'; c.fillRect(cx - bw / 2, gy + 12 * s, bw, 9 * s); // лунка
      c.fillStyle = '#F3DFB6'; c.fillText(bands ? t('lane' + key) : '—', cx, gy - 22 * s);
      if (!bands) return;
      if (st.cs.ran && key !== 'M' && st.cs.smear && bands.length) {
        const sg = c.createLinearGradient(0, top, 0, bot);
        sg.addColorStop(0, 'rgba(255,140,190,.05)'); sg.addColorStop(1, 'rgba(255,140,190,.28)');
        c.fillStyle = sg; c.fillRect(cx - bw / 2, top, bw, bot - top);
      }
      if (key !== 'M' && !st.cs.ran) return;
      for (const b of bands) {
        const y = yOf(b.bp), a = Math.max(0.15, Math.min(1, b.i));
        c.shadowColor = `rgba(255,120,190,${a})`; c.shadowBlur = 12 * s;
        c.fillStyle = `rgba(255,${170 + 60 * a | 0},${215 + 30 * a | 0},${0.25 + 0.75 * a})`;
        c.fillRect(cx - bw / 2 + 2 * s, y - 3.5 * s, bw - 4 * s, 7 * s);
        c.shadowBlur = 0;
      }
    });
    // подписи маркера
    c.textAlign = 'right'; c.font = `${Math.round(11 * s)}px Consolas, monospace`; c.fillStyle = '#C9C0D4';
    for (const bp of [100, 200, 300, 400, 500, 700, 1000]) c.fillText(`${bp}`, gx - 18 * s, yOf(bp) + 4 * s);
    c.fillText(t('bp'), gx - 18 * s, top - 16 * s);
    c.fillStyle = '#A99FB5'; c.textAlign = 'center';
    c.fillText('−', gx + gw / 2, gy + 8 * s); c.fillText('+', gx + gw / 2, gy + gh + 10 * s);
  }

  new ResizeObserver(draw).observe(canvas);
  onLang(() => { buildShelf(); render(); });
  buildShelf();
  newCase();
  window.__pcr = {
    setCase: (o) => newCase(o),
    current: () => ({ mode: st.mode, truth: st.cs.truth, ran: st.cs.ran, expected: st.cs.ran ? expected().ans : null,
      lanes: Object.fromEntries(Object.entries(st.cs.lanes).map(([k, v]) => [k, (v ?? []).map((b) => b.bp)])), errors: st.cs.errors.length }),
    score: () => st.score,
  };
  return { redraw: draw };
}
