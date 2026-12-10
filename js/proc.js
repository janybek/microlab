// «Среды и тесты» → «Поставь тест»: студент ставит тест по шагам; ошибки постановки честно портят результат
// (по разделу Limitations методички); потом читает рисунок и получает разбор.
import { t, tr, lang, onLang } from './i18n.js';
import { ORGS, TOPICS, MORPHS, MATERIALS, HISS_SUGARS } from './media-data.js';
import { PROCS, INVALID } from './proc-data.js';
import { drawSpecimen } from './media-draw.js';

const topicOf = (key) => TOPICS.find((x) => x.key === key);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sugarName = (s) => s[0].toUpperCase() + s.slice(1);
export const PROC_TESTS = Object.keys(PROCS);

function truthOf(org, topic) {
  const r = org.results[topic];
  if (topic !== 'hiss') return r;
  return Object.fromEntries(HISS_SUGARS.filter((s) => r[s] != null).map((s) => [s, r[s]]));
}

export function initProc() {
  const $ = (id) => document.getElementById(id);
  const canvas = $('procCanvas');
  const st = { cs: null, n: 0, topic: PROC_TESTS[0], score: { done: 0, ok: 0 } };

  function newCase(topic = st.topic, orgId = null) {
    st.topic = topic;
    let org;
    if (orgId) org = ORGS.find((o) => o.id === orgId);
    else {
      const outs = [...new Set(ORGS.map((o) => o.results[topic]).filter((v) => v != null).map((v) => JSON.stringify(v)))];
      const o1 = pick(outs);
      org = pick(ORGS.filter((o) => o.results[topic] != null && JSON.stringify(o.results[topic]) === o1));
    }
    const truth = truthOf(org, topic);
    const r = Math.random;
    const v = { z: r(), yellow: r() < 0.7, late: false,
      zone: truth === 'S' ? Math.round(19 + r() * 7) : Math.round(8 + r() * 6),
      sec: truth === 'pos' ? Math.round(5 + r() * 20) : 25 };
    const steps = PROCS[topic].map((s) => ({ ...s, order: shuffle(s.options.map((_, i) => i)) }));
    st.cs = { topic, org, truth, v, steps, picks: [], sel: null, ans: {}, shown: null, checked: false, seed: Math.floor(r() * 2 ** 31), n: ++st.n };
    render();
  }
  const done = () => st.cs.picks.length === st.cs.steps.length;
  /** Что получится при выбранных действиях. */
  function simulate() {
    const { cs } = st;
    let shown = structuredClone(cs.truth), invalid = false;
    cs.picks.forEach((key, i) => {
      const fx = cs.steps[i].options.find((o) => o.key === key).fx;
      if (!fx) return;
      if (fx.invalid) invalid = true;
      if (fx.set) shown = fx.set;
      if (fx.map) shown = fx.map[shown] ?? shown;
      if (fx.v) Object.assign(cs.v, fx.v, { late: fx.v.late && cs.truth === 'neg' });
      if (fx.zone) {
        if (cs.topic === 'novo') { shown = 'S'; cs.v.zone = Math.max(cs.v.zone, 22); }
        if (cs.topic === 'bacsxt') shown = 'S' + shown[1];
      }
      if (fx.hiss) shown = Object.fromEntries(Object.entries(shown).map(([s, val]) => [s, fx.hiss[val] ?? val]));
    });
    if (cs.topic === 'oxid' && cs.v.sec === 120 && shown === 'pos' && cs.truth === 'pos') cs.v.late = false;
    cs.shown = invalid ? 'invalid' : shown;
  }
  function label(val) {
    const tp = topicOf(st.cs.topic);
    if (val === 'invalid') return tr(INVALID);
    if (typeof val === 'object') return Object.entries(val).map(([s, x]) => `${sugarName(s)} ${tr(tp.options.find((o) => o.key === x))}`).join(', ');
    return tr(tp.options.find((o) => o.key === val));
  }
  function answered() {
    const { cs } = st;
    if (cs.topic === 'hiss') return Object.keys(cs.shown).every((s) => cs.ans[s]);
    return !!cs.ans.v;
  }
  const answerVal = () => (st.cs.topic === 'hiss' ? Object.fromEntries(Object.keys(st.cs.shown).map((s) => [s, st.cs.ans[s]])) : st.cs.ans.v);

  /* ---------- Действия ---------- */
  $('procTests').addEventListener('click', (e) => { const b = e.target.closest('button[data-test]'); if (b) newCase(b.dataset.test); });
  $('procOpts').addEventListener('change', (e) => { if (e.target.name === 'procOpt') { st.cs.sel = e.target.value; $('procNextStep').disabled = false; } });
  $('procNextStep').addEventListener('click', () => {
    const { cs } = st;
    if (!cs.sel || done()) return;
    cs.picks.push(cs.sel); cs.sel = null;
    if (done()) simulate();
    render();
  });
  $('procAnsOpts').addEventListener('change', (e) => {
    const i = e.target;
    if (i.name === 'procAns') st.cs.ans.v = i.value;
    else if (i.name.startsWith('hiss-')) st.cs.ans[i.name.slice(5)] = i.value;
    $('procCheck').disabled = !answered() || st.cs.checked;
  });
  $('procCheck').addEventListener('click', () => {
    const { cs } = st;
    if (!answered() || cs.checked) return;
    cs.checked = true;
    st.score.done++;
    if (verdict().ok) st.score.ok++;
    render();
  });
  $('procNew').addEventListener('click', () => newCase());

  function verdict() {
    const { cs } = st;
    const errors = cs.picks.map((key, i) => ({ i, o: cs.steps[i].options.find((x) => x.key === key) })).filter((x) => !x.o.ok);
    const ans = answerVal();
    const readRight = same(ans, cs.shown);
    return { errors, readRight, ok: !errors.length && readRight };
  }

  /* ---------- Отрисовка ---------- */
  function render() {
    const { cs } = st;
    const tp = topicOf(cs.topic);
    $('procScore').innerHTML = t('procScore', st.score);
    $('procTests').innerHTML = PROC_TESTS.map((key) => {
      const x = topicOf(key);
      return `<button type="button" data-test="${key}" aria-pressed="${key === cs.topic}"><img src="shell/icons/fx/fx_${x.fx}.svg" alt=""><span>${esc(tr(x))}</span></button>`;
    }).join('');
    $('procCase').innerHTML = t('procCase', { n: cs.n, name: esc(tr(tp)), morph: esc(tr(MORPHS[cs.org.morph])), mat: esc(tr(MATERIALS[cs.org.mat])) });
    $('procLog').innerHTML = cs.picks.map((key, i) => {
      const s = cs.steps[i], o = s.options.find((x) => x.key === key);
      const mark = cs.checked ? (o.ok ? ' class="good"' : ' class="err"') : '';
      return `<li${mark}><span>${esc(tr(s.q))}</span> ${esc(tr(o))}</li>`;
    }).join('');
    $('procLogH').hidden = !cs.picks.length;
    // шаг
    $('procStepBox').hidden = done();
    if (!done()) {
      const k = cs.picks.length, s = cs.steps[k];
      $('procStepN').textContent = t('procStepN', { k: k + 1, n: cs.steps.length });
      $('procStepQ').textContent = tr(s.q);
      $('procOpts').innerHTML = `<fieldset class="chips stack">${s.order.map((i) => {
        const o = s.options[i];
        return `<label><input type="radio" name="procOpt" value="${o.key}"${cs.sel === o.key ? ' checked' : ''}><span>${esc(tr(o))}</span></label>`;
      }).join('')}</fieldset>`;
      $('procNextStep').disabled = !cs.sel;
    }
    // результат и ответ
    $('procFig').hidden = !done();
    $('procAnswer').hidden = !done();
    if (done()) {
      const lock = cs.checked ? ' disabled' : '';
      if (cs.topic === 'hiss') {
        $('procAnsOpts').innerHTML = Object.keys(cs.shown).map((s) => `<div class="hiss-row"><span class="hiss-name">${sugarName(s)}</span><fieldset class="chips">${
          tp.options.map((o) => `<label><input type="radio" name="hiss-${s}" value="${o.key}"${cs.ans[s] === o.key ? ' checked' : ''}${lock}><span>${esc(tr(o))}</span></label>`).join('')}</fieldset></div>`).join('');
      } else {
        const opts = [...tp.options, ...(['hemo', 'mac', 'emb', 'msa'].includes(cs.topic) ? [INVALID] : [])];
        $('procAnsOpts').innerHTML = `<fieldset class="chips stack">${opts.map((o) =>
          `<label><input type="radio" name="procAns" value="${o.key}"${cs.ans.v === o.key ? ' checked' : ''}${lock}><span>${esc(tr(o))}</span></label>`).join('')}</fieldset>`;
      }
      $('procCheck').disabled = !answered() || cs.checked;
    }
    const box = $('procResult');
    box.hidden = !cs.checked;
    $('procTheory').hidden = !cs.checked;
    if (cs.checked) {
      const vd = verdict();
      const parts = [`<h3>${vd.ok ? t('right') : t('wrong')}</h3>`];
      if (vd.errors.length) {
        parts.push(`<p><b>${t('procErrH')}</b></p><ul>${vd.errors.map(({ i, o }) => `<li>${t('procStepN', { k: i + 1, n: cs.steps.length })}: «${esc(tr(o))}» — ${esc(tr(o.why))}</li>`).join('')}</ul>`);
      } else parts.push(`<p>${t('procNoErr')}</p>`);
      if (cs.shown !== 'invalid' && !same(cs.shown, cs.truth)) parts.push(`<p>${t('procFalse', { shown: esc(label(cs.shown)), truth: esc(label(cs.truth)) })}</p>`);
      parts.push(`<p>${vd.readRight ? t('procReadOk') : t('procReadBad', { x: esc(label(cs.shown)) })}</p>`);
      const tips = cs.picks.map((key, i) => cs.steps[i].options.find((x) => x.key === key)).filter((o) => o.ok && o.why);
      if (tips.length) parts.push(`<ul>${tips.map((o) => `<li>${t('procTip', { x: esc(tr(o.why)) })}</li>`).join('')}</ul>`);
      parts.push(`<p>${t('procOrg', { x: `<i>${esc(cs.org.la)}</i>` })}</p>`);
      box.className = `result ${vd.ok ? 'ok' : 'bad'}`;
      box.innerHTML = parts.join('');
      $('procTheorySum').textContent = t('procTheoryH', { x: tr(tp) });
      $('procTheoryList').innerHTML = tp.theory[lang].map((x) => `<li>${x}</li>`).join('');
    }
    draw();
  }
  function draw() {
    if (!st.cs || !done()) return;
    const dpr = devicePixelRatio, w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w < 20 || h < 20) return; // вкладка скрыта
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    const { cs } = st;
    drawSpecimen(ctx, { x: 0, y: 0, w, h }, { topic: cs.topic, org: cs.org, out: cs.shown === 'invalid' ? 'none' : cs.shown, v: cs.v, seed: cs.seed }, { sec: t('sec') });
  }
  new ResizeObserver(draw).observe(canvas);
  onLang(render);
  newCase();

  return {
    redraw: draw,
    api: {
      setCase: (topic, orgId) => newCase(topic, orgId),
      current: () => ({ topic: st.cs.topic, org: st.cs.org.id, step: st.cs.picks.length, truth: st.cs.truth, shown: st.cs.shown,
        steps: st.cs.steps.map((s) => ({ keys: s.options.map((o) => o.key), correct: s.options.filter((o) => o.ok).map((o) => o.key) })) }),
      score: () => st.score,
    },
  };
}
