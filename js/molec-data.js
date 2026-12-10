// ПЦР и ИФА: условия, правила оценки, тексты. Составил Claude по общим учебникам (в методичке Unit 5 этих тем нет) —
// ВСЁ ПРОВЕРИТЬ ПРЕПОДАВАТЕЛЮ. Числа условные, «как в учебном наборе»: в реальном наборе — по его инструкции.

/* ===================== ПЦР ===================== */
export const PCR = {
  target: 400,                 // ожидаемый продукт, п. н. (условно)
  ladder: [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000], // маркер длин; 500 — жирная полоса
  primerTm: 60,                // температура плавления праймеров, °C
  annOk: [50, 62],             // отжиг: в этих пределах — специфический продукт
  annWeak: 65,                 // 63–65 — слабая полоса; выше — продукта нет; ниже 50 — неспецифические полосы
  cycOk: [25, 40],             // циклов: меньше 20 — полосы нет, 20–24 — слабая, больше 40 — неспецифика и «шмер»
  components: ['buffer', 'dntp', 'primers', 'taq', 'water', 'template'],
  essential: ['buffer', 'dntp', 'primers', 'taq'],
  den: [95, 72, 55], ext: [72, 94, 37],
};
export const PCR_PATHOGENS = [
  { ru: 'Chlamydia trachomatis — соскоб из уретры', en: 'Chlamydia trachomatis — urethral swab' },
  { ru: 'Mycobacterium tuberculosis — мокрота', en: 'Mycobacterium tuberculosis — sputum' },
  { ru: 'Neisseria gonorrhoeae — мазок из цервикального канала', en: 'Neisseria gonorrhoeae — cervical swab' },
  { ru: 'Toxoplasma gondii — кровь', en: 'Toxoplasma gondii — blood' },
];
export const PCR_TEXT = {
  comp: {
    buffer: { ru: 'Буфер с MgCl₂', en: 'Buffer with MgCl₂', why: { ru: 'Без буфера и ионов Mg²⁺ ДНК-полимераза не работает — продукта нет ни в одной пробирке.', en: 'Without buffer and Mg²⁺ the DNA polymerase does not work — no product in any tube.' } },
    dntp: { ru: 'Дезоксинуклеотиды (dNTP)', en: 'Deoxynucleotides (dNTP)', why: { ru: 'dNTP — «кирпичики» новой цепи: без них синтеза нет.', en: 'dNTPs are the building blocks of the new strand: no synthesis without them.' } },
    primers: { ru: 'Праймеры к гену возбудителя', en: 'Primers for the pathogen gene', why: { ru: 'Праймеры задают, какой участок копировать: без них продукта нет.', en: 'Primers define which region is copied: no product without them.' } },
    taq: { ru: 'Taq-полимераза', en: 'Taq polymerase', why: { ru: 'Термостабильная полимераза синтезирует новые цепи: без неё продукта нет.', en: 'The heat-stable polymerase builds new strands: no product without it.' } },
    water: { ru: 'Вода без нуклеаз (до объёма)', en: 'Nuclease-free water (to volume)', why: { ru: 'Объём доводят водой без нуклеаз — иначе концентрации компонентов неверные.', en: 'Bring to volume with nuclease-free water — otherwise concentrations are wrong.' } },
    template: { ru: 'ДНК из материала пациента', en: 'DNA from the patient sample', why: { ru: 'Без ДНК пациента пробирка с образцом пустая — результат пациента не получен.', en: 'Without patient DNA the sample tube is empty — there is no patient result.' } },
  },
  ctrl: {
    kpos: { ru: 'Положительный контроль (К+, ДНК-мишень)', en: 'Positive control (C+, target DNA)', why: { ru: 'Без К+ не доказать, что реакция вообще работала: отрицательный результат нельзя принять.', en: 'Without C+ you cannot prove the reaction worked: a negative result cannot be accepted.' } },
    kneg: { ru: 'Отрицательный контроль (К−, вода вместо ДНК)', en: 'Negative control (C−, water instead of DNA)', why: { ru: 'Без К− не исключить загрязнение: положительный результат нельзя принять.', en: 'Without C− contamination cannot be excluded: a positive result cannot be accepted.' } },
  },
  den: { ru: 'Денатурация', en: 'Denaturation', why: { ru: 'Денатурация — 94–95 °C: при меньшей температуре цепи ДНК не расходятся и копирования нет.', en: 'Denaturation is 94–95 °C: at lower temperature the strands do not separate and nothing is copied.' } },
  ext: { ru: 'Элонгация', en: 'Extension', why: { ru: 'Элонгация — 72 °C, оптимум Taq-полимеразы: при 94 °C она не синтезирует, при 37 °C работает плохо.', en: 'Extension is 72 °C, the Taq optimum: at 94 °C it does not synthesise, at 37 °C it works poorly.' } },
  annLow: { ru: 'Отжиг слишком низкий: праймеры садятся и на похожие участки — появляются лишние (неспецифические) полосы.', en: 'Annealing too low: primers also bind similar sites — extra (nonspecific) bands appear.' },
  annHigh: { ru: 'Отжиг слишком высокий: праймеры почти не связываются — полоса слабая или её нет.', en: 'Annealing too high: primers barely bind — the band is weak or absent.' },
  cycLow: { ru: 'Мало циклов: продукта накопилось слишком мало, полоса слабая или не видна.', en: 'Too few cycles: too little product, the band is weak or invisible.' },
  cycHigh: { ru: 'Слишком много циклов: реакция выходит на плато, появляются неспецифические продукты и «шмер».', en: 'Too many cycles: the reaction plateaus, nonspecific products and smearing appear.' },
  answers: {
    pos: { ru: 'Положительный: у образца полоса нужной длины', en: 'Positive: the sample has a band of the right size' },
    neg: { ru: 'Отрицательный: у образца нужной полосы нет', en: 'Negative: no band of the right size in the sample' },
    invalid: { ru: 'Недостоверно: контроли не прошли — повторить', en: 'Invalid: controls failed — repeat' },
  },
  explain: {
    pos: { ru: 'К+ дал полосу {t} п. н., К− чистый, у образца полоса {t} п. н. — ДНК возбудителя найдена.', en: 'C+ shows the {t} bp band, C− is clean, the sample has a {t} bp band — pathogen DNA detected.' },
    neg: { ru: 'К+ дал полосу {t} п. н., К− чистый, у образца полосы {t} п. н. нет — ДНК возбудителя не найдена.', en: 'C+ shows the {t} bp band, C− is clean, the sample has no {t} bp band — pathogen DNA not detected.' },
    noKpos: { ru: 'Положительного контроля нет или в нём нет полосы — реакция не доказана, результат недостоверен.', en: 'The positive control is missing or has no band — the reaction is not proven, the result is invalid.' },
    noKneg: { ru: 'Отрицательного контроля нет или в нём есть полоса (загрязнение) — результат недостоверен.', en: 'The negative control is missing or shows a band (contamination) — the result is invalid.' },
    wrongSize: { ru: 'Полоса у образца не той длины, что у К+ ({t} п. н.) — это неспецифический продукт, а не мишень.', en: 'The sample band is not the size of C+ ({t} bp) — a nonspecific product, not the target.' },
  },
};
export const PCR_THEORY = {
  ru: ['ПЦР (полимеразная цепная реакция) многократно копирует участок ДНК возбудителя, заданный двумя праймерами; за 30 циклов — около миллиарда копий.',
    'Смесь: буфер с Mg²⁺, dNTP, праймеры, термостабильная Taq-полимераза, вода без нуклеаз и ДНК из материала.',
    'Цикл: денатурация 94–95 °C (цепи расходятся) → отжиг 50–65 °C, обычно на 3–5 °C ниже Tm праймеров (праймеры садятся) → элонгация 72 °C (Taq достраивает цепь). Обычно 25–40 циклов.',
    'Контроли обязательны: К+ (ДНК-мишень) доказывает, что реакция работала; К− (вода вместо ДНК) доказывает, что нет загрязнения.',
    'Электрофорез в агарозном геле: продукты идут к плюсу, короткие — дальше. Длину определяют по маркеру. Положительно — у образца полоса той же длины, что у К+.',
    'Для РНК-вирусов сначала обратная транскрипция (ОТ-ПЦР). В ПЦР в реальном времени продукт видят по флуоресценции, без геля (Ct).'],
  en: ['PCR (polymerase chain reaction) copies a region of pathogen DNA defined by two primers; 30 cycles give about a billion copies.',
    'Mix: buffer with Mg²⁺, dNTPs, primers, heat-stable Taq polymerase, nuclease-free water and DNA from the specimen.',
    'Cycle: denaturation 94–95 °C (strands separate) → annealing 50–65 °C, usually 3–5 °C below primer Tm (primers bind) → extension 72 °C (Taq builds the strand). Usually 25–40 cycles.',
    'Controls are mandatory: C+ (target DNA) proves the reaction worked; C− (water instead of DNA) proves there is no contamination.',
    'Agarose gel electrophoresis: products move to the plus pole, short ones further. Size is read against the ladder. Positive — the sample has a band of the same size as C+.',
    'RNA viruses need reverse transcription first (RT-PCR). Real-time PCR sees the product by fluorescence, without a gel (Ct).'],
};

