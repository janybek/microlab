// Язык интерфейса: русский / английский. Латинские названия микробов не переводятся.
// Тексты, которые написал Claude (методики, разбор ошибок), должен проверить преподаватель.

export const STR = {
  ru: {
    title: 'Microbiologia — окраска, микроскопия, каталаза',
    brandSub: 'практикум: окраска, микроскопия, биохимические тесты',
    tabLab: 'Окраска по Граму', tabCat: 'Каталазный тест', tabQuiz: 'Определи по мазку',
    langAria: 'Язык',
    // микроскоп
    objective: 'Объектив', oilAdd: 'Капнуть иммерсионное масло', oilOn: 'Иммерсионное масло нанесено',
    fineFocus: 'Микровинт', focusUp: 'Микровинт вверх', focusDown: 'Микровинт вниз',
    scopeAria: 'Поле зрения микроскопа. Перетаскивайте, чтобы двигать препарат; колесо мыши или клавиши PgUp/PgDn — микровинт; стрелки — двигать препарат; 1, 2, 3 — объективы.',
    stNeedOil: 'Объектив ×100 — иммерсионный: без масла изображение мутное.',
    stBlur: 'Не в фокусе: крутите микровинт (кнопки ▲▼, колесо мыши или ползунок).',
    stLow: 'Малое увеличение: видно, где мазок гуще. Клетки — едва заметные точки.',
    stSharp: 'Резко. Перетаскивайте препарат, чтобы осмотреть разные поля.',
    sharpness: 'Резкость',
    scopeKeys: 'Перетащить — двигать препарат · двойной щелчок — центр поля · колесо — микровинт',
    // Грам
    shelf: 'Реактивы и действия', time: 'Время', cancel: 'Отмена', apply: 'Нанести',
    labTask: '<b>Задание.</b> Окрасьте по Граму мазок из смеси <i>Staphylococcus aureus</i> и <i>Escherichia coli</i>. Должно получиться: стафилококки — фиолетовые, кишечные палочки — розовые.',
    protocol: 'Протокол окраски',
    stepsEmpty: 'Пока ничего не сделано. Начните с первого действия на полке реактивов.',
    undoStep: 'Отменить последний шаг', resetLab: 'Новый мазок', checkLab: 'Проверить результат',
    hints: 'Подсказывать следующий шаг', nextHint: 'Следующий шаг по методике: {x}', hintDone: 'Все шаги методики выполнены — проверьте результат.',
    hintOff: 'Протокол отошёл от методики: уберите лишний шаг (×) или начните новый мазок.',
    removeStep: 'Убрать шаг', mobileShelf: 'Реактивы',
    methodGram: 'Методика окраски по Граму',
    methodGramList: ['Фиксировать мазок в пламени горелки.', 'Генциановый фиолетовый через фильтровальную бумагу — 1–2 мин.',
      'Снять бумагу, слить краситель, нанести раствор Люголя — 1 мин.', 'Обесцветить 96° спиртом — 30–60 с, до прекращения отхождения красителя.',
      'Промыть водой.', 'Докрасить фуксином Пфейффера — 1–2 мин.', 'Промыть, высушить, микроскопировать с иммерсией (×100).'],
    gramOk: 'Окраска удалась', gramBad: 'Окраска не удалась',
    mSaur: '<i>S. aureus</i> фиолетовые', mEcol: '<i>E. coli</i> розовые', mLeft: 'Клеток осталось на стекле',
    gramPerfect: 'Грамположительные стафилококки удержали комплекс красителя с йодом и остались фиолетовыми, грамотрицательные кишечные палочки обесцветились спиртом и докрасились фуксином.',
    tipOil: 'Совет: результат окраски оценивают под иммерсией, объектив ×100.',
    eNoFix: 'Мазок не зафиксирован до нанесения реактивов: бо́льшая часть клеток смыта, препарат беден.',
    eNoViolet: 'Не нанесён генциановый фиолетовый — основной краситель. Окрашиваться фиолетовым нечему.',
    eNoLugol: 'Нет раствора Люголя после красителя: не образовался комплекс йод–генциановый фиолетовый, спирт обесцветил и грамположительные клетки.',
    eNoAlc: 'Не было обесцвечивания спиртом: грамотрицательные бактерии остались фиолетовыми (ложноположительный результат).',
    eAlcShort: 'Спирт держали {t} — мало: грамотрицательные не успели обесцветиться.',
    eAlcLong: 'Спирт держали {t} — передержка: часть грамположительных обесцветилась и стала розовой (ложноотрицательный результат).',
    eLugolLate: 'Люголь нанесён после спирта — протрава должна быть до обесцвечивания.',
    eFuchsinEarly: 'Фуксин нанесён до спирта — спирт его смыл. Дополнительный краситель наносят после обесцвечивания.',
    eMethylene: 'Вместо фуксина нанесён метиленовый синий. В окраске по Граму дополнительный краситель — фуксин Пфейффера (грамотрицательные — розовые).',
    eNoFuchsin: 'Не нанесён фуксин Пфейффера: обесцвеченные грамотрицательные бактерии остались бесцветными и почти не видны.',
    sec: 'с', min: 'мин',
    // Определи по мазку
    q1: '1. Опишите морфологию', qStain: 'Окраска', qShape: 'Форма', qArr: 'Расположение',
    qCheckMorph: 'Проверить морфологию', q2: '2. Какой это возбудитель?', qNext: 'Следующий препарат',
    qPrepGram: '<b>Препарат.</b> Мазок, окраска по Граму.', qPrepZiehl: '<b>Препарат.</b> Мокрота, окраска по Цилю–Нильсену.',
    qScoreStart: 'Препаратов в наборе: <b>{n}</b>. Сфокусируйтесь, осмотрите несколько полей, затем ответьте.',
    qScore: 'Морфология верно: <b>{m}</b> из {d} · возбудитель верно: <b>{s}</b> из {d} · осталось {left}',
    right: 'Верно', wrong: 'Неверно',
    // Каталаза
    catTask: 'Задача',
    catCase: '<b>Культура № {n}.</b> Из материала «{mat}» выделены грамположительные кокки. Чистая культура 18–24 ч на среде: {med}. Определите каталазную активность и сделайте вывод.',
    catPlate: 'Чашка Петри', catSlide: 'Предметное стекло',
    catTools: 'Действия', catTool: '1. Чем взять культуру', catTake: '2. Взять колонию', catDrop: '3. Капнуть на стекло',
    takeTop: 'Снять колонию сверху', takeAgar: 'Соскоблить вместе со средой',
    toolPlastic: 'Пластиковая петля / деревянная палочка', toolLoop: 'Металлическая (нихромовая) петля',
    rH2o2: '3% перекись водорода', rH2o2s: 'H₂O₂ 3%', rPerhydrol: '30% перекись водорода', rPerhydrols: 'H₂O₂ 30%', rSaline: 'Физиологический раствор', rSalines: 'NaCl 0,9%',
    catNeedTool: 'Сначала выберите, чем взять культуру.',
    catLog: 'Ход работы', catLogEmpty: 'Выберите инструмент, возьмите колонию и капните реактив на стекло.',
    logTool: 'Инструмент: {x}', logTake: 'Колония перенесена на стекло ({x})', logTakeTop: 'сверху', logTakeAgar: 'вместе со средой', logDrop: 'Капля: {x}',
    catWatch: 'Наблюдайте за каплей 10–20 секунд: образуются ли пузырьки газа (кислород)?',
    catAnswer: 'Результат', catPos: 'Каталаза положительная (пузырьки)', catNeg: 'Каталаза отрицательная (пузырьков нет)',
    catConcl: 'Вывод', conclStaph: 'Стафилококк (Staphylococcus)', conclStrep: 'Стрептококк или энтерококк',
    catCheck: 'Проверить', catNew: 'Новое стекло', catNext: 'Следующая культура',
    catScore: 'Культур проверено: <b>{d}</b> · каталаза верно: <b>{c}</b> · вывод верно: <b>{g}</b>',
    catScoreStart: 'Культур в наборе: <b>{n}</b>. Выполните тест и отметьте результат.',
    catTruth: 'Это <i>{la}</i> — {name}. Каталаза {sign}.',
    catSignPos: 'положительная', catSignNeg: 'отрицательная',
    catSaw: 'На стекле: {x}.', sawStrong: 'бурное образование пузырьков', sawWeak: 'немного мелких пузырьков (слабая реакция)', sawNone: 'пузырьков нет',
    catGood: 'Тест выполнен правильно.',
    ceAgarBlood: 'Колонию соскоблили вместе с кровяным агаром. В эритроцитах есть каталаза — возможен ложноположительный результат. Берут только верх колонии.',
    ceAgarOther: 'Колонию соскоблили вместе со средой. Берут только верх колонии, без питательной среды.',
    ceLoop: 'Металлическая петля: железо само разлагает перекись — возможны ложные пузырьки. Используют пластиковую петлю, деревянную или стеклянную палочку.',
    cePerhydrol: '30% перекись применяют в другом тесте (супероксоловый тест для нейссерий). Для обычного каталазного теста — 3% H₂O₂.',
    ceSaline: 'Нанесён физиологический раствор, а не перекись водорода: каталазу так проверить нельзя.',
    ceAnsCat: 'Вы отметили каталазу как {x}, а верно — {y}.',
    ceAnsGenus: 'Каталаза отличает стафилококки (+) от стрептококков и энтерококков (−).',
    methodCat: 'Методика каталазного теста (на стекле)',
    methodCatList: ['На чистое предметное стекло перенести пластиковой петлёй или деревянной палочкой колонию суточной культуры (только верх колонии, без среды, особенно с кровяного агара).',
      'Нанести каплю 3% раствора перекиси водорода.', 'Наблюдать 10–20 с: бурное выделение пузырьков газа (O₂) — каталаза положительная, отсутствие пузырьков — отрицательная.',
      'Стафилококки — каталаза (+), стрептококки и энтерококки — каталаза (−).'],
    catSchematic: 'Рисунок схематичный.',
    // среды и тесты
    tabMedia: 'Среды и тесты', mediaTopicsH: 'Темы', mediaAll: 'Все темы вперемешку',
    mediaSchematic: 'Рисунок схематичный', mediaTaskN: 'Задача {n}.', mediaCheck: 'Проверить', mediaNext: 'Следующая задача',
    mediaTheory: 'Справка: {x}', mediaScore: 'Верно: <b>{ok}</b> из <b>{done}</b>', mediaCorrectIs: 'Верный ответ:',
    mediaWas: 'Культура в задаче:', mediaOverview: '<b>Обзор.</b> Выберите слева среду или тест — появится задача «прочитай результат». Внизу — примеры того, как выглядят результаты.',
    modeRead: 'Прочитай результат', modeUnk: 'Неизвестная культура', unkTestsH: 'Заказать тест',
    unkCase: '<b>Культура {n}.</b> Материал: {mat}. Окраска по Граму: {morph}. Заказывайте тесты слева — рисунки результатов появятся здесь. Оцените их сами и назовите возбудителя.',
    unkEmpty: 'Тестов пока нет.', unkQ: 'Какой это возбудитель?', unkNext: 'Новая культура', unkSchemeH: 'Схема определения',
    unkNA: 'Для этой культуры тест не информативен: в схеме его не применяют или результат непостоянен.',
    unkWas: 'Это {x}.', unkNotEnough: 'Результатов не хватало — под них подходят также: {x}. Ответ угадан, а не доказан.',
    unkUseless: 'Не информативные тесты: {x}.', unkCount: 'Сделано тестов: {n}. Хватило бы {m}: {x}.',
    unkScore: 'Определено верно: <b>{ok}</b> из <b>{done}</b>',
    modeProc: 'Поставь тест', procTestsH: 'Какой тест поставить',
    procCase: '<b>Задача {n}. Поставьте тест: {name}.</b> Культура: {morph} (материал — {mat}). Выбирайте действия по шагам справа — результат появится, когда закончите.',
    procLogH: 'Ваши действия', procStepN: 'Шаг {k} из {n}', procNextStep: 'Дальше', procReadQ: 'Что получилось?', procNew: 'Новая постановка',
    procErrH: 'Ошибки постановки:', procNoErr: 'Тест поставлен без ошибок.',
    procFalse: 'Из-за ошибки результат ложный: получилось «{shown}», а на самом деле у культуры «{truth}».',
    procReadOk: 'Результат на рисунке вы прочитали верно.', procReadBad: 'Рисунок прочитан неверно: на нём — «{x}».',
    procTip: 'Заметка: {x}', procOrg: 'Культура: {x}.', procScore: 'Без ошибок: <b>{ok}</b> из <b>{done}</b>', procTheoryH: 'Методика: {x}',
    mediaHissWrong: 'Ошибки в пробирках:',
    foot: 'Изображения препаратов схематичные и сгенерированы программой. Тексты методик составлены для проверки преподавателем. Для внутреннего учебного использования.',
  },
  en: {
    title: 'Microbiologia — staining, microscopy, catalase',
    brandSub: 'practical: staining, microscopy, biochemical tests',
    tabLab: 'Gram stain', tabCat: 'Catalase test', tabQuiz: 'Identify the smear',
    langAria: 'Language',
    objective: 'Objective', oilAdd: 'Add immersion oil', oilOn: 'Immersion oil applied',
    fineFocus: 'Fine focus', focusUp: 'Fine focus up', focusDown: 'Fine focus down',
    scopeAria: 'Microscope field of view. Drag to move the slide; mouse wheel or PgUp/PgDn — fine focus; arrows — move the slide; 1, 2, 3 — objectives.',
    stNeedOil: 'The ×100 objective is an oil-immersion lens: without oil the image is blurred.',
    stBlur: 'Out of focus: turn the fine focus (▲▼ buttons, mouse wheel or slider).',
    stLow: 'Low power: you can see where the smear is thicker. Cells are barely visible dots.',
    stSharp: 'In focus. Drag the slide to look at different fields.',
    sharpness: 'Sharpness',
    scopeKeys: 'Drag — move the slide · double-click — centre the field · wheel — fine focus',
    shelf: 'Reagents and actions', time: 'Time', cancel: 'Cancel', apply: 'Apply',
    labTask: '<b>Task.</b> Gram-stain a smear of mixed <i>Staphylococcus aureus</i> and <i>Escherichia coli</i>. Expected result: staphylococci purple, E. coli pink.',
    protocol: 'Staining record',
    stepsEmpty: 'Nothing done yet. Start with the first action on the reagent shelf.',
    undoStep: 'Undo last step', resetLab: 'New smear', checkLab: 'Check the result',
    hints: 'Suggest the next step', nextHint: 'Next step of the method: {x}', hintDone: 'All steps of the method are done — check the result.',
    hintOff: 'The record has left the method: remove the extra step (×) or start a new smear.',
    removeStep: 'Remove step', mobileShelf: 'Reagents',
    methodGram: 'Gram staining method',
    methodGramList: ['Heat-fix the smear over a burner flame.', 'Crystal (gentian) violet through filter paper — 1–2 min.',
      'Remove the paper, drain the stain, apply Lugol’s iodine — 1 min.', 'Decolorise with 96% ethanol — 30–60 s, until no more stain runs off.',
      'Rinse with water.', 'Counterstain with Pfeiffer’s fuchsin — 1–2 min.', 'Rinse, dry, examine under oil immersion (×100).'],
    gramOk: 'Staining succeeded', gramBad: 'Staining failed',
    mSaur: '<i>S. aureus</i> purple', mEcol: '<i>E. coli</i> pink', mLeft: 'Cells left on the slide',
    gramPerfect: 'Gram-positive staphylococci kept the crystal violet–iodine complex and stayed purple; Gram-negative E. coli were decolorised by alcohol and counterstained with fuchsin.',
    tipOil: 'Tip: the stain is assessed under oil immersion, ×100 objective.',
    eNoFix: 'The smear was not fixed before the reagents: most cells were washed off, the slide is poor.',
    eNoViolet: 'Crystal violet, the primary stain, was not applied. Nothing can turn purple.',
    eNoLugol: 'No Lugol’s iodine after the stain: the iodine–crystal violet complex did not form, so alcohol decolorised Gram-positive cells too.',
    eNoAlc: 'No alcohol decolorisation: Gram-negative bacteria stayed purple (false positive).',
    eAlcShort: 'Alcohol for {t} — too short: Gram-negative cells were not decolorised.',
    eAlcLong: 'Alcohol for {t} — too long: some Gram-positive cells were decolorised and turned pink (false negative).',
    eLugolLate: 'Lugol’s iodine was applied after alcohol — the mordant must come before decolorisation.',
    eFuchsinEarly: 'Fuchsin was applied before alcohol and was washed off. The counterstain goes after decolorisation.',
    eMethylene: 'Methylene blue was used instead of fuchsin. In the Gram stain the counterstain is Pfeiffer’s fuchsin (Gram-negatives pink).',
    eNoFuchsin: 'Pfeiffer’s fuchsin was not applied: decolorised Gram-negative bacteria stayed colourless and are hardly visible.',
    sec: 's', min: 'min',
    q1: '1. Describe the morphology', qStain: 'Staining', qShape: 'Shape', qArr: 'Arrangement',
    qCheckMorph: 'Check morphology', q2: '2. Which organism is it?', qNext: 'Next slide',
    qPrepGram: '<b>Slide.</b> Smear, Gram stain.', qPrepZiehl: '<b>Slide.</b> Sputum, Ziehl–Neelsen stain.',
    qScoreStart: 'Slides in the set: <b>{n}</b>. Focus, look at several fields, then answer.',
    qScore: 'Morphology right: <b>{m}</b> of {d} · organism right: <b>{s}</b> of {d} · left {left}',
    right: 'Correct', wrong: 'Wrong',
    catTask: 'Case',
    catCase: '<b>Culture No. {n}.</b> Gram-positive cocci were isolated from {mat}. Pure 18–24 h culture on: {med}. Determine catalase activity and draw a conclusion.',
    catPlate: 'Petri dish', catSlide: 'Glass slide',
    catTools: 'Actions', catTool: '1. What to pick the culture with', catTake: '2. Pick a colony', catDrop: '3. Drop onto the slide',
    takeTop: 'Take the top of the colony', takeAgar: 'Scrape it together with the medium',
    toolPlastic: 'Plastic loop / wooden stick', toolLoop: 'Metal (nichrome) loop',
    rH2o2: '3% hydrogen peroxide', rH2o2s: 'H₂O₂ 3%', rPerhydrol: '30% hydrogen peroxide', rPerhydrols: 'H₂O₂ 30%', rSaline: 'Normal saline', rSalines: 'NaCl 0.9%',
    catNeedTool: 'First choose what to pick the culture with.',
    catLog: 'Procedure', catLogEmpty: 'Choose a tool, pick a colony and drop the reagent onto the slide.',
    logTool: 'Tool: {x}', logTake: 'Colony moved to the slide ({x})', logTakeTop: 'top only', logTakeAgar: 'with the medium', logDrop: 'Drop: {x}',
    catWatch: 'Watch the drop for 10–20 seconds: do gas bubbles (oxygen) form?',
    catAnswer: 'Result', catPos: 'Catalase positive (bubbles)', catNeg: 'Catalase negative (no bubbles)',
    catConcl: 'Conclusion', conclStaph: 'Staphylococcus', conclStrep: 'Streptococcus or Enterococcus',
    catCheck: 'Check', catNew: 'New slide', catNext: 'Next culture',
    catScore: 'Cultures checked: <b>{d}</b> · catalase right: <b>{c}</b> · conclusion right: <b>{g}</b>',
    catScoreStart: 'Cultures in the set: <b>{n}</b>. Do the test and mark the result.',
    catTruth: 'This is <i>{la}</i>. Catalase {sign}.',
    catSignPos: 'positive', catSignNeg: 'negative',
    catSaw: 'On the slide: {x}.', sawStrong: 'vigorous bubbling', sawWeak: 'some tiny bubbles (weak reaction)', sawNone: 'no bubbles',
    catGood: 'The test was done correctly.',
    ceAgarBlood: 'The colony was scraped together with blood agar. Red cells contain catalase — a false positive is possible. Take only the top of the colony.',
    ceAgarOther: 'The colony was scraped together with the medium. Take only the top of the colony, without medium.',
    ceLoop: 'Metal loop: iron itself breaks down peroxide — false bubbles are possible. Use a plastic loop, a wooden or glass stick.',
    cePerhydrol: '30% peroxide is used in a different test (superoxol test for Neisseria). The ordinary catalase test uses 3% H₂O₂.',
    ceSaline: 'Normal saline was applied instead of hydrogen peroxide: catalase cannot be tested this way.',
    ceAnsCat: 'You marked catalase as {x}, the correct answer is {y}.',
    ceAnsGenus: 'Catalase separates staphylococci (+) from streptococci and enterococci (−).',
    methodCat: 'Catalase test method (slide)',
    methodCatList: ['With a plastic loop or a wooden stick, move a colony of an overnight culture onto a clean glass slide (only the top of the colony, no medium, especially from blood agar).',
      'Add a drop of 3% hydrogen peroxide.', 'Watch for 10–20 s: vigorous gas bubbles (O₂) — catalase positive, no bubbles — negative.',
      'Staphylococci are catalase (+), streptococci and enterococci are catalase (−).'],
    catSchematic: 'Schematic drawing.',
    // media & tests
    tabMedia: 'Media & tests', mediaTopicsH: 'Topics', mediaAll: 'All topics, mixed',
    mediaSchematic: 'Schematic drawing', mediaTaskN: 'Task {n}.', mediaCheck: 'Check', mediaNext: 'Next task',
    mediaTheory: 'Notes: {x}', mediaScore: 'Correct: <b>{ok}</b> of <b>{done}</b>', mediaCorrectIs: 'Correct answer:',
    mediaWas: 'The culture was', mediaOverview: '<b>Overview.</b> Pick a medium or test on the left to get a “read the result” task. Below are examples of what results look like.',
    modeRead: 'Read the result', modeUnk: 'Unknown culture', unkTestsH: 'Order a test',
    unkCase: '<b>Culture {n}.</b> Specimen: {mat}. Gram stain: {morph}. Order tests on the left — result pictures appear here. Read them yourself and name the organism.',
    unkEmpty: 'No tests yet.', unkQ: 'Which organism is it?', unkNext: 'New culture', unkSchemeH: 'Identification scheme',
    unkNA: 'Not informative for this culture: not used in the scheme or the result varies.',
    unkWas: 'It was {x}.', unkNotEnough: 'Not enough results — these also fit: {x}. The answer was guessed, not proven.',
    unkUseless: 'Uninformative tests: {x}.', unkCount: 'Tests done: {n}. {m} would be enough: {x}.',
    unkScore: 'Identified correctly: <b>{ok}</b> of <b>{done}</b>',
    modeProc: 'Set up a test', procTestsH: 'Choose a test',
    procCase: '<b>Task {n}. Set up the test: {name}.</b> Culture: {morph} (specimen — {mat}). Choose your actions step by step on the right — the result appears when you finish.',
    procLogH: 'Your steps', procStepN: 'Step {k} of {n}', procNextStep: 'Next', procReadQ: 'What is the result?', procNew: 'New set-up',
    procErrH: 'Set-up errors:', procNoErr: 'The test was set up correctly.',
    procFalse: 'Because of the error the result is false: it came out “{shown}”, while the true result for this culture is “{truth}”.',
    procReadOk: 'You read the picture correctly.', procReadBad: 'The picture was misread: it shows “{x}”.',
    procTip: 'Note: {x}', procOrg: 'The culture: {x}.', procScore: 'Error-free: <b>{ok}</b> of <b>{done}</b>', procTheoryH: 'Method: {x}',
    mediaHissWrong: 'Wrong tubes:',
    foot: 'Slide images are schematic and generated by the program. Method texts were drafted for teacher review. For internal teaching use only.',
  },
};

