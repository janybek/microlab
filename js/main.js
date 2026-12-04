import { Microscope } from './microscope.js';
import { initLab } from './lab.js';
import { initQuiz } from './quiz.js';

/** Подключает кнопки объективов, масло и микровинт к микроскопу. */
function bindScope(root, canvas, { oil = false } = {}) {
  const focus = root.querySelector('[data-focus]');
  const oilBtn = root.querySelector('[data-oil]');
  const status = root.querySelector('[data-status]');
  const scope = new Microscope(canvas, { onFocus: (v) => { focus.value = v; refresh(); } });
  scope.setOil(oil);

  function refresh() {
    oilBtn.setAttribute('aria-pressed', String(scope.oil));
    oilBtn.textContent = scope.oil ? 'Иммерсионное масло нанесено' : 'Капнуть иммерсионное масло';
    let text = '', warn = false;
    if (scope.needsOil) { text = 'Объектив ×100 — иммерсионный: без масла изображение мутное.'; warn = true; }
    else if (!scope.sharp) { text = 'Не в фокусе: покрутите микровинт или колесо мыши над полем зрения.'; warn = true; }
    else if (scope.obj === 10) text = 'Малое увеличение: видно, где мазок гуще. Клетки — едва заметные точки.';
    else text = 'Резко. Перетаскивайте препарат, чтобы осмотреть разные поля.';
    status.textContent = text;
    status.classList.toggle('warn', warn);
  }
  root.querySelectorAll('.obj').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('.obj').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    scope.setObjective(+b.dataset.o);
    refresh();
  }));
  oilBtn.addEventListener('click', () => { scope.setOil(!scope.oil); refresh(); });
  focus.addEventListener('input', () => { scope.setFocus(+focus.value); refresh(); });
  return { scope, refresh: () => { focus.value = scope.focus; refresh(); } };
}

const labScope = bindScope(document.querySelector('[data-scope="lab"]'), document.getElementById('labScope'));
initLab(labScope.scope, labScope.refresh);

const quizScope = bindScope(document.querySelector('[data-scope="quiz"]'), document.getElementById('quizScope'), { oil: true });
const quiz = initQuiz(quizScope.scope, quizScope.refresh);

document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => {
  const page = t.dataset.page;
  document.querySelectorAll('.tab').forEach((x) => x.setAttribute('aria-selected', String(x === t)));
  document.getElementById('pageLab').hidden = page !== 'lab';
  document.getElementById('pageQuiz').hidden = page !== 'quiz';
  if (page === 'quiz') quiz.start();
}));

window.__micro = { lab: labScope.scope, quiz: quizScope.scope };
