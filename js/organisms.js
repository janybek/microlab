// Каталог микроорганизмов и генераторы схематичных мазков.
// Все размеры — в микрометрах. Мир препарата: квадрат ±WORLD мкм.
export const WORLD = 70;

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const cell = (o) => ({ u: Math.random(), v: Math.random(), w: Math.random(), ...o });

/* ---------- Группы клеток ---------- */
function cluster(cx, cy, n, r, gram) {
  const out = [cell({ kind: 'coccus', x: cx, y: cy, r, gram })];
  let tries = 0;
  while (out.length < n && tries++ < 400) {
    const base = pick(out);
    const a = rnd(0, Math.PI * 2);
    const x = base.x + Math.cos(a) * r * 1.85, y = base.y + Math.sin(a) * r * 1.85;
    if (out.every((c) => Math.hypot(c.x - x, c.y - y) > r * 1.7)) out.push(cell({ kind: 'coccus', x, y, r, gram }));
  }
  return out;
}
function chain(cx, cy, n, r, gram) {
  const out = [];
  let a = rnd(0, Math.PI * 2), x = cx, y = cy;
  for (let i = 0; i < n; i++) {
    out.push(cell({ kind: 'coccus', x, y, r: r * rnd(0.92, 1.05), gram }));
    a += rnd(-0.25, 0.25);
    const gap = i % 2 === 0 ? 1.9 : 2.15; // цепочка из пар
    x += Math.cos(a) * r * gap; y += Math.sin(a) * r * gap;
  }
  return out;
}
function lancetPair(cx, cy, gram) {
  const a = rnd(0, Math.PI), len = 1.3, wid = 0.75;
  const dx = Math.cos(a) * len * 0.62, dy = Math.sin(a) * len * 0.62;
  return [
    cell({ kind: 'capsule', x: cx, y: cy, a, rx: len * 1.75, ry: wid * 1.5 }),
    cell({ kind: 'lancet', x: cx - dx, y: cy - dy, a: a + Math.PI, len, wid, gram }),
    cell({ kind: 'lancet', x: cx + dx, y: cy + dy, a, len, wid, gram }),
  ];
}
function beanPair(cx, cy, gram, r = 0.55) {
  const a = rnd(0, Math.PI);
  const dx = Math.cos(a) * r * 0.85, dy = Math.sin(a) * r * 0.85;
  return [
    cell({ kind: 'bean', x: cx - dx, y: cy - dy, a: a + Math.PI, r, gram }),
    cell({ kind: 'bean', x: cx + dx, y: cy + dy, a, r, gram }),
  ];
}
function packet(cx, cy, r, gram) {
  const out = [];
  const a = rnd(0, Math.PI / 2), ca = Math.cos(a), sa = Math.sin(a);
  for (const layer of [1, 0]) {
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const lx = i * r * 0.98 + layer * r * 0.55, ly = j * r * 0.98 - layer * r * 0.55;
      out.push(cell({ kind: 'coccus', x: cx + lx * ca - ly * sa, y: cy + lx * sa + ly * ca, r, gram, shade: layer ? -8 : 0 }));
    }
  }
  return out;
}
function rod(cx, cy, len, wid, gram, extra = {}) {
  return cell({ kind: 'rod', x: cx, y: cy, a: rnd(0, Math.PI * 2), len, wid, gram, ...extra });
}
function rodChain(cx, cy, n, len, wid, gram, spores) {
  const out = [];
  let a = rnd(0, Math.PI * 2), x = cx, y = cy;
  for (let i = 0; i < n; i++) {
    out.push(cell({ kind: 'rod', x, y, a, len, wid, gram, square: true }));
    if (spores && Math.random() < 0.35) out.push(cell({ kind: 'spore', x, y, a, rx: wid * 0.42, ry: wid * 0.32 }));
    const na = a + rnd(-0.18, 0.18);
    x += Math.cos(a) * len * 0.52 + Math.cos(na) * len * 0.52;
    y += Math.sin(a) * len * 0.52 + Math.sin(na) * len * 0.52;
    a = na;
  }
  return out;
}
function drumstick(cx, cy, gram) {
  const a = rnd(0, Math.PI * 2), len = rnd(3.6, 4.6), wid = 0.5, sr = 0.62;
  const ex = cx + Math.cos(a) * (len / 2 + sr * 0.7), ey = cy + Math.sin(a) * (len / 2 + sr * 0.7);
  return [
    cell({ kind: 'rod', x: cx, y: cy, a, len, wid, gram }),
    cell({ kind: 'spore', x: ex, y: ey, a, rx: sr, ry: sr, ring: true }),
  ];
}
function corynePair(cx, cy, gram) {
  const a = rnd(0, Math.PI * 2), spread = rnd(0.5, 1.1), len = rnd(2.6, 3.4);
  const mk = (ang) => cell({ kind: 'rod', a: ang, len, wid: 0.5, gram, club: true,
    x: cx + Math.cos(ang) * len * 0.48, y: cy + Math.sin(ang) * len * 0.48 });
  return [mk(a), mk(a + spread)];
}
function yeast(cx, cy, gram) {
  const a = rnd(0, Math.PI * 2), rx = rnd(1.8, 2.3), ry = rx * rnd(0.72, 0.85);
  const out = [cell({ kind: 'yeast', x: cx, y: cy, a, rx, ry, gram })];
  if (Math.random() < 0.6) {
    const br = rx * rnd(0.45, 0.6);
    out.push(cell({ kind: 'yeast', x: cx + Math.cos(a) * (rx + br * 0.8), y: cy + Math.sin(a) * (rx + br * 0.8), a, rx: br, ry: br * 0.85, gram }));
  }
  return out;
}
function pseudohypha(cx, cy, gram) {
  const out = [];
  let a = rnd(0, Math.PI * 2), x = cx, y = cy;
  const n = Math.floor(rnd(3, 6));
  for (let i = 0; i < n; i++) {
    const len = rnd(6, 9);
    out.push(cell({ kind: 'rod', x, y, a, len, wid: 2.2, gram }));
    if (Math.random() < 0.5) {
      const ba = a + rnd(0.8, 1.4) * (Math.random() < 0.5 ? -1 : 1);
      out.push(cell({ kind: 'yeast', x: x + Math.cos(ba) * 2.6, y: y + Math.sin(ba) * 2.6, a: ba, rx: 1.5, ry: 1.2, gram }));
    }
    const na = a + rnd(-0.35, 0.35);
    x += Math.cos(a) * len * 0.5 + Math.cos(na) * len * 0.5;
    y += Math.sin(a) * len * 0.5 + Math.sin(na) * len * 0.5;
    a = na;
  }
  return out;
}
function leukocyte(cx, cy, inside) {
  const out = [cell({ kind: 'leuko', x: cx, y: cy, r: rnd(5.5, 6.5), lobes: Math.floor(rnd(3, 5)), a: rnd(0, 6.28) })];
  if (inside) {
    for (let i = 0; i < Math.floor(rnd(4, 9)); i++) {
      const d = rnd(1.5, 4.5), a = rnd(0, 6.28);
      out.push(...beanPair(cx + Math.cos(a) * d, cy + Math.sin(a) * d, '-', 0.42));
    }
  }
  return out;
}
function epithelial(cx, cy) {
  return [cell({ kind: 'epi', x: cx, y: cy, r: rnd(14, 20), a: rnd(0, 6.28) })];
}

