// Каталазный тест на стекле: симуляция и задачи «стафилококк или стрептококк».
// Всё содержание (культуры, среды, вид колоний, причины ложных результатов) составил Claude —
// ПРОВЕРИТЬ ПРЕПОДАВАТЕЛЮ. Править можно прямо здесь, в константах ниже.
import { t, tr, onLang } from './i18n.js';

// Культуры. cat — каталаза (+/−); media — на каких средах может прийти в задаче;
// colony — цвет колоний, size — размер (доля радиуса чашки), hem — гемолиз на кровяном агаре.
export const CULTURES = [
  { id: 'saur', la: 'Staphylococcus aureus', ru: 'золотистый стафилококк', en: 'golden staphylococcus', cat: true, genus: 'staph',
    media: ['ysa', 'blood'], colony: '#E9C46A', size: 0.045, hem: 'beta', mat: ['pus', 'blood'] },
  { id: 'sepi', la: 'Staphylococcus epidermidis', ru: 'эпидермальный стафилококк', en: 'skin staphylococcus', cat: true, genus: 'staph',
    media: ['ysa', 'blood'], colony: '#F3EFE4', size: 0.042, hem: 'none', mat: ['blood', 'urine'] },
  { id: 'spyo', la: 'Streptococcus pyogenes', ru: 'пиогенный стрептококк', en: 'group A streptococcus', cat: false, genus: 'strep',
    media: ['blood'], colony: '#DAD6CC', size: 0.022, hem: 'beta', mat: ['throat', 'pus'] },
  { id: 'spne', la: 'Streptococcus pneumoniae', ru: 'пневмококк', en: 'pneumococcus', cat: false, genus: 'strep',
    media: ['blood'], colony: '#D5D3C6', size: 0.024, hem: 'alpha', mat: ['sputum'] },
  { id: 'efae', la: 'Enterococcus faecalis', ru: 'фекальный энтерококк', en: 'enterococcus', cat: false, genus: 'strep',
    media: ['blood'], colony: '#D8D5CB', size: 0.03, hem: 'none', mat: ['urine'] },
];
const MEDIA = {
  blood: { ru: 'кровяной агар', en: 'blood agar', c1: '#9A1E25', c2: '#6B1016' },
  ysa: { ru: 'желточно-солевой агар (ЖСА)', en: 'egg-yolk salt agar', c1: '#EADB9E', c2: '#D5BF73' },
};
const MATERIAL = {
  pus: { ru: 'гной из раны', en: 'wound pus' },
  blood: { ru: 'кровь', en: 'blood' },
  urine: { ru: 'моча', en: 'urine' },
  throat: { ru: 'мазок из зева', en: 'a throat swab' },
  sputum: { ru: 'мокрота', en: 'sputum' },
};
// Сила реакции (0…1). Ложные пузырьки: эритроциты из кровяного агара содержат каталазу; железо металлической петли.
const FALSE_BLOOD_AGAR = 0.45;
const FALSE_METAL_LOOP = 0.2;
const STRONG = 0.7, WEAK = 0.1;

const REAG = [
  { key: 'h2o2', name: 'rH2o2', short: 'rH2o2s', color: '#DCEBF5' },
  { key: 'perhydrol', name: 'rPerhydrol', short: 'rPerhydrols', color: '#C9DDF0' },
  { key: 'saline', name: 'rSaline', short: 'rSalines', color: '#EEF3F6' },
];

const rnd = (a, b) => a + Math.random() * (b - a);
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];

