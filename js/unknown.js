// «Среды и тесты» → «Неизвестная культура»: дан материал и окраска по Граму, студент заказывает тесты,
// сам читает рисунки результатов и называет возбудителя. Разбор: хватило ли тестов, порядок, лишние тесты.
import { t, tr, onLang } from './i18n.js';
import { ORGS, TOPICS, MORPHS, MATERIALS, UNK_TESTS, PREREQ, SCHEMES, SCHEME_TESTS, HISS_SUGARS } from './media-data.js';
import { drawSpecimen } from './media-draw.js';

const topicOf = (key) => TOPICS.find((x) => x.key === key);
const orgOf = (id) => ORGS.find((o) => o.id === id);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const it = (o) => `<i>${esc(o.la)}</i>`;

/** Результат теста у возбудителя; для ряда Гисса — только известные сахара. */
function resultOf(org, test) {
  const r = org.results[test];
  if (r == null) return null;
  if (test !== 'hiss') return r;
  return Object.fromEntries(HISS_SUGARS.filter((s) => r[s] != null).map((s) => [s, r[s]]));
}
/** Различает ли тест двух возбудителей (оба результата известны и разные). */
function differs(test, a, b) {
  const ra = resultOf(a, test), rb = resultOf(b, test);
  if (ra == null || rb == null) return false;
  if (test === 'hiss') return HISS_SUGARS.some((s) => ra[s] != null && rb[s] != null && ra[s] !== rb[s]);
  return ra !== rb;
}
/** Наименьший набор тестов, который отличает возбудителя от всех остальных его группы. */
export function minimalTests(org) {
  const others = ORGS.filter((o) => o.morph === org.morph && o.id !== org.id);
  const ok = (set) => others.every((o) => set.some((x) => differs(x, org, o)));
  const scheme = SCHEME_TESTS[org.morph].filter((x) => resultOf(org, x) != null);
  if (!others.length) return scheme.slice(0, 1); // единственный в группе — подтверждаем первым тестом схемы
  // Ряд Гисса — уточняющий тест: берём его, только если без него не обойтись.
  return search(scheme.filter((x) => x !== 'hiss'), ok) ?? search(scheme, ok)
    ?? search(UNK_TESTS.filter((x) => resultOf(org, x) != null), ok) ?? scheme;
}
function search(tests, ok) {
  for (let k = 1; k <= tests.length; k++) {
    const combo = (start, acc) => {
      if (acc.length === k) return ok(acc) ? acc : null;
      for (let i = start; i < tests.length; i++) { const r = combo(i + 1, [...acc, tests[i]]); if (r) return r; }
      return null;
    };
    const r = combo(0, []);
    if (r) return r;
  }
  return null;
}