/* ---------- Заполнение препарата ---------- */
function scatter(count, make, margin = 6) {
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push(...make(rnd(-WORLD + margin, WORLD - margin), rnd(-WORLD + margin, WORLD - margin)));
  }
  return out;
}
const hosts = (n, inside = false) => scatter(n, (x, y) => leukocyte(x, y, inside), 10);

/* ---------- Каталог ---------- */
// gram: '+', '-' или 'afb' (кислотоустойчивые, окраска по Цилю–Нильсену)
export const ORGANISMS = [
  { id: 'saur', en: "Golden staphylococcus", la: 'Staphylococcus aureus', ru: 'золотистый стафилококк', stain: 'gram', gram: '+', shape: 'cocci', arr: 'clusters',
    note: 'Грамположительные кокки, расположенные гроздьями.',
    noteEn: "Gram-positive cocci arranged in clusters.",
    make: () => [...hosts(5), ...scatter(160, (x, y) => cluster(x, y, Math.floor(rnd(5, 22)), 0.5, '+'))] },
  { id: 'spyo', en: "Group A streptococcus", la: 'Streptococcus pyogenes', ru: 'пиогенный стрептококк', stain: 'gram', gram: '+', shape: 'cocci', arr: 'chains',
    note: 'Грамположительные кокки, расположенные цепочками.',
    noteEn: "Gram-positive cocci arranged in chains.",
    make: () => [...hosts(5), ...scatter(140, (x, y) => chain(x, y, Math.floor(rnd(6, 18)), 0.45, '+'))] },
  { id: 'spne', en: "Pneumococcus", la: 'Streptococcus pneumoniae', ru: 'пневмококк', stain: 'gram', gram: '+', shape: 'cocci', arr: 'pairs',
    note: 'Грамположительные ланцетовидные диплококки, окружённые капсулой.',
    noteEn: "Gram-positive lancet-shaped diplococci surrounded by a capsule.",
    make: () => [...hosts(6), ...scatter(260, (x, y) => lancetPair(x, y, '+'))] },
  { id: 'ngon', en: "Gonococcus", la: 'Neisseria gonorrhoeae', ru: 'гонококк', stain: 'gram', gram: '-', shape: 'cocci', arr: 'pairs',
    note: 'Грамотрицательные бобовидные диплококки, много внутри лейкоцитов (незавершённый фагоцитоз).',
    noteEn: "Gram-negative bean-shaped diplococci, many inside leukocytes (incomplete phagocytosis).",
    make: () => [...hosts(40, true), ...scatter(130, (x, y) => beanPair(x, y, '-'))] },
  { id: 'sarc', en: "Sarcina", la: 'Sarcina ventriculi', ru: 'сарцина желудка', stain: 'gram', gram: '+', shape: 'cocci', arr: 'packets',
    note: 'Грамположительные крупные кокки, расположенные пакетами по 8 клеток.',
    noteEn: "Large Gram-positive cocci arranged in packets of 8 cells.",
    make: () => scatter(110, (x, y) => packet(x, y, 0.9, '+')) },
  { id: 'ecol', en: "E. coli", la: 'Escherichia coli', ru: 'кишечная палочка', stain: 'gram', gram: '-', shape: 'rods', arr: 'single',
    note: 'Грамотрицательные палочки средней величины с закруглёнными концами, расположены беспорядочно.',
    noteEn: "Gram-negative medium-sized rods with rounded ends, arranged randomly.",
    make: () => [...hosts(4), ...scatter(420, (x, y) => [rod(x, y, rnd(2, 3), rnd(0.6, 0.7), '-')])] },
  { id: 'kpne', en: "Klebsiella (Friedländer's bacillus)", la: 'Klebsiella pneumoniae', ru: 'клебсиелла (палочка Фридлендера)', stain: 'gram', gram: '-', shape: 'rods', arr: 'single',
    note: 'Грамотрицательные короткие толстые палочки, часто попарно, окружены капсулой.',
    noteEn: "Short thick Gram-negative rods, often in pairs, surrounded by a capsule.",
    make: () => [...hosts(4), ...scatter(220, (x, y) => {
      const a = rnd(0, 6.28), c = { len: rnd(1.6, 2.1), wid: 0.95 };
      const r1 = cell({ kind: 'rod', x, y, a, ...c, gram: '-' });
      const r2 = cell({ kind: 'rod', x: x + Math.cos(a) * c.len * 1.05, y: y + Math.sin(a) * c.len * 1.05, a, ...c, gram: '-' });
      const pair = Math.random() < 0.55;
      const mx = pair ? (x + r2.x) / 2 : x, my = pair ? (y + r2.y) / 2 : y;
      return [cell({ kind: 'capsule', x: mx, y: my, a, rx: pair ? c.len * 1.75 : c.len * 0.95, ry: 1.25 }), r1, ...(pair ? [r2] : [])];
    })] },
  { id: 'hinf', en: "Haemophilus", la: 'Haemophilus influenzae', ru: 'гемофильная палочка', stain: 'gram', gram: '-', shape: 'coccobacilli', arr: 'single',
    note: 'Грамотрицательные мелкие коккобактерии, расположены беспорядочно.',
    noteEn: "Small Gram-negative coccobacilli, arranged randomly.",
    make: () => [...hosts(8), ...scatter(700, (x, y) => [rod(x, y, rnd(0.8, 1.3), 0.45, '-')])] },
  { id: 'vcho', en: "Cholera vibrio", la: 'Vibrio cholerae', ru: 'холерный вибрион', stain: 'gram', gram: '-', shape: 'curved', arr: 'single',
    note: 'Грамотрицательные изогнутые палочки в виде запятой, расположены беспорядочно («стайка рыб»).',
    noteEn: "Gram-negative comma-shaped curved rods, arranged randomly (\"school of fish\").",
    make: () => scatter(420, (x, y) => [cell({ kind: 'comma', x, y, a: rnd(0, 6.28), len: rnd(1.6, 2.4), wid: 0.6, bend: rnd(0.5, 0.8), gram: '-' })]) },
  { id: 'hpyl', en: "Helicobacter", la: 'Helicobacter pylori', ru: 'хеликобактер', stain: 'gram', gram: '-', shape: 'curved', arr: 'single',
    note: 'Грамотрицательные S-образные и спиральные бактерии.',
    noteEn: "Gram-negative S-shaped and spiral bacteria.",
    make: () => [...scatter(3, (x, y) => epithelial(x, y), 20), ...scatter(300, (x, y) => [cell({ kind: 'spiral', x, y, a: rnd(0, 6.28), len: rnd(2.6, 3.6), wid: 0.5, waves: pick([1, 1.5, 2]), gram: '-' })])] },
  { id: 'bant', en: "Anthrax bacillus", la: 'Bacillus anthracis', ru: 'сибиреязвенная бацилла', stain: 'gram', gram: '+', shape: 'rods', arr: 'chains',
    note: 'Грамположительные крупные палочки с обрубленными концами, в цепочках («бамбуковая трость»), центральные споры.',
    noteEn: "Large Gram-positive rods with square ends in chains (\"bamboo cane\"), central spores.",
    make: () => scatter(55, (x, y) => rodChain(x, y, Math.floor(rnd(3, 9)), rnd(4.5, 6), 1.15, '+', true)) },
  { id: 'ctet', en: "Tetanus bacillus", la: 'Clostridium tetani', ru: 'столбнячная палочка', stain: 'gram', gram: '+', shape: 'rods', arr: 'single',
    note: 'Грамположительные тонкие палочки с круглой терминальной спорой («барабанные палочки»).',
    noteEn: "Thin Gram-positive rods with a round terminal spore (\"drumsticks\").",
    make: () => scatter(260, (x, y) => (Math.random() < 0.7 ? drumstick(x, y, '+') : [rod(x, y, rnd(3.5, 4.5), 0.5, '+')])) },
  { id: 'cdip', en: "Diphtheria bacillus", la: 'Corynebacterium diphtheriae', ru: 'коринебактерия дифтерии', stain: 'gram', gram: '+', shape: 'rods', arr: 'angle',
    note: 'Грамположительные тонкие палочки с булавовидными утолщениями, расположены под углом («растопыренные пальцы»).',
    noteEn: "Thin Gram-positive rods with club-shaped ends, arranged at angles (\"Chinese letters\").",
    make: () => [...hosts(4), ...scatter(200, (x, y) => corynePair(x, y, '+'))] },
  { id: 'mtub', en: "Tubercle bacillus", la: 'Mycobacterium tuberculosis', ru: 'микобактерия туберкулёза', stain: 'ziehl', gram: 'afb', shape: 'rods', arr: 'single',
    note: 'Кислотоустойчивые тонкие слегка изогнутые палочки: красные на синем фоне (окраска по Цилю–Нильсену).',
    noteEn: "Acid-fast thin slightly curved rods: red on a blue background (Ziehl–Neelsen stain).",
    make: () => [...hosts(14),
      ...scatter(60, (x, y) => [rod(x, y, rnd(2.4, 3.8), 0.36, 'afb', { bend: rnd(0, 0.35) })]),
      ...scatter(10, (x, y) => Array.from({ length: Math.floor(rnd(4, 9)) }, () => rod(x + rnd(-2, 2), y + rnd(-2, 2), rnd(2.4, 3.6), 0.36, 'afb'))),
      ...scatter(40, (x, y) => cluster(x, y, Math.floor(rnd(2, 6)), 0.45, '+'))] },
  { id: 'calb', en: "Candida", la: 'Candida albicans', ru: 'кандида', stain: 'gram', gram: '+', shape: 'yeast', arr: 'pseudohyphae',
    note: 'Грамположительные крупные овальные почкующиеся дрожжевые клетки и псевдомицелий.',
    noteEn: "Large Gram-positive oval budding yeast cells and pseudohyphae.",
    make: () => [...scatter(5, (x, y) => epithelial(x, y), 20), ...scatter(70, (x, y) => yeast(x, y, '+')), ...scatter(9, (x, y) => pseudohypha(x, y, '+'))] },
];

