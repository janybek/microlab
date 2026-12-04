import { ORGANISMS, STAIN_OPTIONS, SHAPE_OPTIONS, ARR_OPTIONS } from './organisms.js';
import { BACKGROUND } from './microscope.js';

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function idealColor(stain) {
  return (c) => {
    if (!c.gram) return undefined; // клетки хозяина — цвет фона окраски
    if (stain === 'ziehl') return c.gram === 'afb' ? 'red' : 'blue';
    return c.gram === '+' ? 'violet' : 'pink';
  };
}

export function initQuiz(scope, refreshStatus) {
  const $ = (id) => document.getElementById(id);
  const st = { queue: [], cur: null, morphOk: 0, speciesOk: 0, done: 0 };

  const groups = [
    { el: $('qStain'), name: 'stain', opts: STAIN_OPTIONS, field: 'gram' },
    { el: $('qShape'), name: 'shape', opts: SHAPE_OPTIONS, field: 'shape' },
    { el: $('qArr'), name: 'arr', opts: ARR_OPTIONS, field: 'arr' },
  ];
  for (const g of groups) {
    for (const o of g.opts) {
      const lab = document.createElement('label');
      lab.innerHTML = `<input type="radio" name="${g.name}" value="${o.key}">${o.ru}`;
      g.el.append(lab);
    }
    g.el.addEventListener('change', () => {
      $('qCheckMorph').disabled = !groups.every((x) => x.el.querySelector('input:checked'));
    });
  }

  function score() {
    $('qScore').innerHTML = st.done
      ? `Морфология верно: <b>${st.morphOk}</b> из ${st.done} · возбудитель верно: <b>${st.speciesOk}</b> из ${st.done} · осталось ${st.queue.length}`
      : `Препаратов в наборе: <b>${ORGANISMS.length}</b>. Сфокусируйтесь, осмотрите несколько полей, затем ответьте.`;
  }

  function next() {
    if (!st.queue.length) st.queue = shuffle([...ORGANISMS]);
    st.cur = st.queue.shift();
    const o = st.cur;
    scope.setSample(o.make(), {
      colorOf: idealColor(o.stain),
      hostColor: o.stain === 'ziehl' ? 'blue' : 'pink',
      bg: o.stain === 'ziehl' ? BACKGROUND.blue : BACKGROUND.pink,
    });
    $('quizStain').innerHTML = o.stain === 'ziehl'
      ? '<b>Препарат.</b> Мокрота, окраска по Цилю–Нильсену.'
      : '<b>Препарат.</b> Мазок, окраска по Граму.';
    for (const g of groups) {
      g.el.querySelectorAll('label').forEach((l) => { l.classList.remove('right', 'wrong'); l.querySelector('input').checked = false; l.querySelector('input').disabled = false; });
    }
    $('qCheckMorph').disabled = true;
    $('qCheckMorph').hidden = false;
    $('qSpecies').hidden = true;
    $('qResult').hidden = true;
    $('qNext').hidden = true;
    score();
    refreshStatus();
  }

  $('qCheckMorph').addEventListener('click', () => {
    const o = st.cur;
    let all = true;
    for (const g of groups) {
      const right = o[g.field];
      g.el.querySelectorAll('label').forEach((l) => {
        const inp = l.querySelector('input');
        inp.disabled = true;
        if (inp.value === right) l.classList.add('right');
        else if (inp.checked) { l.classList.add('wrong'); all = false; }
      });
    }
    st.morphAll = all;
    $('qCheckMorph').hidden = true;
    showSpecies();
  });

  function showSpecies() {
    const o = st.cur;
    const others = ORGANISMS.filter((x) => x !== o);
    const close = shuffle(others.filter((x) => x.gram === o.gram && x.shape === o.shape));
    const same = shuffle(others.filter((x) => x.gram === o.gram && !close.includes(x)));
    const rest = shuffle(others.filter((x) => !close.includes(x) && !same.includes(x)));
    const opts = shuffle([o, ...[...close, ...same, ...rest].slice(0, 3)]);
    const box = $('qOptions');
    box.innerHTML = '';
    for (const x of opts) {
      const b = document.createElement('button');
      b.textContent = x.la; b.dataset.id = x.id;
      b.addEventListener('click', () => answer(x, b));
      box.append(b);
    }
    $('qSpecies').hidden = false;
    box.querySelector('button').focus({ preventScroll: true });
  }

  function answer(x, btn) {
    const o = st.cur;
    const ok = x === o;
    $('qOptions').querySelectorAll('button').forEach((b) => { b.disabled = true; if (b.dataset.id === o.id) b.classList.add('right'); });
    if (!ok) btn.classList.add('wrong');
    st.done++;
    if (st.morphAll) st.morphOk++;
    if (ok) st.speciesOk++;
    const r = $('qResult');
    r.className = `result ${ok && st.morphAll ? 'ok' : 'bad'}`;
    r.innerHTML = `<h3>${ok ? 'Верно' : 'Неверно'}: <i>${o.la}</i></h3><p>${o.ru[0].toUpperCase() + o.ru.slice(1)}. ${o.note}</p>`;
    r.hidden = false;
    $('qNext').hidden = false;
    $('qNext').focus({ preventScroll: true });
    score();
  }
  $('qNext').addEventListener('click', next);

  return { start: () => { if (!st.cur) next(); } };
}
