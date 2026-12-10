// «Поставь тест»: шаги постановки каждого теста и к чему приводят ошибки.
// Составил Claude по методичке кафедры (Unit 5, разделы Test Procedure и Limitations) — ПРОВЕРИТЬ ПРЕПОДАВАТЕЛЮ.
//
// Шаг: q — вопрос; options — варианты (порядок на экране перемешивается).
// Вариант: ok — правильно по методике; why — пояснение (для ошибки — что не так, для верного — подсказка или пусто);
// fx — что ошибка делает с результатом:
//   { set: 'pos' }            — результат становится таким (ложный);
//   { map: { pos: 'neg' } }   — меняет только указанные исходы;
//   { invalid: true }         — роста нет, результат оценить нельзя;
//   { v: { sec: 120 } }       — меняет условия показа (время для оксидазы);
//   { hiss: { A: 'AG' } }     — для ряда Гисса: замена исходов в каждой пробирке;
//   { zone: 'S' }             — для дисков: зона больше настоящей (редкий газон).

const s = (key, ok, ru, en, why = null, fx = null) => ({ key, ok, ru, en, why, fx });
const w = (ru, en) => ({ ru, en });
const q = (ru, en) => ({ ru, en });

// Общие шаги для чашек MacConkey / EMB / MSA
const plateSteps = (medRu, medEn) => [
  { q: q('Как засеять?', 'How do you inoculate?'), options: [
    s('streak', true, `Штрихом на изоляцию по поверхности ${medRu}`, `Streak for isolation on ${medEn}`),
    s('lawn', false, 'Растереть материал сплошным газоном по всей чашке', 'Spread the material as a lawn over the whole plate',
      w('Нужны отдельные колонии: в сплошном росте не видно цвета отдельных колоний и смешанную культуру не разделить.', 'You need isolated colonies: confluent growth hides colony colour and mixed cultures cannot be separated.')),
  ] },
  { q: q('Как инкубировать?', 'How do you incubate?'), options: [
    s('aer', true, '35–37 °C, аэробно', '35–37 °C, aerobic'),
    s('fridge', false, 'Сразу убрать в холодильник до следующего занятия', 'Put straight into the refrigerator until the next class',
      w('При 4 °C бактерии не растут — оценивать нечего.', 'Bacteria do not grow at 4 °C — there is nothing to read.'), { invalid: true }),
  ] },
  { q: q('Когда оценивать?', 'When do you read it?'), options: [
    s('24', true, 'Через 18–24 ч', 'After 18–24 h'),
    s('4d', false, 'Через 4 дня — пусть вырастет побольше', 'After 4 days — let it grow more',
      w('Методичка: такие среды читают через 18–24 ч — при хранении цвет колоний и среды меняется.', 'Read these media at 18–24 h: colours of colonies and medium change with storage.')),
  ] },
];