/* ---------- Смесь для окраски по Граму ---------- */
export function gramMixSmear() {
  return [
    ...hosts(5),
    ...scatter(45, (x, y) => cluster(x, y, Math.floor(rnd(5, 18)), 0.5, '+')),
    ...scatter(260, (x, y) => [rod(x, y, rnd(2, 3), rnd(0.6, 0.7), '-')]),
  ];
}

/* ---------- Ответы для «Определи по мазку» ---------- */
export const STAIN_OPTIONS = [
  { key: '+', ru: 'Грамположительные (фиолетовые)', en: 'Gram-positive (purple)' },
  { key: '-', ru: 'Грамотрицательные (розовые)', en: 'Gram-negative (pink)' },
  { key: 'afb', ru: 'Кислотоустойчивые (красные по Цилю–Нильсену)', en: 'Acid-fast (red, Ziehl–Neelsen)' },
];
export const SHAPE_OPTIONS = [
  { key: 'cocci', ru: 'Кокки', en: 'Cocci' },
  { key: 'rods', ru: 'Палочки', en: 'Rods' },
  { key: 'coccobacilli', ru: 'Коккобактерии', en: 'Coccobacilli' },
  { key: 'curved', ru: 'Извитые, изогнутые', en: 'Curved, spiral' },
  { key: 'yeast', ru: 'Дрожжевые клетки', en: 'Yeast cells' },
];
export const ARR_OPTIONS = [
  { key: 'clusters', ru: 'Гроздья', en: 'Clusters' },
  { key: 'chains', ru: 'Цепочки', en: 'Chains' },
  { key: 'pairs', ru: 'Пары (диплококки)', en: 'Pairs (diplococci)' },
  { key: 'packets', ru: 'Пакеты', en: 'Packets' },
  { key: 'angle', ru: 'Под углом друг к другу', en: 'At angles to each other' },
  { key: 'pseudohyphae', ru: 'Почкование, псевдомицелий', en: 'Budding, pseudohyphae' },
  { key: 'single', ru: 'Одиночно, беспорядочно', en: 'Single, random' },
];
