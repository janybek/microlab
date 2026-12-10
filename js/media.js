// «Среды и тесты», режим «Прочитай результат»: рисунок чашки/пробирки → студент оценивает результат.
// Данные и тексты — в media-data.js (проверить преподавателю).
import { t, tr, lang, onLang } from './i18n.js';
import { ORGS, TOPICS, HISS_SUGARS } from './media-data.js';
import { drawSpecimen } from './media-draw.js';
import { initUnknown } from './unknown.js';
import { initProc } from './proc.js';

const READ = TOPICS.filter((x) => x.read);
const topicOf = (key) => TOPICS.find((x) => x.key === key);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const sugarName = (s) => s[0].toUpperCase() + s.slice(1);

export function initMedia() {
  const $ = (id) => document.getElementById(id);
  const canvas = $('mediaCanvas');
  const st = { topic: 'all', task: null, n: 0, sel: {}, checked: false, scored: false, score: { done: 0, ok: 0 } };

  /* ---------- Задача ---------- */
  function makeTask(key) {
    const prev = st.task?.org.id;
    let org, out;
    if (key === 'hiss') {
      const cand = ORGS.filter((o) => o.results.hiss && o.id !== prev);
      org = pick(cand);
      out = Object.fromEntries(HISS_SUGARS.filter((s) => org.results.hiss[s] != null).map((s) => [s, org.results.hiss[s]]));
    } else {
      // сначала исход (поровну), потом возбудитель с этим исходом — чтобы «редкие» результаты попадались
      const outs = [...new Set(ORGS.map((o) => o.results[key]).filter((v) => v != null))];
      out = pick(outs);
      const cand = ORGS.filter((o) => o.results[key] === out);
      org = pick(cand.filter((o) => o.id !== prev).length ? cand.filter((o) => o.id !== prev) : cand);
    }
    const r = Math.random;
    const v = {
      z: r(),
      zone: out === 'S' ? Math.round(19 + r() * 7) : r() < 0.3 ? 6 : Math.round(8 + r() * 6),
      late: key === 'oxid' && out === 'neg' && r() < 0.45,
      yellow: r() < 0.7,
    };
    v.sec = key !== 'oxid' ? 0 : out === 'pos' ? Math.round(5 + r() * 20) : v.late ? 60 : 30;
    return { topic: key, org, out, v, seed: Math.floor(r() * 2 ** 31), n: ++st.n };
  }
  function newTask() {
    st.task = st.topic === 'overview' ? null : makeTask(st.topic === 'all' ? pick(READ).key : st.topic);
    st.sel = {}; st.checked = false; st.scored = false;
    render();
  }
  function correct() {
    const { task, sel } = st;
    if (task.topic === 'hiss') return Object.entries(task.out).every(([s, v]) => sel[s] === v);
    return sel.ans === task.out;
  }
  function answered() {
    if (!st.task) return false;
    if (st.task.topic === 'hiss') return Object.keys(st.task.out).every((s) => st.sel[s]);
    return !!st.sel.ans;
  }

  /* ---------- Действия ---------- */
  $('mediaTopics').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-topic]');
    if (!b) return;
    st.topic = b.dataset.topic;
    newTask();
  });
  $('mediaOpts').addEventListener('change', (e) => {
    const i = e.target;
    if (i.name === 'mediaAns') st.sel.ans = i.value;
    else if (i.name.startsWith('hiss-')) st.sel[i.name.slice(5)] = i.value;
    $('mediaCheck').disabled = !answered() || st.checked;
  });
  $('mediaCheck').addEventListener('click', () => {
    if (!answered() || st.checked) return;
    if (!st.scored) { st.score.done++; if (correct()) st.score.ok++; st.scored = true; }
    st.checked = true;
    render();
  });
  $('mediaNext').addEventListener('click', newTask);

  /* ---------- Отрисовка ---------- */
  function buildTopics() {
    const item = (key, fx, name) => `<button type="button" data-topic="${key}" aria-pressed="${st.topic === key}">
      <img src="shell/icons/fx/fx_${fx}.svg" alt=""><span>${name}</span></button>`;
    $('mediaTopics').innerHTML = item('all', 'petri', t('mediaAll')) +
      TOPICS.filter((x) => !x.unkOnly).map((x) => item(x.key, x.fx, esc(tr(x)))).join('');
  }
  function optionsHtml(tp) {
    const lock = st.checked ? ' disabled' : '';
    if (tp.key === 'hiss') {
      return Object.entries(st.task.out).map(([s, v]) => {
        const wrong = st.checked && st.sel[s] !== v;
        return `<div class="hiss-row${wrong ? ' wrong' : ''}"><span class="hiss-name">${sugarName(s)}</span><fieldset class="chips">${
          tp.options.map((op) => {
            const cls = st.checked ? (op.key === v ? 'right' : st.sel[s] === op.key ? 'wrong' : '') : '';
            return `<label class="${cls}"><input type="radio" name="hiss-${s}" value="${op.key}"${st.sel[s] === op.key ? ' checked' : ''}${lock}><span>${esc(tr(op))}</span></label>`;
          }).join('')}</fieldset></div>`;
      }).join('');
    }
    return `<fieldset class="chips stack">${tp.options.map((op) => {
      const cls = st.checked ? (op.key === st.task.out ? 'right' : st.sel.ans === op.key ? 'wrong' : '') : '';
      return `<label class="${cls}"><input type="radio" name="mediaAns" value="${op.key}"${st.sel.ans === op.key ? ' checked' : ''}${lock}><span>${esc(tr(op))}</span></label>`;
    }).join('')}</fieldset>`;
  }
  function resultHtml(tp) {
    const ok = correct();
    const org = `${t('mediaWas')} <i>${esc(st.task.org.la)}</i>.`;
    if (tp.key === 'hiss') {
      const wrong = Object.entries(st.task.out).filter(([s, v]) => st.sel[s] !== v);
      const lines = Object.entries(st.task.out).map(([s, v]) => {
        const op = tp.options.find((x) => x.key === v);
        return `<li><b>${sugarName(s)}</b> — ${esc(tr(op))}: ${esc(tr(op.mean))}</li>`;
      }).join('');
      return { ok, html: `<h3>${ok ? t('right') : t('wrong')}</h3>${ok ? '' : `<p>${t('mediaHissWrong')} ${wrong.map(([s]) => sugarName(s)).join(', ')}. ${t('mediaCorrectIs')}</p>`}<ul>${lines}</ul><p>${org}</p>` };
    }
    const op = tp.options.find((x) => x.key === st.task.out);
    const right = ok ? '' : `<p>${t('mediaCorrectIs')} <b>${esc(tr(op))}</b>.</p>`;
    return { ok, html: `<h3>${ok ? t('right') : t('wrong')}</h3>${right}<p>${esc(tr(op.mean))}</p><p>${org}</p>` };
  }
  function render() {
    buildTopics();
    const tp = st.task ? topicOf(st.task.topic) : topicOf('overview');
    $('mediaScore').innerHTML = t('mediaScore', st.score);
    $('mediaQ').hidden = !st.task;
    if (st.task) {
      $('mediaTask').innerHTML = `<b>${t('mediaTaskN', { n: st.task.n })} ${esc(tr(tp))}.</b> ${esc(tr(tp.task))}`;
      $('mediaQText').textContent = tr(tp.q);
      $('mediaOpts').innerHTML = optionsHtml(tp);
      $('mediaCheck').disabled = !answered() || st.checked;
    } else {
      $('mediaTask').innerHTML = t('mediaOverview');
    }
    const box = $('mediaResult');
    box.hidden = !(st.task && st.checked);
    $('mediaNext').hidden = !(st.task && st.checked);
    if (st.task && st.checked) {
      const r = resultHtml(tp);
      box.className = `result ${r.ok ? 'ok' : 'bad'}`;
      box.innerHTML = r.html;
    }
    $('mediaTheorySum').textContent = t('mediaTheory', { x: tr(tp) });
    $('mediaTheoryList').innerHTML = tp.theory[lang].map((x) => `<li>${x}</li>`).join('');
    if (!st.task) $('mediaTheory').open = true;
    draw();
  }

  function fit() {
    const dpr = devicePixelRatio, w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w < 20 || h < 20) return null; // вкладка скрыта
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return [canvas.getContext('2d'), w, h];
  }
  const GALLERY = [['hemo', 'saur', 'beta'], ['mac', 'ecol', 'lacPosPpt'], ['emb', 'ecol', 'sheen'], ['msa', 'saur', 'yellow'],
    ['cit', 'kpne', 'pos'], ['mot', 'ecol', 'pos'], ['ftm', 'paer', 'aerobe'], ['hiss', 'ecol', null]];
  function draw() {
    const f = fit(); if (!f) return;
    const [ctx, w, h] = f;
    ctx.clearRect(0, 0, w, h);
    const L = { sec: t('sec') };
    if (st.task) { drawSpecimen(ctx, { x: 0, y: 0, w, h }, st.task, L); return; }
    const cols = w > h ? 4 : 2, rows = Math.ceil(GALLERY.length / cols);
    GALLERY.forEach(([topic, id, out], i) => {
      const org = ORGS.find((o) => o.id === id);
      const cell = { x: (i % cols) * w / cols, y: Math.floor(i / cols) * h / rows, w: w / cols, h: h / rows };
      drawSpecimen(ctx, cell, { topic, org, out: out ?? org.results.hiss, v: { z: 0.5, zone: 20, sec: 10 }, seed: 7 + i }, L);
    });
  }
  new ResizeObserver(draw).observe(canvas);
  onLang(render);
  newTask();

  /* ---------- Режимы: «Прочитай результат» / «Неизвестная культура» ---------- */
  const unk = initUnknown();
  const proc = initProc();
  const MODES = {
    read: { list: 'mediaTopics', bench: 'readBench', journal: 'readJournal', h: 'mediaTopicsH', redraw: draw },
    unk: { list: 'unkTests', bench: 'unkBench', journal: 'unkJournal', h: 'unkTestsH', redraw: unk.redraw },
    proc: { list: 'procTests', bench: 'procBench', journal: 'procJournal', h: 'procTestsH', redraw: proc.redraw },
  };
  let mode = 'read';
  function setMode(m) {
    mode = m;
    document.querySelectorAll('#mediaModes button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
    for (const [k, x] of Object.entries(MODES)) for (const id of [x.list, x.bench, x.journal]) $(id).hidden = k !== m;
    $('mediaListH').textContent = t(MODES[m].h);
    requestAnimationFrame(MODES[m].redraw);
  }
  $('mediaModes').addEventListener('click', (e) => { const b = e.target.closest('button[data-mode]'); if (b) setMode(b.dataset.mode); });
  onLang(() => { $('mediaListH').textContent = t(MODES[mode].h); });
  setMode('read');

  window.__media = {
    st, ORGS, TOPICS, unk: unk.api, proc: proc.api, redraw: () => { draw(); unk.redraw(); proc.redraw(); },
    current: () => (st.task ? { topic: st.task.topic, org: st.task.org.id, answer: st.task.out } : { topic: 'overview' }),
  };
  return { redraw: () => { draw(); unk.redraw(); proc.redraw(); } };
}
