import { gramMixSmear } from './organisms.js';
import { BACKGROUND } from './microscope.js';
import { t, tr, onLang, fmtTime } from './i18n.js';

// Границы времени обесцвечивания спиртом (секунды). Преподаватель может поправить под свою методичку.
const ALCOHOL_MIN = 10;   // меньше — грамотрицательные остаются фиолетовыми
const ALCOHOL_MAX = 90;   // больше — начинают обесцвечиваться грамположительные

// Реактивы. time — время по умолчанию, presets — кнопки быстрого выбора (секунды).
export const REAGENTS = [
  { key: 'fix', ru: 'Фиксация в пламени', en: 'Heat fixation', sub: 'провести мазок над горелкой', subEn: 'pass the slide over a burner', cap: 'flame' },
  { key: 'violet', ru: 'Генциановый фиолетовый', en: 'Crystal (gentian) violet', sub: 'основной краситель', subEn: 'primary stain', color: '#4B2380', time: 90, presets: [60, 90, 120],
    hint: 'По методике 1–2 мин, через фильтровальную бумагу.', hintEn: 'By the method 1–2 min, through filter paper.' },
  { key: 'lugol', ru: 'Раствор Люголя', en: 'Lugol’s iodine', sub: 'протрава (йод)', subEn: 'mordant (iodine)', color: '#8A5A12', time: 60, presets: [30, 60, 90],
    hint: 'По методике 1 мин.', hintEn: 'By the method 1 min.' },
  { key: 'alcohol', ru: 'Этиловый спирт 96°', en: 'Ethanol 96%', sub: 'обесцвечивание', subEn: 'decolorisation', color: '#E8E4EC', time: 30, max: 180, presets: [10, 30, 60, 120],
    hint: 'По методике 30–60 с, до прекращения отхождения красителя.', hintEn: 'By the method 30–60 s, until no more stain runs off.' },
  { key: 'water', ru: 'Промыть водой', en: 'Rinse with water', sub: '', subEn: '', cap: 'water' },
  { key: 'fuchsin', ru: 'Фуксин Пфейффера', en: 'Pfeiffer’s fuchsin', sub: 'дополнительный краситель', subEn: 'counterstain', color: '#C8326E', time: 90, presets: [60, 90, 120],
    hint: 'По методике 1–2 мин.', hintEn: 'By the method 1–2 min.' },
  { key: 'methylene', ru: 'Метиленовый синий', en: 'Methylene blue', sub: 'краситель Лёффлера', subEn: 'Löffler’s stain', color: '#2D4F9E', time: 60, presets: [60, 120],
    hint: 'Используется в других методах окраски.', hintEn: 'Used in other staining methods.' },
];
const R = Object.fromEntries(REAGENTS.map((r) => [r.key, r]));
// Порядок шагов по методике — для подсказки «следующий шаг».
const METHOD = ['fix', 'violet', 'lugol', 'alcohol', 'water', 'fuchsin', 'water'];

/** Цвет одной клетки после всех шагов протокола. */
export function stainCell(c, steps) {
  const isHost = c.kind === 'leuko' || c.kind === 'epi';
  const gram = isHost ? '-' : c.gram;
  let fixed = false, wet = false, violet = false, complex = false, counter = null, removed = false;
  for (const s of steps) {
    if (s.key === 'fix') { if (!wet) fixed = true; continue; }
    if (!wet) { wet = true; if (!fixed && c.v > 0.2) removed = true; }
    switch (s.key) {
      case 'violet': violet = true; complex = false; break;
      case 'lugol': if (violet) complex = true; break;
      case 'alcohol': {
        counter = null;
        if (!violet) break;
        if (gram === '+') {
          if (complex) { if (s.time > ALCOHOL_MAX && c.u < Math.min(1, (s.time - ALCOHOL_MAX) / 90)) violet = false; }
          else if (s.time > 5) violet = false;
        } else if (s.time >= ALCOHOL_MIN || c.u < s.time / ALCOHOL_MIN) violet = false;
        break;
      }
      case 'fuchsin': counter = 'pink'; break;
      case 'methylene': counter = 'blue'; break;
    }
  }
  if (removed) return 'hidden';
  if (violet) return 'violet';
  return counter ?? 'ghost';
}

function backgroundOf(steps) {
  let bg = 'none';
  for (const s of steps) {
    if (s.key === 'violet') bg = 'violet';
    if (s.key === 'alcohol') bg = 'none';
    if (s.key === 'fuchsin') bg = 'pink';
    if (s.key === 'methylene') bg = 'blue';
  }
  return bg;
}

