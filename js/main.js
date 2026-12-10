import { Microscope } from './microscope.js';
import { initLab } from './lab.js';
import { initQuiz } from './quiz.js';
import { initCatalase } from './catalase.js';
import { initMedia } from './media.js';
import { initPcr } from './pcr.js';
import { initElisa } from './elisa.js';
import { t, lang, setLang, onLang, applyStatic } from './i18n.js';

/** Подключает кнопки объективов, масло, микровинт и клавиатуру к микроскопу. */
function bindScope(root, canvas, { oil = false } = {}) {
  const focus = root.querySelector('[data-focus]');
  const oilBtn = root.querySelector('[data-oil]');
  const status = root.querySelector('[data-status]');
  const sharpBar = root.querySelector('[data-sharp]');
  const scope = new Microscope(canvas, { onFocus: (v) => { focus.value = v; refresh(); } });
  scope.setOil(oil);

  function refresh() {
    oilBtn.setAttribute('aria-pressed', String(scope.oil));
    oilBtn.textContent = scope.oil ? t('oilOn') : t('oilAdd');
    oilBtn.classList.toggle('nudge', scope.needsOil);
    let key = 'stSharp', warn = false;
    if (scope.needsOil) { key = 'stNeedOil'; warn = true; }
    else if (!scope.sharp) { key = 'stBlur'; warn = true; }
    else if (scope.obj === 10) key = 'stLow';
    status.textContent = t(key);
    status.classList.toggle('warn', warn);
    const v = scope.sharpness;
    sharpBar.style.width = `${Math.round(v * 100)}%`;
    sharpBar.classList.toggle('ok', scope.sharp);
  }
  const setObj = (o) => {
    root.querySelectorAll('.obj').forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.o === o)));
    scope.setObjective(o);
    refresh();
  };
  const nudgeFocus = (d) => { scope.setFocus(scope.focus + d); focus.value = scope.focus; refresh(); };
  root.querySelectorAll('.obj').forEach((b) => b.addEventListener('click', () => setObj(+b.dataset.o)));
  oilBtn.addEventListener('click', () => { scope.setOil(!scope.oil); refresh(); });
  focus.addEventListener('input', () => { scope.setFocus(+focus.value); refresh(); });
  // Кнопки микровинта: нажать — шаг, удерживать — плавно крутить.
  root.querySelectorAll('[data-fstep]').forEach((b) => {
    let timer = null;
    const stop = () => { clearInterval(timer); timer = null; };
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const d = +b.dataset.fstep * 0.006;
      nudgeFocus(d);
      timer = setInterval(() => nudgeFocus(d), 60);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, stop));
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nudgeFocus(+b.dataset.fstep * 0.01); } });
  });
  canvas.addEventListener('keydown', (e) => {
    const k = e.key;
    const pan = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.25], ArrowDown: [0, 0.25] }[k];
    if (pan) scope.panBy(...pan);
    else if (k === 'PageUp' || k === '+' || k === '=') nudgeFocus(0.01);
    else if (k === 'PageDown' || k === '-') nudgeFocus(-0.01);
    else if (k === '1' || k === '2' || k === '3') setObj([10, 40, 100][+k - 1]);
    else if (k === 'o' || k === 'O' || k === 'щ' || k === 'Щ') { scope.setOil(!scope.oil); refresh(); }
    else return;
    e.preventDefault();
  });
  onLang(refresh);
  return { scope, refresh: () => { focus.value = scope.focus; refresh(); } };
}

applyStatic();
document.title = t('title');
document.documentElement.lang = lang;
document.querySelectorAll('[data-lang]').forEach((b) => {
  b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  b.addEventListener('click', () => setLang(b.dataset.lang));
});

const labScope = bindScope(document.querySelector('[data-scope="lab"]'), document.getElementById('labScope'));
initLab(labScope.scope, labScope.refresh);

const quizScope = bindScope(document.querySelector('[data-scope="quiz"]'), document.getElementById('quizScope'), { oil: true });
const quiz = initQuiz(quizScope.scope, quizScope.refresh);
const cat = initCatalase();
const media = initMedia();
const pcr = initPcr();
const elisa = initElisa();

const PAGES = { lab: 'pageLab', cat: 'pageCat', media: 'pageMedia', pcr: 'pagePcr', elisa: 'pageElisa', quiz: 'pageQuiz' };
function showPage(page) {
  if (!PAGES[page]) page = 'lab';
  document.querySelectorAll('.tab').forEach((x) => x.setAttribute('aria-selected', String(x.dataset.page === page)));
  for (const [k, id] of Object.entries(PAGES)) document.getElementById(id).hidden = k !== page;
  document.body.dataset.page = page;
  if (page === 'quiz') quiz.start();
  if (page === 'cat') requestAnimationFrame(cat.redraw);
  if (page === 'media') requestAnimationFrame(media.redraw);
  if (page === 'pcr') requestAnimationFrame(pcr.redraw);
  if (page === 'elisa') requestAnimationFrame(elisa.redraw);
  if (location.hash.slice(1) !== page) history.replaceState(null, '', `#${page}`);
}
document.querySelectorAll('.tab').forEach((tb) => tb.addEventListener('click', () => showPage(tb.dataset.page)));
showPage(location.hash.slice(1));
addEventListener('hashchange', () => showPage(location.hash.slice(1)));

window.__micro = { lab: labScope.scope, quiz: quizScope.scope, setLang };
