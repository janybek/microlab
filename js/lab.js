import { gramMixSmear } from './organisms.js';
import { BACKGROUND } from './microscope.js';

// Границы времени обесцвечивания спиртом (секунды). Преподаватель может поправить под свою методичку.
const ALCOHOL_MIN = 10;   // меньше — грамотрицательные остаются фиолетовыми
const ALCOHOL_MAX = 90;   // больше — начинают обесцвечиваться грамположительные

export const REAGENTS = [
  { key: 'fix', ru: 'Фиксация в пламени', sub: 'провести мазок над горелкой', cap: 'flame' },
  { key: 'violet', ru: 'Генциановый фиолетовый', sub: 'основной краситель', color: '#4B2380', time: 90, hint: 'По методике 1–2 мин, через фильтровальную бумагу.' },
  { key: 'lugol', ru: 'Раствор Люголя', sub: 'протрава (йод)', color: '#8A5A12', time: 60, hint: 'По методике 1 мин.' },
  { key: 'alcohol', ru: 'Этиловый спирт 96°', sub: 'обесцвечивание', color: '#E8E4EC', time: 30, max: 180, hint: 'По методике 30–60 с, до прекращения отхождения красителя.' },
  { key: 'water', ru: 'Промыть водой', sub: '', cap: 'water' },
  { key: 'fuchsin', ru: 'Фуксин Пфейффера', sub: 'дополнительный краситель', color: '#C8326E', time: 90, hint: 'По методике 1–2 мин.' },
  { key: 'methylene', ru: 'Метиленовый синий', sub: 'краситель Лёффлера', color: '#2D4F9E', time: 60, hint: 'Используется в других методах окраски.' },
];
const R = Object.fromEntries(REAGENTS.map((r) => [r.key, r]));

const fmt = (s) => (s < 60 ? `${s} с` : `${Math.floor(s / 60)} мин${s % 60 ? ` ${s % 60} с` : ''}`);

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
  if (at('fix') === -1 || (firstWet !== -1 && at('fix') > firstWet)) {
    notes.push('Мазок не зафиксирован до нанесения реактивов: бо́льшая часть клеток смыта, препарат беден.');
  }
  if (at('violet') === -1) notes.push('Не нанесён генциановый фиолетовый — основной краситель. Окрашиваться фиолетовым нечему.');
  const lastViolet = steps.map((s) => s.key).lastIndexOf('violet');
  const lugolAfter = steps.findIndex((s, i) => s.key === 'lugol' && i > lastViolet);
  if (at('violet') !== -1 && lugolAfter === -1) {
    notes.push('Нет раствора Люголя после красителя: не образовался комплекс йод–генциановый фиолетовый, спирт обесцветил и грамположительные клетки.');
  }
  const alc = all('alcohol');
  if (!alc.length) notes.push('Не было обесцвечивания спиртом: грамотрицательные бактерии остались фиолетовыми (ложноположительный результат).');
  const lastAlc = alc.at(-1);
  if (lastAlc && lastAlc.time < ALCOHOL_MIN) notes.push(`Спирт держали ${fmt(lastAlc.time)} — мало: грамотрицательные не успели обесцветиться.`);
  if (alc.some((s) => s.time > ALCOHOL_MAX)) notes.push(`Спирт держали ${fmt(Math.max(...alc.map((s) => s.time)))} — передержка: часть грамположительных обесцветилась и стала розовой (ложноотрицательный результат).`);
  const lastAlcIdx = steps.map((s) => s.key).lastIndexOf('alcohol');
  if (lastAlcIdx !== -1 && at('lugol') > lastAlcIdx) notes.push('Люголь нанесён после спирта — протрава должна быть до обесцвечивания.');
  const fuchsinAfter = steps.some((s, i) => s.key === 'fuchsin' && i > lastAlcIdx);
  if (!fuchsinAfter) {
    if (at('fuchsin') !== -1) notes.push('Фуксин нанесён до спирта — спирт его смыл. Дополнительный краситель наносят после обесцвечивания.');
    else if (at('methylene') !== -1) notes.push('Вместо фуксина нанесён метиленовый синий. В окраске по Граму дополнительный краситель — фуксин Пфейффера (грамотрицательные — розовые).');
    else notes.push('Не нанесён фуксин Пфейффера: обесцвеченные грамотрицательные бактерии остались бесцветными и почти не видны.');
  }
  return notes;
}