/** Разбор протокола: список ошибок с объяснением. */
function review(steps) {
  const at = (k) => steps.findIndex((s) => s.key === k);
  const all = (k) => steps.filter((s) => s.key === k);
  const firstWet = steps.findIndex((s) => s.key !== 'fix');
  const notes = [];
  if (at('fix') === -1 || (firstWet !== -1 && at('fix') > firstWet)) notes.push(t('eNoFix'));
  if (at('violet') === -1) notes.push(t('eNoViolet'));
  const lastViolet = steps.map((s) => s.key).lastIndexOf('violet');
  const lugolAfter = steps.findIndex((s, i) => s.key === 'lugol' && i > lastViolet);
  if (at('violet') !== -1 && lugolAfter === -1) notes.push(t('eNoLugol'));
  const alc = all('alcohol');
  if (!alc.length) notes.push(t('eNoAlc'));
  const lastAlc = alc.at(-1);
  if (lastAlc && lastAlc.time < ALCOHOL_MIN) notes.push(t('eAlcShort', { t: fmtTime(lastAlc.time) }));
  if (alc.some((s) => s.time > ALCOHOL_MAX)) notes.push(t('eAlcLong', { t: fmtTime(Math.max(...alc.map((s) => s.time))) }));
  const lastAlcIdx = steps.map((s) => s.key).lastIndexOf('alcohol');
  if (lastAlcIdx !== -1 && at('lugol') > lastAlcIdx) notes.push(t('eLugolLate'));
  const fuchsinAfter = steps.some((s, i) => s.key === 'fuchsin' && i > lastAlcIdx);
  if (!fuchsinAfter) {
    if (at('fuchsin') !== -1) notes.push(t('eFuchsinEarly'));
    else if (at('methylene') !== -1) notes.push(t('eMethylene'));
    else notes.push(t('eNoFuchsin'));
  }
  return notes;
}