export function initUnknown() {
  const $ = (id) => document.getElementById(id);
  const st = { cs: null, n: 0, score: { done: 0, ok: 0 } };

  function newCase(id) {
    const prev = st.cs?.org.id;
    const org = id ? orgOf(id) : pick(ORGS.filter((o) => o.id !== prev));
    const r = Math.random;
    const late = r() < 0.45;
    const v = {
      z: r(), yellow: r() < 0.7, late,
      zone: org.results.novo === 'S' ? Math.round(19 + r() * 7) : Math.round(8 + r() * 6),
      sec: org.results.oxid === 'pos' ? Math.round(5 + r() * 20) : late ? 60 : 30,
    };
    st.cs = { org, v, seed: Math.floor(r() * 2 ** 31), n: ++st.n, tests: [], answer: null };
    render();
  }
  function order(test) {
    if (!st.cs || st.cs.answer || st.cs.tests.includes(test)) return;
    st.cs.tests.push(test);
    render();
  }
  function answer(id) {
    if (!st.cs || st.cs.answer) return;
    st.cs.answer = id;
    st.score.done++;
    if (id === st.cs.org.id) st.score.ok++;
    render();
  }
  const group = () => ORGS.filter((o) => o.morph === st.cs.org.morph);
  /** Кто из группы так же подходит под все сделанные тесты. */
  function lookAlikes() {
    const { org, tests } = st.cs;
    return group().filter((o) => o.id !== org.id && !tests.some((x) => differs(x, org, o)));
  }

  /* ---------- Отрисовка ---------- */
  function render() {
    const { cs } = st;
    $('unkScore').innerHTML = t('unkScore', st.score);
    $('unkTests').innerHTML = UNK_TESTS.map((key) => {
      const tp = topicOf(key);
      return `<button type="button" data-test="${key}" aria-pressed="${cs.tests.includes(key)}"${cs.answer ? ' disabled' : ''}>
        <img src="shell/icons/fx/fx_${tp.fx}.svg" alt=""><span>${esc(tr(tp))}</span></button>`;
    }).join('');
    $('unkCase').innerHTML = t('unkCase', { n: cs.n, mat: esc(tr(MATERIALS[cs.org.mat])), morph: esc(tr(MORPHS[cs.org.morph])) });
    $('unkResults').innerHTML = cs.tests.map((key, i) => {
      const tp = topicOf(key), res = resultOf(cs.org, key);
      if (res == null) return `<div class="unk-card na"><b>${i + 1}. ${esc(tr(tp))}</b><p>${t('unkNA')}</p></div>`;
      return `<figure class="unk-card" data-test="${key}"><figcaption>${i + 1}. ${esc(tr(tp))}</figcaption><canvas></canvas></figure>`;
    }).join('');
    $('unkEmpty').hidden = cs.tests.length > 0;
    $('unkQ').textContent = t('unkQ');
    $('unkOptions').innerHTML = group().map((o) => {
      const cls = cs.answer ? (o.id === cs.org.id ? 'right' : o.id === cs.answer ? 'wrong' : '') : '';
      return `<button type="button" data-org="${o.id}" class="${cls}"${cs.answer ? ' disabled' : ''}>${esc(o.la)}</button>`;
    }).join('');
    const box = $('unkResult');
    box.hidden = !cs.answer;
    $('unkSchemeBox').hidden = !cs.answer;
    if (cs.answer) {
      const ok = cs.answer === cs.org.id;
      const notes = [];
      const alike = lookAlikes();
      if (alike.length) notes.push(t('unkNotEnough', { x: alike.map(it).join(', ') }));
      cs.tests.forEach((x, i) => {
        const pre = PREREQ[x];
        if (pre && !cs.tests.slice(0, i).includes(pre.need)) notes.push(tr(pre));
      });
      const useless = cs.tests.filter((x) => resultOf(cs.org, x) == null);
      if (useless.length) notes.push(t('unkUseless', { x: useless.map((x) => esc(tr(topicOf(x)))).join(', ') }));
      const min = minimalTests(cs.org);
      notes.push(t('unkCount', { n: cs.tests.length, m: min.length, x: min.map((x) => esc(tr(topicOf(x)))).join(', ') || '—' }));
      box.className = `result ${ok ? 'ok' : 'bad'}`;
      box.innerHTML = `<h3>${ok ? t('right') : t('wrong')}</h3><p>${t('unkWas', { x: it(cs.org) })}</p><ul>${notes.map((x) => `<li>${x}</li>`).join('')}</ul>`;
      $('unkScheme').textContent = tr(SCHEMES[cs.org.morph]);
    }
    draw();
  }
  function draw() {
    if (!st.cs) return;
    const L = { sec: t('sec') };
    document.querySelectorAll('#unkResults figure.unk-card').forEach((fig, i) => {
      const c = fig.querySelector('canvas'), key = fig.dataset.test;
      const dpr = devicePixelRatio, w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
      if (w < 20 || h < 20) return; // вкладка скрыта
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, w, h);
      const { org, v, seed } = st.cs;
      drawSpecimen(ctx, { x: 0, y: 0, w, h }, { topic: key, org, out: resultOf(org, key), v, seed: seed + i * 7919 }, L);
    });
  }

  $('unkTests').addEventListener('click', (e) => { const b = e.target.closest('button[data-test]'); if (b) order(b.dataset.test); });
  $('unkOptions').addEventListener('click', (e) => { const b = e.target.closest('button[data-org]'); if (b) answer(b.dataset.org); });
  $('unkNext').addEventListener('click', () => newCase());
  new ResizeObserver(draw).observe($('unkResults'));
  onLang(render);
  newCase();

  return {
    redraw: draw,
    api: {
      current: () => ({ org: st.cs.org.id, group: group().map((o) => o.id), tests: [...st.cs.tests] }),
      setCase: (id) => newCase(id),
      minimal: () => minimalTests(st.cs.org),
      score: () => st.score,
    },
  };
}