export const PROCS = {
  hemo: [
    { q: q('Как засеять кровяной агар?', 'How do you inoculate blood agar?'), options: [
      s('streak', true, 'Штрихом на изоляцию', 'Streak for isolation'),
      s('lawn', false, 'Сплошным газоном', 'As a confluent lawn',
        w('Тип гемолиза оценивают вокруг отдельных колоний — при сплошном росте зоны сливаются.', 'Hemolysis is judged around isolated colonies — in a lawn the zones merge.')),
    ] },
    { q: q('Последний штрих?', 'The last streak?'), options: [
      s('stab', true, 'Последний штрих — укол иглой в агар', 'Make the last streak a needle stab into the agar',
        w('Под поверхностью лучше видна β-зона от кислородочувствительного стрептолизина O.', 'Below the surface the β-zone of oxygen-labile streptolysin O is clearer.')),
      s('nostab', true, 'Обычный штрих без укола', 'An ordinary streak without a stab',
        w('Допустимо, но с уколом β-гемолиз стрептококков виден надёжнее.', 'Acceptable, but a stab shows streptococcal β-hemolysis more reliably.')),
    ] },
    { q: q('Как инкубировать?', 'How do you incubate?'), options: [
      s('co2', true, '37 °C, 24–48 ч; стрептококков — в CO₂-инкубаторе', '37 °C, 24–48 h; streptococci in the CO₂ incubator'),
      s('fridge', false, 'Сразу в холодильник, посмотреть через неделю', 'Straight into the refrigerator, look in a week',
        w('При 4 °C роста нет — оценивать нечего.', 'No growth at 4 °C — nothing to read.'), { invalid: true }),
    ] },
  ],
  mac: plateSteps('агара MacConkey', 'MacConkey agar'),
  emb: plateSteps('агара EMB', 'EMB agar'),
  msa: plateSteps('маннит-солевого агара', 'mannitol salt agar'),

  bacsxt: [
    { q: q('Какую культуру тестировать?', 'Which culture do you test?'), options: [
      s('beta', true, 'Только β-гемолитический стрептококк (гемолиз уже определён)', 'Only a β-hemolytic streptococcus (hemolysis already known)'),
      s('any', false, 'Любой стрептококк, гемолиз не смотрели', 'Any streptococcus, hemolysis not checked',
        w('Методичка: тестируют только β-гемолитических стрептококков, иначе вывод по таблице не имеет смысла.', 'Only β-hemolytic streptococci should be tested, otherwise the table does not apply.')),
    ] },
    { q: q('Как засеять?', 'How do you inoculate?'), options: [
      s('mcf', true, '3–4 колонии в воду до 0,5 по МакФарланду, тампоном сплошной газон', '3–4 colonies in water to 0.5 McFarland, swab a confluent lawn'),
      s('light', false, 'Петлёй несколько штрихов — газон редкий', 'A few loop streaks — a light lawn',
        w('Рост должен быть сплошным: при редком засеве не-A стрептококки кажутся чувствительными к бацитрацину (ложная зона).', 'Growth must be confluent: a light lawn makes non-group-A strains look bacitracin-susceptible (false zone).'), { zone: 'S' }),
    ] },
    { q: q('Как положить диски?', 'How do you place the disks?'), options: [
      s('thirds', true, 'Чашку мысленно на трети, B и SXT — каждый в свою треть, прижать', 'Divide the plate in thirds, B and SXT each in its own third, press down'),
      s('loose', false, 'Бросить диски рядом в центр, не прижимать', 'Drop both disks together in the centre, do not press',
        w('Диски прижимают к агару и кладут раздельно: иначе зоны сливаются и диск может не прилегать.', 'Press disks onto the agar and keep them apart: otherwise zones merge and disks may not touch the agar.')),
    ] },
    { q: q('Как инкубировать?', 'How do you incubate?'), options: [
      s('co2', true, '35 °C, 5–10 % CO₂, 18–24 ч; при отрицательном — ещё 24 ч', '35 °C, 5–10 % CO₂, 18–24 h; another 24 h if negative'),
      s('room', false, 'При комнатной температуре на столе', 'At room temperature on the bench',
        w('Стрептококкам нужны 35 °C и CO₂ — при комнатной температуре рост слабый и зоны ненадёжны.', 'Streptococci need 35 °C and CO₂ — at room temperature growth is poor and zones unreliable.')),
    ] },
  ],

  novo: [
    { q: q('Какую культуру тестировать?', 'Which culture do you test?'), options: [
      s('cons', true, 'Коагулазоотрицательный стафилококк из мочи', 'A coagulase-negative staphylococcus from urine'),
      s('any', false, 'Любой стафилококк из любого материала', 'Any staphylococcus from any specimen',
        w('Методичка: тест имеет смысл для КОС из мочи; на других изолятах может ввести в заблуждение.', 'The test is meaningful for urinary CoNS; on other isolates it can mislead.')),
    ] },
    { q: q('Как засеять?', 'How do you inoculate?'), options: [
      s('mcf', true, 'Суспензия 0,5 по МакФарланду, тампоном сплошной газон', '0.5 McFarland suspension, swab a confluent lawn'),
      s('light', false, 'Петлёй пара штрихов', 'A couple of loop streaks',
        w('Редкий газон даёт ложно большую зону — устойчивый S. saprophyticus покажется чувствительным.', 'A light lawn gives a falsely large zone — resistant S. saprophyticus looks susceptible.'), { zone: 'S' }),
    ] },
    { q: q('Диск?', 'The disk?'), options: [
      s('warm', true, 'Диск согреть до комнатной температуры, положить и слегка прижать', 'Let the disk reach room temperature, apply and press lightly'),
      s('cold', false, 'Диск прямо из холодильника, не прижимать', 'Disk straight from the fridge, not pressed',
        w('Диски сначала согревают до комнатной температуры и прижимают, чтобы был полный контакт с агаром.', 'Disks are warmed to room temperature and pressed for full contact with the agar.')),
    ] },
  ],

  coag: [
    { q: q('Плазма?', 'Plasma?'), options: [
      s('thaw', true, 'Разморозить пробирку с 0,5 мл кроличьей плазмы', 'Thaw a tube of 0.5 mL rabbit plasma'),
      s('frozen', false, 'Внести культуру в ещё замороженную плазму', 'Inoculate the plasma while still frozen',
        w('В замороженной плазме фермент не работает: сгустка не будет (ложноотрицательно).', 'The enzyme cannot act in frozen plasma: no clot (false negative).'), { set: 'neg' }),
    ] },
    { q: q('Что внести?', 'What do you add?'), options: [
      s('iso', true, 'Петлю изолированной колонии', 'A loopful of a well-isolated colony'),
      s('mix', false, 'Соскоб с участка, где колонии слились', 'A scraping from an area of mixed growth',
        w('Берут изолированную колонию: из смешанного роста результат нельзя отнести к одной бактерии.', 'Use an isolated colony: with mixed growth the result cannot be assigned to one organism.')),
    ] },
    { q: q('Инкубация?', 'Incubation?'), options: [
      s('4h', true, '35 °C 4 ч, смотреть каждые 30 мин; нет сгустка — на ночь при комнатной температуре', '35 °C for 4 h, check every 30 min; no clot — overnight at room temperature'),
      s('35night', false, 'Сразу на ночь при 35 °C, посмотреть утром', 'Straight overnight at 35 °C, look in the morning',
        w('При долгой инкубации при 35 °C некоторые штаммы выделяют фибринолизин и растворяют сгусток (ложноотрицательно).', 'After long incubation at 35 °C some strains make fibrinolysin and dissolve the clot (false negative).'), { set: 'neg' }),
    ] },
    { q: q('Как проверить сгусток?', 'How do you check for a clot?'), options: [
      s('tilt', true, 'Осторожно наклонить пробирку', 'Gently tilt the tube'),
      s('shake', false, 'Встряхнуть пробирку', 'Shake the tube',
        w('Встряхивание разрушает сгусток — положительный тест станет ложноотрицательным.', 'Shaking breaks the clot — a positive test becomes falsely negative.'), { set: 'neg' }),
    ] },
  ],

  oxid: [
    { q: q('Какую культуру взять?', 'Which culture?'), options: [
      s('fresh', true, 'Свежую (18–24 ч) изолированную колонию при комнатной температуре', 'A fresh (18–24 h) isolated colony at room temperature'),
      s('cold', false, 'Колонию прямо из холодильника', 'A colony straight from the refrigerator',
        w('Культуры из холодильника сначала согревают до комнатной температуры — холодные реагируют слабо (ложноотрицательно).', 'Refrigerated cultures must warm to room temperature — cold ones react weakly (false negative).'), { map: { pos: 'neg' } }),
    ] },
    { q: q('Сколько реактива?', 'How much reagent?'), options: [
      s('few', true, 'Несколько капель на фильтровальную бумагу', 'A few drops on filter paper'),
      s('flood', false, 'Залить бумагу реактивом', 'Flood the paper with reagent',
        w('Избыток реактива ослабляет окраску у оксидазоположительных (ложноотрицательно).', 'Excess reagent makes the colour fade in oxidase-positive organisms (false negative).'), { map: { pos: 'neg' } }),
    ] },
    { q: q('Чем нанести колонию?', 'What do you use to apply the colony?'), options: [
      s('wood', true, 'Деревянной палочкой', 'A wooden stick'),
      s('plat', true, 'Платиновой петлёй', 'A platinum loop'),
      s('steel', false, 'Стальной (нихромовой) петлёй', 'A steel (nichrome) loop',
        w('Железо петли само окисляет реактив — ложноположительный результат.', 'Iron in the loop oxidises the reagent — false positive.'), { set: 'pos' }),
    ] },
    { q: q('Когда оценить?', 'When do you read it?'), options: [
      s('30', true, 'В течение 30 секунд', 'Within 30 seconds'),
      s('2min', false, 'Через 2 минуты', 'After 2 minutes',
        w('Окраска позже 30 секунд не считается — у отрицательных бумага со временем тоже розовеет.', 'Colour after 30 seconds does not count — negatives also turn pinkish with time.'), { v: { sec: 120, late: true } }),
    ] },
  ],

  salt: [
    { q: q('Что сделать до посева?', 'What comes before inoculation?'), options: [
      s('cat', true, 'Убедиться, что культура каталазоотрицательная', 'Confirm the culture is catalase-negative'),
      s('skip', false, 'Сразу сеять — каталазу не делали', 'Inoculate straight away — no catalase test',
        w('Сначала каталаза: стафилококки (каталаза +) растут и при 10 % соли, тест рассчитан на каталазоотрицательных кокков.', 'Catalase first: staphylococci (catalase +) grow even at 10 % salt; the test is for catalase-negative cocci.')),
    ] },
    { q: q('Сколько внести?', 'How much inoculum?'), options: [
      s('light', true, '2–3 колонии, засев лёгкий', '2–3 colonies, a light inoculum'),
      s('heavy', false, 'Снять весь сектор роста', 'A whole sector of growth',
        w('Густой засев даёт муть сам по себе — ложноположительный результат.', 'A heavy inoculum makes the broth turbid by itself — false positive.'), { set: 'pos' }),
    ] },
    { q: q('Инкубация?', 'Incubation?'), options: [
      s('loose', true, 'Крышку ослабить, 37 °C, 24 ч; при отрицательном — до 72 ч', 'Loosen the cap, 37 °C, 24 h; up to 72 h if negative'),
      s('24only', false, 'Плотно закрыть, через 24 ч записать «нет роста» и выбросить', 'Close tightly, at 24 h record "no growth" and discard',
        w('Крышку ослабляют, а отрицательный результат подтверждают только через 72 ч.', 'Loosen the cap, and confirm a negative only at 72 h.')),
    ] },
  ],

  cit: [
    { q: q('Сколько культуры?', 'How much culture?'), options: [
      s('light', true, 'Немного с одной колонии', 'A little from one colony'),
      s('heavy', false, 'Густо, из бульонной культуры', 'Heavy, from a broth culture',
        w('С густым засевом или бульоном переносятся питательные вещества — возможен ложноположительный рост.', 'A heavy or broth inoculum carries over nutrients — false-positive growth is possible.'), { set: 'pos' }),
    ] },
    { q: q('Как засеять?', 'How do you inoculate?'), options: [
      s('surface', true, 'Штрихом по поверхности скоса', 'Streak the slant surface'),
      s('stab', false, 'Только уколом до дна', 'Only stab to the bottom',
        w('Методичка: засевают поверхность скоса — реакция идёт в аэробных условиях.', 'Inoculate the slant surface — the reaction needs aerobic conditions.')),
    ] },
    { q: q('Инкубация?', 'Incubation?'), options: [
      s('aer', true, '35–37 °C, аэробно, 18–24 ч', '35–37 °C, aerobic, 18–24 h'),
      s('anaer', false, 'В анаэростате', 'In an anaerobic jar',
        w('Цитрат используется аэробно — без кислорода роста и посинения не будет (ложноотрицательно).', 'Citrate is used aerobically — without oxygen there is no growth or blue colour (false negative).'), { set: 'neg' }),
    ] },
  ],

  mot: [
    { q: q('Чем засеять?', 'What do you inoculate with?'), options: [
      s('needle', true, 'Прямой иглой', 'A straight needle'),
      s('loop', false, 'Петлёй', 'A loop',
        w('Петля разрывает среду широким каналом — рост «расползается» и неподвижная бактерия кажется подвижной.', 'A loop tears a wide channel — growth spreads and a non-motile organism looks motile.'), { set: 'pos' }),
    ] },
    { q: q('Как сделать укол?', 'How do you stab?'), options: [
      s('one', true, 'Один прямой укол по центру и выйти по той же линии', 'One straight stab down the centre, withdraw along the same line'),
      s('many', false, 'Несколько уколов в разных местах', 'Several stabs in different places',
        w('Несколько уколов дают рост по всей среде — подвижность не оценить (ложноположительно).', 'Several stabs give growth everywhere — motility cannot be judged (false positive).'), { set: 'pos' }),
    ] },
    { q: q('Если через 24 ч роста в стороны нет?', 'If there is no spreading at 24 h?'), options: [
      s('22', true, 'Оставить ещё до 5 суток при 22–25 °C', 'Keep up to 5 more days at 22–25 °C',
        w('Подвижность некоторых бактерий (Proteus) зависит от температуры.', 'Motility of some bacteria (Proteus) depends on temperature.')),
      s('discard', false, 'Сразу записать «неподвижна»', 'Record "non-motile" straight away',
        w('Отрицательную пробирку держат ещё до 5 суток при 22–25 °C — иначе можно пропустить подвижность.', 'Keep a negative tube up to 5 more days at 22–25 °C — otherwise motility may be missed.')),
    ] },
  ],

  ftm: [
    { q: q('Суспензия?', 'Suspension?'), options: [
      s('mcf', true, '0,5 по МакФарланду, сверить с эталоном на карточке с чёрными линиями', '0.5 McFarland, compared with the standard on the black-lined card'),
      s('thick', false, 'Густая, «на глаз»', 'Thick, by eye',
        w('Мутность выравнивают по эталону 0,5 МакФарланда — иначе рост трудно сравнивать.', 'Adjust turbidity to the 0.5 McFarland standard — otherwise growth is hard to compare.')),
    ] },
    { q: q('Куда внести?', 'Where do you add it?'), options: [
      s('middle', true, '1 мл стерильной пипеткой в середину среды', '1 mL with a sterile pipette into the middle of the medium'),
      s('top', false, 'Налить сверху на поверхность', 'Pour onto the surface',
        w('Культуру вносят в середину, чтобы бактерии могли расти там, где им подходит кислород.', 'Add the culture to the middle so bacteria can grow where the oxygen level suits them.')),
    ] },
    { q: q('После посева?', 'After inoculation?'), options: [
      s('still', true, 'Плотно закрыть, не трясти, 24 ч при 37 °C', 'Cap tightly, do not jostle, 24 h at 37 °C'),
      s('shake', false, 'Перемешать встряхиванием', 'Mix by shaking',
        w('Встряхивание вносит кислород в среду и нарушает градиент.', 'Shaking mixes oxygen into the medium and destroys the gradient.')),
    ] },
  ],

  hiss: [
    { q: q('Пробирки перед посевом?', 'Tubes before inoculation?'), options: [
      s('full', true, 'Поплавки Дарема полностью заполнены средой', 'Durham tubes completely filled with broth'),
      s('bubble', false, 'В части поплавков уже есть пузырь — не страшно', 'Some Durham tubes already have a bubble — never mind',
        w('Пробирки с пузырём в поплавке до посева не используют — пузырь примут за газ (ложное КГ).', 'Do not use tubes with a bubble before inoculation — it will be read as gas (false AG).'), { hiss: { A: 'AG' } }),
    ] },
    { q: q('Как засеять ряд?', 'How do you inoculate the series?'), options: [
      s('flame', true, 'По капле 18–24-часовой бульонной культуры, петлю прожигать между сахарами; незасеянный контроль', 'One drop of an 18–24 h broth culture each, flame the loop between sugars; keep an uninoculated control'),
      s('noflame', false, 'Одной петлёй подряд во все пробирки', 'One loop through all tubes in a row',
        w('Петлю прожигают между сахарами, чтобы не перенести среду и не загрязнить ряд.', 'Flame the loop between sugars to avoid carry-over and contamination.')),
    ] },
    { q: q('Когда читать?', 'When do you read it?'), options: [
      s('24', true, 'Через 18–24 ч при 35–37 °C', 'After 18–24 h at 35–37 °C'),
      s('5d', false, 'Через 5 суток', 'After 5 days',
        w('При долгой инкубации бактерии разлагают пептон, среда подщелачивается и маскирует брожение (ложное «−»).', 'With over-incubation bacteria break down peptone, the medium turns alkaline and masks fermentation (false "−").'), { hiss: { A: 'neg', AG: 'neg' } }),
    ] },
  ],
};

// Добавочный ответ в «Поставь тест»: когда тест поставлен так, что оценивать нечего.
export const INVALID = { key: 'invalid', ru: 'Оценить нельзя — роста нет, тест поставлен неверно', en: 'Cannot be read — no growth, the test was set up wrongly',
  mean: { ru: 'Роста нет из-за ошибки постановки.', en: 'No growth because of a set-up error.' } };