export function initLab(scope, refreshStatus) {
  let steps = [];
  let smear = gramMixSmear();
  let chosen = null;
  let checked = false;
  const $ = (id) => document.getElementById(id);

  // Полка
  const shelf = $('bottles');
  function buildShelf() {
    shelf.innerHTML = '';
    for (const r of REAGENTS) {
      const b = document.createElement('button');
      b.className = 'bottle';
      b.dataset.key = r.key;
      b.setAttribute('aria-pressed', String(chosen?.key === r.key));
      const cap = r.cap ? `<span class="cap ${r.cap}"></span>` : `<span class="cap" style="background:${r.color}"></span>`;
      b.innerHTML = `${cap}<span><span class="b-name">${tr(r)}</span><span class="b-sub">${tr(r, 'sub')}</span></span>`;
      b.addEventListener('click', () => choose(r));
      shelf.append(b);
    }
    suggest();
  }

  function choose(r) {
    if (!r.time) { closeDose(); add({ key: r.key }); return; }
    chosen = r;
    document.querySelectorAll('.bottle').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === r.key)));
    $('dose').hidden = false;
    $('doseTime').max = r.max ?? 300;
    $('doseTime').value = r.time;
    fillDose();
    $('doseApply').focus({ preventScroll: true });
  }
  function fillDose() {
    if (!chosen) return;
    $('doseName').textContent = tr(chosen);
    $('doseValue').textContent = fmtTime(+$('doseTime').value);
    $('doseHint').textContent = tr(chosen, 'hint');
    const pre = $('dosePresets');
    pre.innerHTML = '';
    for (const sec of chosen.presets ?? []) {
      const b = document.createElement('button');
      b.className = 'preset';
      b.textContent = fmtTime(sec);
      b.setAttribute('aria-pressed', String(+$('doseTime').value === sec));
      b.addEventListener('click', () => { $('doseTime').value = sec; fillDose(); });
      pre.append(b);
    }
  }
  function closeDose() {
    chosen = null; $('dose').hidden = true;
    document.querySelectorAll('.bottle').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  }
  $('doseTime').addEventListener('input', fillDose);
  $('doseApply').addEventListener('click', () => { if (chosen) add({ key: chosen.key, time: +$('doseTime').value }); closeDose(); });
  $('doseCancel').addEventListener('click', closeDose);
  $('dose').addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDose();
    if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') $('doseApply').click();
  });

  function add(step) { steps.push(step); checked = false; update(); }
  $('undoStep').addEventListener('click', () => { steps.pop(); checked = false; update(); });
  $('resetLab').addEventListener('click', () => {
    steps = []; smear = gramMixSmear(); closeDose(); checked = false;
    scope.setSample(smear, { colorOf: (c) => stainCell(c, steps), bg: BACKGROUND.none });
    update();
  });
  $('checkLab').addEventListener('click', () => { checked = true; check(); });
  $('hintToggle').addEventListener('change', suggest);

  /** Подсказка: подсветить следующий реактив по методике. */
  function suggest() {
    const on = $('hintToggle').checked;
    const box = $('nextHint');
    document.querySelectorAll('.bottle').forEach((b) => b.classList.remove('suggest'));
    if (!on) { box.hidden = true; return; }
    const keys = steps.map((s) => s.key);
    let i = 0;
    while (i < keys.length && i < METHOD.length && keys[i] === METHOD[i]) i++;
    box.hidden = false;
    if (i < keys.length) { box.textContent = t('hintOff'); return; }
    if (i >= METHOD.length) { box.textContent = t('hintDone'); return; }
    const r = R[METHOD[i]];
    box.textContent = t('nextHint', { x: tr(r) });
    shelf.querySelector(`.bottle[data-key="${r.key}"]`)?.classList.add('suggest');
  }

  function update() {
    const list = $('steps');
    list.innerHTML = '';
    steps.forEach((s, idx) => {
      const r = R[s.key];
      const li = document.createElement('li');
      const dot = r.cap === 'flame' ? '#E0662B' : r.cap === 'water' ? '#A9CBE2' : r.color;
      li.innerHTML = `<span class="dot" style="background:${dot}"></span><span>${tr(r)}</span><span class="t">${s.time ? fmtTime(s.time) : ''}</span>`;
      const del = document.createElement('button');
      del.className = 'del'; del.textContent = '×';
      del.setAttribute('aria-label', `${t('removeStep')}: ${tr(r)}`);
      del.title = t('removeStep');
      del.addEventListener('click', () => { steps.splice(idx, 1); checked = false; update(); });
      li.append(del);
      list.append(li);
    });
    $('stepsEmpty').hidden = steps.length > 0;
    $('undoStep').disabled = !steps.length;
    $('checkLab').disabled = !steps.length;
    $('labResult').hidden = true;
    const bg = backgroundOf(steps);
    scope.setStain({ colorOf: (c) => stainCell(c, steps), bg: BACKGROUND[bg], hostColor: 'pink' });
    paintSmear();
    suggest();
    refreshStatus();
  }

  function paintSmear() {
    const RGB = { violet: [75, 35, 128], pink: [205, 80, 135], blue: [50, 85, 165], ghost: [232, 228, 222] };
    const microbes = smear.filter((c) => c.gram);
    let n = 0; const sum = [0, 0, 0];
    for (const c of microbes) {
      const col = stainCell(c, steps);
      if (col === 'hidden') continue;
      n++; RGB[col].forEach((v, i) => { sum[i] += v; });
    }
    const last = steps.at(-1)?.key;
    let [r, g, b] = n ? sum.map((v) => v / n) : [232, 228, 222];
    if (last === 'lugol') { r = r * 0.6 + 138 * 0.4; g = g * 0.6 + 90 * 0.4; b = b * 0.6 + 18 * 0.4; }
    const alpha = 0.25 + 0.6 * (n / microbes.length);
    $('smear').style.background = `rgba(${r | 0},${g | 0},${b | 0},${alpha.toFixed(2)})`;
  }

  function check() {
    const microbes = smear.filter((c) => c.gram);
    const pos = microbes.filter((c) => c.gram === '+'), neg = microbes.filter((c) => c.gram === '-');
    const share = (arr, want) => {
      const vis = arr.filter((c) => stainCell(c, steps) !== 'hidden');
      return { ok: vis.length ? vis.filter((c) => stainCell(c, steps) === want).length / vis.length : 0, vis: vis.length / arr.length };
    };
    const p = share(pos, 'violet'), q = share(neg, 'pink');
    const notes = review(steps);
    const good = p.ok >= 0.9 && q.ok >= 0.9 && p.vis > 0.5 && !notes.length;
    const pct = (v) => `${Math.round(v * 100)}%`;
    const box = $('labResult');
    box.className = `result ${good ? 'ok' : 'bad'}`;
    box.innerHTML = `
      <h3>${good ? t('gramOk') : t('gramBad')}</h3>
      <div class="meter"><span>${t('mSaur')}</span><b>${pct(p.ok)}</b></div>
      <div class="meter"><span>${t('mEcol')}</span><b>${pct(q.ok)}</b></div>
      <div class="meter"><span>${t('mLeft')}</span><b>${pct((p.vis + q.vis) / 2)}</b></div>
      <ul>${(notes.length ? notes : [t('gramPerfect')]).map((x) => `<li>${x}</li>`).join('')}</ul>
      ${scope.obj !== 100 || !scope.oil ? `<p>${t('tipOil')}</p>` : ''}`;
    box.hidden = false;
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  onLang(() => {
    const c = chosen;
    buildShelf();
    if (c) { chosen = c; fillDose(); }
    update();
    if (checked) check();
  });

  buildShelf();
  scope.setSample(smear, { colorOf: (c) => stainCell(c, steps), bg: BACKGROUND.none });
  update();
}