export function initLab(scope, refreshStatus) {
  let steps = [];
  let smear = gramMixSmear();
  let chosen = null;
  const $ = (id) => document.getElementById(id);

  // Полка
  const shelf = $('bottles');
  for (const r of REAGENTS) {
    const b = document.createElement('button');
    b.className = 'bottle';
    b.dataset.key = r.key;
    b.setAttribute('aria-pressed', 'false');
    const cap = r.cap ? `<span class="cap ${r.cap}"></span>` : `<span class="cap" style="background:${r.color}"></span>`;
    b.innerHTML = `${cap}<span><span class="b-name">${r.ru}</span><span class="b-sub">${r.sub}</span></span>`;
    b.addEventListener('click', () => choose(r));
    shelf.append(b);
  }

  function choose(r) {
    if (!r.time) { closeDose(); add({ key: r.key }); return; }
    chosen = r;
    document.querySelectorAll('.bottle').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === r.key)));
    $('dose').hidden = false;
    $('doseName').textContent = r.ru;
    $('doseTime').max = r.max ?? 300;
    $('doseTime').value = r.time;
    $('doseValue').textContent = fmt(r.time);
    $('doseHint').textContent = r.hint;
    $('doseApply').focus();
  }
  function closeDose() {
    chosen = null; $('dose').hidden = true;
    document.querySelectorAll('.bottle').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  }
  $('doseTime').addEventListener('input', (e) => { $('doseValue').textContent = fmt(+e.target.value); });
  $('doseApply').addEventListener('click', () => { if (chosen) add({ key: chosen.key, time: +$('doseTime').value }); closeDose(); });
  $('doseCancel').addEventListener('click', closeDose);

  function add(step) { steps.push(step); update(); }
  $('undoStep').addEventListener('click', () => { steps.pop(); update(); });
  $('resetLab').addEventListener('click', () => {
    steps = []; smear = gramMixSmear(); closeDose();
    scope.setSample(smear, { colorOf: (c) => stainCell(c, steps), bg: BACKGROUND.none });
    update();
  });
  $('checkLab').addEventListener('click', check);

  function update() {
    const list = $('steps');
    list.innerHTML = '';
    for (const s of steps) {
      const r = R[s.key];
      const li = document.createElement('li');
      const dot = r.cap === 'flame' ? '#E0662B' : r.cap === 'water' ? '#A9CBE2' : r.color;
      li.innerHTML = `<span class="dot" style="background:${dot}"></span><span>${r.ru}</span><span class="t">${s.time ? fmt(s.time) : ''}</span>`;
      list.append(li);
    }
    $('stepsEmpty').hidden = steps.length > 0;
    $('undoStep').disabled = !steps.length;
    $('checkLab').disabled = !steps.length;
    $('labResult').hidden = true;
    const bg = backgroundOf(steps);
    scope.setStain({ colorOf: (c) => stainCell(c, steps), bg: BACKGROUND[bg], hostColor: 'pink' });
    paintSmear();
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
      <h3>${good ? 'Окраска удалась' : 'Окраска не удалась'}</h3>
      <div class="meter"><span><i>S. aureus</i> фиолетовые</span><b>${pct(p.ok)}</b></div>
      <div class="meter"><span><i>E. coli</i> розовые</span><b>${pct(q.ok)}</b></div>
      <div class="meter"><span>Клеток осталось на стекле</span><b>${pct((p.vis + q.vis) / 2)}</b></div>
      ${notes.length ? `<ul>${notes.map((t) => `<li>${t}</li>`).join('')}</ul>`
        : '<ul><li>Грамположительные стафилококки удержали комплекс красителя с йодом и остались фиолетовыми, грамотрицательные кишечные палочки обесцветились спиртом и докрасились фуксином.</li></ul>'}
      ${scope.obj !== 100 || !scope.oil ? '<p>Совет: результат окраски оценивают под иммерсией, объектив ×100.</p>' : ''}`;
    box.hidden = false;
    box.scrollIntoView({ block: 'nearest' });
  }

  scope.setSample(smear, { colorOf: (c) => stainCell(c, steps), bg: BACKGROUND.none });
  update();
}