export let lang = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'en' || q === 'ru') return q;
  try { return localStorage.getItem('micro-lang') === 'en' ? 'en' : 'ru'; } catch { return 'ru'; }
})();

/** Перевод строки с подстановкой {x}. */
export function t(key, vars = {}) {
  const s = STR[lang][key] ?? STR.ru[key] ?? key;
  if (typeof s !== 'string') return s;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}
/** Поле объекта на текущем языке: o.en или o.ru. */
export const tr = (o, field = '') => (field ? (lang === 'en' ? o[`${field}En`] ?? o[field] : o[field]) : (o[lang] ?? o.ru));

const listeners = [];
export const onLang = (fn) => listeners.push(fn);

export function applyStatic(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  root.querySelectorAll('[data-i18n-list]').forEach((el) => { el.innerHTML = t(el.dataset.i18nList).map((x) => `<li>${x}</li>`).join(''); });
}

export function setLang(l) {
  lang = l;
  try { localStorage.setItem('micro-lang', l); } catch { /* приватный режим */ }
  document.documentElement.lang = l;
  document.title = t('title');
  applyStatic();
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  listeners.forEach((fn) => fn(l));
}

export const fmtTime = (s) => (s < 60 ? `${s} ${t('sec')}` : `${Math.floor(s / 60)} ${t('min')}${s % 60 ? ` ${s % 60} ${t('sec')}` : ''}`);