/* ===================== ИФА ===================== */
export const ELISA = {
  ncMax: 0.2,       // контроль достоверен: среднее ОП К− меньше этого
  pcMin: 0.8,       // и среднее ОП К+ больше этого
  cutAdd: 0.15,     // cut-off = среднее ОП К− + 0,15
  gray: 0.1,        // серая зона: ±10 % от cut-off — «сомнительно, повторить»
  order: ['sample', 'inc', 'wash', 'conj', 'inc', 'wash', 'substrate', 'dark', 'stop', 'read'],
};
export const ELISA_STEPS = {
  sample: { ru: 'Внести сыворотки и контроли (по 100 мкл)', en: 'Add sera and controls (100 µL each)' },
  inc: { ru: 'Инкубировать 37 °C, 30 мин', en: 'Incubate 37 °C, 30 min' },
  wash: { ru: 'Промыть лунки 5 раз', en: 'Wash the wells 5 times' },
  conj: { ru: 'Внести конъюгат (антитела к IgG человека + пероксидаза)', en: 'Add conjugate (anti-human IgG + peroxidase)' },
  substrate: { ru: 'Внести субстрат ТМБ', en: 'Add TMB substrate' },
  dark: { ru: 'Выдержать в темноте 15 мин', en: 'Keep in the dark 15 min' },
  stop: { ru: 'Внести стоп-реагент (H₂SO₄)', en: 'Add stop solution (H₂SO₄)' },
  read: { ru: 'Измерить ОП при 450 нм', en: 'Read OD at 450 nm' },
};
export const ELISA_ERR = {
  noSample: { ru: 'Сыворотки не внесены — определять нечего.', en: 'Sera were not added — nothing to detect.' },
  noConj: { ru: 'Без конъюгата (или если он внесён после субстрата) окраске не от чего появиться — бесцветны все лунки, и К+ тоже.', en: 'Without conjugate (or with it added after the substrate) nothing produces colour — all wells stay colourless, C+ too.' },
  noSubstrate: { ru: 'Без субстрата ТМБ пероксидазе нечего окрашивать — цвета нет.', en: 'Without TMB the peroxidase has nothing to colour — no colour.' },
  noInc1: { ru: 'Без инкубации после сывороток антитела не успевают связаться с антигеном — сигнал слабый.', en: 'Without incubation after the sera antibodies do not have time to bind — weak signal.' },
  noInc2: { ru: 'Без инкубации после конъюгата он не успевает связаться — сигнал слабый.', en: 'Without incubation after the conjugate it does not have time to bind — weak signal.' },
  noWash1: { ru: 'Не промыли после сывороток: несвязавшиеся IgG остаются в лунке, конъюгат садится на них — окрашиваются и отрицательные (фон высокий).', en: 'No wash after the sera: unbound IgG stays, the conjugate binds it — negatives also turn coloured (high background).' },
  noWash2: { ru: 'Не промыли после конъюгата: свободный конъюгат окрашивает все лунки — К− «положительный», анализ недостоверен.', en: 'No wash after the conjugate: free conjugate colours every well — C− looks positive, the run is invalid.' },
  noDark: { ru: 'ТМБ чувствителен к свету: инкубация не в темноте ослабляет и искажает окраску.', en: 'TMB is light-sensitive: incubating out of the dark weakens and distorts the colour.' },
  noStop: { ru: 'Без стоп-реагента реакция идёт дальше, цвет синий: ОП при 450 нм измерять нельзя — анализ недостоверен.', en: 'Without stop solution the reaction continues and the colour stays blue: OD at 450 nm is not valid — the run is invalid.' },
  order: { ru: 'Порядок шагов не по инструкции: {x}.', en: 'Steps are out of order: {x}.' },
};
export const ELISA_THEORY = {
  ru: ['ИФА (иммуноферментный анализ) находит антитела или антигены по цветной реакции фермента. Здесь — непрямой ИФА на антитела класса IgG: антиген уже на дне лунок планшета.',
    'Шаги: сыворотки и контроли → инкубация → промывка → конъюгат (антитела к IgG человека с пероксидазой) → инкубация → промывка → субстрат ТМБ в темноте (синий цвет) → стоп-реагент H₂SO₄ (жёлтый) → оптическая плотность (ОП) при 450 нм.',
    'Промывки убирают всё несвязавшееся: без них окрашиваются и отрицательные лунки.',
    'Контроли: отрицательный К− (сыворотка без антител) и положительный К+ (сыворотка с антителами). В учебном наборе анализ достоверен, если среднее ОП К− < 0,2, а К+ > 0,8.',
    'Порог (cut-off) = среднее ОП К− + 0,15. ОП больше cut-off на 10 % и более — положительно; меньше на 10 % и более — отрицательно; в пределах ±10 % — серая зона, повторить.',
    'В реальных наборах формула cut-off и критерии достоверности свои — всегда по инструкции к набору.'],
  en: ['ELISA (enzyme-linked immunosorbent assay) detects antibodies or antigens by an enzyme colour reaction. Here: indirect ELISA for IgG antibodies, antigen is already coated on the wells.',
    'Steps: sera and controls → incubate → wash → conjugate (anti-human IgG with peroxidase) → incubate → wash → TMB substrate in the dark (blue) → stop solution H₂SO₄ (yellow) → optical density (OD) at 450 nm.',
    'Washes remove everything unbound: without them negative wells turn coloured too.',
    'Controls: negative C− (serum without antibodies) and positive C+ (serum with antibodies). In this teaching kit the run is valid if mean OD of C− < 0.2 and of C+ > 0.8.',
    'Cut-off = mean OD of C− + 0.15. OD 10 % or more above cut-off — positive; 10 % or more below — negative; within ±10 % — grey zone, repeat.',
    'Real kits have their own cut-off formula and validity criteria — always follow the kit insert.'],
};