export function initCatalase() {
  const $ = (id) => document.getElementById(id);
  const st = { queue: [], n: 0, cs: null, sl: null, done: 0, catOk: 0, genusOk: 0, checked: false };
  const plate = $('catPlate'), slide = $('catSlide');

  /* ---------- Задача ---------- */
  function newCase() {
    if (!st.queue.length) st.queue = shuffle([...CULTURES]);
    const org = st.queue.shift();
    const medium = pickOne(org.media);
    const colonies = [];
    let tries = 0;
    const count = org.size > 0.035 ? 26 : 48;
    while (colonies.length < count && tries++ < 3000) {
      const a = rnd(0, Math.PI * 2), d = Math.sqrt(Math.random()) * 0.78;
      const c = { x: Math.cos(a) * d, y: Math.sin(a) * d, r: org.size * rnd(0.75, 1.15) };
      if (colonies.every((o) => Math.hypot(o.x - c.x, o.y - c.y) > (o.r + c.r) * 2.3)) colonies.push(c);
    }
    st.n++;
    st.cs = { org, medium, material: pickOne(org.mat), colonies, n: st.n };
    newSlide();
  }
  function newSlide() {
    st.sl = { tool: null, take: null, drop: null, t0: 0, bubbles: [], strength: 0 };
    st.checked = false;
    $('catWarn').hidden = true;
    document.querySelectorAll('input[name="catTool"], input[name="catAns"], input[name="catGenus"]').forEach((i) => { i.checked = false; i.disabled = false; });
    $('catResult').hidden = true;
    $('catNext').hidden = true;
    render();
  }

  /* ---------- Действия ---------- */
  document.querySelectorAll('input[name="catTool"]').forEach((i) => i.addEventListener('change', () => {
    if (st.sl.take) return;
    st.sl.tool = i.value; render();
  }));
  $('takeTop').addEventListener('click', () => take('top'));
  $('takeAgar').addEventListener('click', () => take('agar'));
  function take(how) {
    if (!st.sl.tool) { $('catWarn').hidden = false; return; }
    const free = st.cs.colonies.filter((c) => !c.taken);
    if (free.length) pickOne(free).taken = how;
    st.sl.take = how;
    react();
    render();
  }
  function drop(key) {
    st.sl.drop = key;
    react();
    render();
  }
  function react() {
    const { take, drop: d, tool } = st.sl;
    if (!take || !d) return;
    let s = 0;
    if (d !== 'saline') {
      s = st.cs.org.cat ? 1 : 0;
      if (take === 'agar' && st.cs.medium === 'blood') s = Math.max(s, FALSE_BLOOD_AGAR);
      if (tool === 'loop') s = Math.max(s, FALSE_METAL_LOOP);
    }
    st.sl.strength = s;
    st.sl.t0 = performance.now();
    animate();
  }

  $('catNewSlide').addEventListener('click', newSlide);
  $('catNext').addEventListener('click', newCase);
  document.querySelectorAll('input[name="catAns"], input[name="catGenus"]').forEach((i) => i.addEventListener('change', render));
  $('catCheck').addEventListener('click', check);

  /* ---------- Проверка ---------- */
  function seen(s) { return s >= STRONG ? 'sawStrong' : s >= WEAK ? 'sawWeak' : 'sawNone'; }
  function check() {
    const { org, medium } = st.cs;
    const { tool, take, drop: d, strength } = st.sl;
    const ans = document.querySelector('input[name="catAns"]:checked')?.value;
    const gen = document.querySelector('input[name="catGenus"]:checked')?.value;
    const catRight = (ans === 'pos') === org.cat;
    const genusRight = gen === org.genus;
    if (!st.cs.scored) { st.done++; if (catRight) st.catOk++; if (genusRight) st.genusOk++; st.cs.scored = true; }
    st.checked = true;
    const notes = [];
    if (take === 'agar') notes.push(t(medium === 'blood' ? 'ceAgarBlood' : 'ceAgarOther'));
    if (tool === 'loop') notes.push(t('ceLoop'));
    if (d === 'perhydrol') notes.push(t('cePerhydrol'));
    if (d === 'saline') notes.push(t('ceSaline'));
    const sign = (v) => (v ? t('catSignPos') : t('catSignNeg'));
    if (!catRight) notes.push(t('ceAnsCat', { x: sign(ans === 'pos'), y: sign(org.cat) }));
    if (!genusRight) notes.push(t('ceAnsGenus'));
    const ok = catRight && genusRight && !notes.length;
    const box = $('catResult');
    box.className = `result ${ok ? 'ok' : 'bad'}`;
    box.innerHTML = `<h3>${catRight && genusRight ? t('right') : t('wrong')}</h3>
      <p>${t('catTruth', { la: org.la, name: tr(org), sign: sign(org.cat) })} ${t('catSaw', { x: t(seen(strength)) })}</p>
      <ul>${(notes.length ? notes : [t('catGood')]).map((x) => `<li>${x}</li>`).join('')}</ul>`;
    box.hidden = false;
    document.querySelectorAll('input[name="catAns"], input[name="catGenus"]').forEach((i) => { i.disabled = true; });
    $('catCheck').disabled = true;
    $('catNext').hidden = false;
    $('catNext').focus({ preventScroll: true });
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    score();
  }

  function score() {
    $('catScore').innerHTML = st.done
      ? t('catScore', { d: st.done, c: st.catOk, g: st.genusOk })
      : t('catScoreStart', { n: CULTURES.length });
  }

  /* ---------- Интерфейс ---------- */
  function buildReagents() {
    const box = $('catReagents');
    box.innerHTML = '';
    for (const r of REAG) {
      const b = document.createElement('button');
      b.className = 'bottle'; b.dataset.key = r.key;
      b.innerHTML = `<span class="cap" style="background:${r.color}"></span><span><span class="b-name">${t(r.name)}</span></span>`;
      b.addEventListener('click', () => drop(r.key));
      box.append(b);
    }
  }
  function render() {
    const { cs, sl } = st;
    const mat = MATERIAL[cs.material], med = MEDIA[cs.medium];
    $('catCase').innerHTML = t('catCase', { n: cs.n, mat: tr(mat), med: tr(med) });
    if (sl.tool) $('catWarn').hidden = true;
    $('takeTop').disabled = !!sl.take;
    $('takeAgar').disabled = !!sl.take;
    document.querySelectorAll('input[name="catTool"]').forEach((i) => { i.disabled = !!sl.take; i.checked = i.value === sl.tool; });
    document.querySelectorAll('#catReagents .bottle').forEach((b) => { b.disabled = !!sl.drop; b.setAttribute('aria-pressed', String(b.dataset.key === sl.drop)); });
    const log = [];
    if (sl.tool) log.push(t('logTool', { x: t(sl.tool === 'loop' ? 'toolLoop' : 'toolPlastic') }));
    if (sl.take) log.push(t('logTake', { x: t(sl.take === 'top' ? 'logTakeTop' : 'logTakeAgar') }));
    if (sl.drop) log.push(t('logDrop', { x: t(REAG.find((r) => r.key === sl.drop).name) }));
    $('catLog').innerHTML = log.map((x) => `<li>${x}</li>`).join('');
    $('catLogEmpty').hidden = log.length > 0;
    const ready = sl.take && sl.drop;
    $('catWatch').hidden = !ready;
    $('catAnswer').hidden = !ready;
    const answered = document.querySelector('input[name="catAns"]:checked') && document.querySelector('input[name="catGenus"]:checked');
    $('catCheck').disabled = !ready || !answered || !!st.checked;
    if (st.checked) check();
    score();
    drawPlate();
    drawSlide();
  }

  /* ---------- Рисование ---------- */
  function fit(c) {
    const dpr = devicePixelRatio, w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
    if (w < 20 || h < 20) return null; // вкладка скрыта
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    return [c.getContext('2d'), w, h, dpr];
  }
  function drawPlate() {
    const f = fit(plate); if (!f || !st.cs) return;
    const [ctx, w, h] = f;
    const { org, medium, colonies } = st.cs, med = MEDIA[medium];
    const R = Math.min(w, h) / 2 - 6, cx = w / 2, cy = h / 2;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
    const r0 = R * 0.93;
    const g = ctx.createRadialGradient(cx - r0 * 0.3, cy - r0 * 0.3, r0 * 0.1, cx, cy, r0);
    g.addColorStop(0, med.c1); g.addColorStop(1, med.c2);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r0, 0, Math.PI * 2); ctx.fill();
    for (const c of colonies) {
      const x = cx + c.x * r0, y = cy + c.y * r0, r = c.r * r0;
      let halo = null;
      if (medium === 'blood' && org.hem === 'beta') halo = 'rgba(236,150,120,0.55)';
      if (medium === 'blood' && org.hem === 'alpha') halo = 'rgba(96,112,48,0.6)';
      if (medium === 'ysa' && org.id === 'saur') halo = 'rgba(255,252,238,0.5)'; // лецитиназа: радужный ореол
      if (halo) { ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, r * 2.1, 0, Math.PI * 2); ctx.fill(); }
      if (c.taken) {
        ctx.fillStyle = c.taken === 'agar' ? 'rgba(0,0,0,0.38)' : 'rgba(255,255,255,0.18)';
        ctx.beginPath(); ctx.arc(x, y, r * 1.05, 0, Math.PI * 2); ctx.fill();
        continue;
      }
      const cg = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
      cg.addColorStop(0, '#FFFDF6'); cg.addColorStop(0.35, org.colony); cg.addColorStop(1, shade(org.colony, -18));
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    // блик на крышке
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.86, Math.PI * 1.1, Math.PI * 1.4); ctx.stroke();
  }
  function shade(hex, d) {
    const n = parseInt(hex.slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, v + d)));
    return `rgb(${c.join(',')})`;
  }

  let raf = 0;
  function animate() {
    cancelAnimationFrame(raf);
    const step = () => {
      const going = drawSlide();
      if (going) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function drawSlide() {
    const f = fit(slide); if (!f || !st.sl) return false;
    const [ctx, w, h, dpr] = f;
    const { sl, cs } = st;
    ctx.clearRect(0, 0, w, h);
    // стекло
    const gx = w * 0.04, gy = h * 0.12, gw = w * 0.92, gh = h * 0.76;
    ctx.fillStyle = 'rgba(214,230,240,0.20)';
    ctx.strokeStyle = 'rgba(230,240,248,0.55)'; ctx.lineWidth = 1.5 * dpr;
    ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, 4 * dpr); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(gx, gy, gw * 0.16, gh);
    ctx.fillStyle = 'rgba(240,236,246,0.8)'; ctx.font = `${12 * dpr}px Consolas, monospace`; ctx.textAlign = 'center';
    ctx.fillText(`№ ${cs.n}`, gx + gw * 0.08, gy + gh / 2 + 4 * dpr);
    const cx = gx + gw * 0.58, cy = gy + gh / 2, R = Math.min(gh * 0.44, gw * 0.26);
    // материал колонии
    if (sl.take) {
      ctx.fillStyle = sl.take === 'agar' && cs.medium === 'blood' ? 'rgba(150,40,40,0.85)' : cs.org.colony;
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * Math.PI * 2, r = R * 0.32 * (0.85 + 0.15 * Math.sin(i * 2.7));
        i ? ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8) : ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8);
      }
      ctx.fill();
    }
    // капля
    if (sl.drop) {
      const dg = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.05, cx, cy, R);
      dg.addColorStop(0, 'rgba(255,255,255,0.55)'); dg.addColorStop(0.5, 'rgba(210,230,245,0.22)'); dg.addColorStop(1, 'rgba(190,215,235,0.35)');
      ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.82, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(235,245,252,0.6)'; ctx.lineWidth = 1 * dpr; ctx.stroke();
    }
    // пузырьки
    let going = false;
    if (sl.take && sl.drop && sl.strength > 0) {
      const age = (performance.now() - sl.t0) / 1000;
      const spawning = age < 14;
      if (spawning) {
        going = true;
        const rate = sl.strength >= STRONG ? 4 : sl.strength * 1.2;
        let n = Math.floor(rate) + (Math.random() < rate % 1 ? 1 : 0);
        const big = sl.strength >= STRONG ? 1 : 0.45;
        while (n-- > 0 && sl.bubbles.length < 260) {
          const a = rnd(0, Math.PI * 2), d = Math.sqrt(Math.random()) * 0.42;
          sl.bubbles.push({ x: Math.cos(a) * d, y: Math.sin(a) * d * 0.8, r: 0, max: rnd(0.018, 0.075) * big, v: rnd(0.002, 0.006) });
        }
      }
      for (const b of sl.bubbles) {
        if (b.r < b.max) { b.r = Math.min(b.max, b.r + b.v * 0.3); going = true; }
        if (spawning) { b.x += (Math.random() - 0.5) * 0.004; b.y += (Math.random() - 0.5) * 0.004; }
        const x = cx + b.x * R * 2, y = cy + b.y * R * 2, r = Math.max(0.5, b.r * R * 2);
        if (Math.hypot(b.x * 2, b.y * 2 / 0.82) > 1) continue;
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = Math.max(1, r * 0.18);
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.22, 0, Math.PI * 2); ctx.fill();
      }
    }
    return going;
  }
  new ResizeObserver(() => { drawPlate(); drawSlide(); }).observe(plate);
  new ResizeObserver(() => { drawPlate(); drawSlide(); }).observe(slide);

  onLang(() => { buildReagents(); render(); });
  buildReagents();
  newCase();

  window.__catalase = st;
  return { redraw: () => { drawPlate(); drawSlide(); } };
}
