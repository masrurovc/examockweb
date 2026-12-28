// Bosh sahifa kontenti, bosqichlar, savol-javoblar va turnir matnlarining
// ruscha va inglizcha standart tarjimalari. Admin panelda har bir til uchun
// alohida tahrirlanadi va bu qiymatlar ustidan yoziladi.

export const CONTENT_RU = {
  hero: {
    eyebrow: 'Пробные экзамены в вашей школе',
    titleLine1: 'Пусть ученики сначала сдадут экзамен',
    titleAccent: 'в своей школе',
    lead: 'ExaMock приходит в вашу школу с книгами вопросов и листами ответов, проводит mock-экзамен и сам проверяет ответы. От вас нужны только кабинет и ученики.',
    primaryCta: 'Оставить заявку',
    secondaryCta: 'Смотреть видео',
    micro1: 'Проводим в школе',
    micro2: 'Результат проверяем мы',
    micro3: 'Кашкадарья · Карши',
  },
  video: {
    eyebrow: 'Демо-видео',
    title: 'Посмотрите за минуту',
    lead: 'Как ExaMock работает в школе: путь от заявки до результата короткий и понятный.',
  },
  steps: {
    eyebrow: 'Как это работает',
    title: 'Пять шагов — от начала до результата',
    lead: 'В вашей школе ничего не устанавливается и не покупается. Всю работу от начала до конца выполняет команда ExaMock.',
  },
  formats: {
    eyebrow: 'Форматы экзамена',
    title: 'Два формата. Одна цель — готовый результат.',
    lead: 'Сразу видно, какой из них подходит вашей школе.',
    dtmTag: 'Классический тест',
    dtmTitle: 'Формат DTM',
    dtmText: 'Mock-тест в стиле DTM: ученики выполняют тестовые задания в своей школе, в привычной обстановке.',
    dtmPoints: [
      'Опыт работы с тестовыми заданиями',
      'Сдаётся в школе, в своём кабинете',
      'Результат по каждому предмету',
    ],
    dtmCta: 'Подробнее о DTM mock test',
    natTag: 'Более полная проверка',
    natTitle: 'Формат национального сертификата',
    natText: 'Mock-экзамен в стиле национального сертификата: закрытые тесты, открытые и письменные задания. Каждому ученику — отдельная книга вопросов.',
    natPoints: [
      'Закрытые тесты, открытые и письменные задания',
      'Отдельная книга вопросов каждому ученику',
      'Варианты перемешаны — списать не получится',
    ],
    natCta: 'Mock-экзамен национального сертификата',
  },
  pricing: {
    eyebrow: 'Цена',
    title: 'Расчёт для каждой школы отдельно',
  },
  book: {
    eyebrow: 'У каждого ученика своя книга',
    title: 'Один вопрос. Две разные буквы ответа.',
    lead: 'Книга вопросов печатается отдельно для каждого ученика. Варианты перемешиваются отдельно, поэтому списать у соседа не получится.',
    hint: 'Нажмите на кнопку — варианты перемешаются снова.',
    note: 'Показанный вопрос и варианты — только образец.',
  },
  gets: {
    eyebrow: 'Что получает школа',
    title: 'Результат не остаётся на бумаге — он становится основой для решений.',
    lead: 'Точная картина по каждому ученику, классу и школе. Показанные ниже примеры — образец.',
  },
  need: {
    eyebrow: 'Что нужно от школы',
    title: 'От вас нужно только два.',
    text: 'Кабинет и ученики, собранные вовремя. Остальное берёт на себя ExaMock: книги вопросов, листы ответов, проведение экзамена и проверку.',
    point1: 'Кабинет',
    point1Text: 'Тихий класс, где ученикам удобно работать.',
    point2: 'Ученики',
    point2Text: 'Ученики, собранные в согласованный день и время.',
    note: 'Покупать программы, компьютеры или дополнительное оборудование не нужно.',
  },
  about: {
    eyebrow: 'О проекте',
    title: 'ExaMock — пробный экзамен, который приходит в вашу школу.',
    text1: 'Мы не вмешиваемся в школьную программу и не остаёмся сторонними наблюдателями. Мы приезжаем с книгами вопросов, листами ответов и порядком проведения экзамена: проводим экзамен, проверяем ответы и возвращаем результат.',
    text2: 'Цель проста: пусть ученик заранее почувствует настоящую экзаменационную атмосферу, а школа узнает сильные и слабые стороны заранее.',
    quote: 'Верь в себя и достигай результата',
    ownerLabel: 'Основатель проекта',
  },
  tournament: {
    eyebrow: 'Школьный турнир',
    title: 'Командный турнир по химии и биологии',
    lead: 'Командный турнир по химии и биологии среди школ Кашкадарьинской области. Готовьте команду или станьте спонсором турнира.',
  },
  contact: {
    eyebrow: 'Заявка и контакты',
    title: 'Давайте согласуем день экзамена в вашей школе.',
    lead: 'Заполните форму — мы свяжемся с вами удобным способом. Или просто позвоните нам.',
  },
  footer: {
    text: 'Независимая служба, которая приезжает в школу и проводит mock-экзамен. Программы не продаются — всё делает команда ExaMock.',
  },
};

export const CONTENT_EN = {
  hero: {
    eyebrow: 'Trial exams held at your school',
    titleLine1: 'Let your students take the exam first',
    titleAccent: 'at their own school',
    lead: 'ExaMock comes to your school with question booklets and answer sheets, runs the mock exam and checks the answers itself. You only need a room and the students.',
    primaryCta: 'Send an application',
    secondaryCta: 'Watch the video',
    micro1: 'We run it at the school',
    micro2: 'We check the result',
    micro3: 'Qashqadarya · Qarshi',
  },
  video: {
    eyebrow: 'Demo video',
    title: 'See it in one minute',
    lead: 'How ExaMock works at a school: the path from application to result is short and clear.',
  },
  steps: {
    eyebrow: 'How it works',
    title: 'Five steps — from start to result',
    lead: 'Nothing is installed or bought at your school. The ExaMock team does all the work from start to finish.',
  },
  formats: {
    eyebrow: 'Exam formats',
    title: 'Two formats. One goal — a finished result.',
    lead: 'See at a glance which one fits your school.',
    dtmTag: 'Classic test',
    dtmTitle: 'DTM format',
    dtmText: 'A DTM-style mock test: students do test tasks at their own school, in a familiar place.',
    dtmPoints: [
      'Hands-on practice with test tasks',
      'Taken at the school, in their own classroom',
      'A result for each subject',
    ],
    dtmCta: 'About the DTM mock test',
    natTag: 'A fuller trial',
    natTitle: 'National certificate format',
    natText: 'A mock exam in the national certificate style: closed tests, open and written tasks. Every student gets a separate question booklet.',
    natPoints: [
      'Closed tests, open and written tasks',
      'A separate question booklet for every student',
      'Options are shuffled — copying will not help',
    ],
    natCta: 'National certificate mock exam',
  },
  pricing: {
    eyebrow: 'Price',
    title: 'A separate quote for each school',
  },
  book: {
    eyebrow: 'Every student gets their own booklet',
    title: 'The same question. Two different answer letters.',
    lead: 'Question booklets are printed separately for every student. The options are shuffled separately, so copying from a neighbour will not help.',
    hint: 'Press the button — the options are shuffled again.',
    note: 'The question and options shown are only a sample.',
  },
  gets: {
    eyebrow: 'What the school gets',
    title: 'The result does not stay on paper — it becomes information for decisions.',
    lead: 'A clear picture for every student, class and the school. The views below are samples.',
  },
  need: {
    eyebrow: 'What the school needs to provide',
    title: 'Only two things from you.',
    text: 'A room and students gathered on time. ExaMock takes care of the rest: question booklets, answer sheets, running the exam and checking.',
    point1: 'A room',
    point1Text: 'A quiet classroom where students can work well.',
    point2: 'Students',
    point2Text: 'Students gathered on the agreed day and time.',
    note: 'No software to buy, no computers or extra equipment needed.',
  },
  about: {
    eyebrow: 'About the project',
    title: 'ExaMock — a trial exam that comes to your school.',
    text1: 'We do not interfere with the school curriculum and do not stay outside observers. We arrive with question booklets, answer sheets and the exam procedure: we run the exam, check the answers and return the result.',
    text2: 'The goal is simple: let students feel the real exam atmosphere in advance, and let the school know its strengths and weaknesses early.',
    quote: 'Believe in yourself and reach your goal',
    ownerLabel: 'Project founder',
  },
  tournament: {
    eyebrow: 'Schools tournament',
    title: 'Team tournament in Chemistry and Biology',
    lead: 'A team tournament in Chemistry and Biology among schools of Qashqadarya region. Prepare your team or sponsor the tournament.',
  },
  contact: {
    eyebrow: 'Application and contact',
    title: 'Let us agree on the exam day at your school.',
    lead: 'Fill in the form and we will contact you in the way you prefer. Or simply call us.',
  },
  footer: {
    text: 'An independent service that comes to schools and runs mock exams. No software is sold — the ExaMock team does everything.',
  },
};

export const STEPS_RU = [
  {
    visual: 'apply',
    title: 'Вы оставляете заявку',
    text: 'Согласуем дату, предметы и число учеников. Школа ничего не покупает и не устанавливает.',
  },
  {
    visual: 'bot',
    title: 'Ученики регистрируются в боте',
    text: 'Каждый ученик регистрируется через Telegram-бот «ExaMock registratsiya» — и в формате национального сертификата, и на турнире.',
  },
  {
    visual: 'exam',
    title: 'Проводим экзамен в вашей школе',
    text: 'Команда ExaMock приходит с книгами вопросов и листами ответов. Мы сами организуем и проводим экзамен.',
  },
  {
    visual: 'check',
    title: 'Ответы проверяем сами',
    text: 'Собираем листы ответов и проверяем их. На этом этапе от школы не требуется никакого труда.',
  },
  {
    visual: 'result',
    title: 'Возвращаем результат',
    text: 'Ученик получает баллы по предметам, школа — рейтинг и анализ вопросов. Результат также приходит в бот «ExaMock registratsiya».',
  },
];

export const STEPS_EN = [
  {
    visual: 'apply',
    title: 'You send an application',
    text: 'We agree on the date, subjects and number of students. The school buys and installs nothing.',
  },
  {
    visual: 'bot',
    title: 'Students register in the bot',
    text: 'Every student registers through the ExaMock registration Telegram bot — both for the national certificate format and the tournament.',
  },
  {
    visual: 'exam',
    title: 'We run the exam at your school',
    text: 'The ExaMock team arrives with question booklets and answer sheets. We organise and run the exam ourselves.',
  },
  {
    visual: 'check',
    title: 'We check the answers ourselves',
    text: 'We collect the answer sheets and check them. At this stage the school does no work at all.',
  },
  {
    visual: 'result',
    title: 'We return the result',
    text: 'Students get scores by subject; the school gets a ranking and question analysis. The result also comes to the ExaMock registration bot.',
  },
];

const FAQ_DISCLAIMER_RU =
  'ExaMock — независимая служба. Выдаваемый документ показывает результат пробного экзамена и не заменяет государственный сертификат.';
const FAQ_DISCLAIMER_EN =
  'ExaMock is an independent service. The document it issues shows a trial exam result and does not replace a state certificate.';

export const FAQS_RU = [
  { question: 'Выдаёт ли ExaMock государственный сертификат?', answer: FAQ_DISCLAIMER_RU },
  {
    question: 'Какие программы устанавливает школа?',
    answer: 'Никакие. Внутренняя экзаменационная программа ExaMock никому не передаётся. Команда ExaMock сама приходит с книгами вопросов и листами ответов.',
  },
  {
    question: 'Где проводится экзамен?',
    answer: 'В самой школе, в согласованном кабинете. От вас нужны только кабинет и ученики, собранные вовремя.',
  },
  {
    question: 'Как регистрируются ученики?',
    answer: 'Через Telegram-бот «ExaMock registratsiya». Регистрация проходит через этот бот и в формате национального сертификата, и на турнире.',
  },
  {
    question: 'Когда и как мы получим результат?',
    answer: 'Результаты передаются в согласованном порядке после проверки. Ученик также получает свой результат в боте «ExaMock registratsiya», а школа — общий рейтинг и анализ вопросов.',
  },
  {
    question: 'Может ли ученик списать у соседа?',
    answer: 'Нет. Каждый ученик получает отдельную книгу вопросов, а варианты перемешиваются отдельно.',
  },
  {
    question: 'Сколько это стоит?',
    answer: 'Цена зависит от числа учеников, предметов и формата. Точную сумму сообщаем после заявки или звонка.',
  },
  {
    question: 'Что нужно для участия в турнире?',
    answer: 'В командном турнире по химии и биологии участвуют школы Кашкадарьинской области. Оставьте заявку или позвоните — расскажем подробности.',
  },
];

export const FAQS_EN = [
  { question: 'Does ExaMock issue a state certificate?', answer: FAQ_DISCLAIMER_EN },
  {
    question: 'What software does the school install?',
    answer: 'None. The internal exam software of ExaMock is not given to anyone. The ExaMock team arrives with question booklets and answer sheets itself.',
  },
  {
    question: 'Where is the exam held?',
    answer: 'At the school itself, in the agreed room. You only need the room and the students gathered on time.',
  },
  {
    question: 'How do students register?',
    answer: 'Through the ExaMock registration Telegram bot. Registration for both the national certificate format and the tournament goes through this bot.',
  },
  {
    question: 'When and how will we get the result?',
    answer: 'Results are given in the agreed way once checking is complete. Students also get their result from the ExaMock registration bot; the school gets the overall ranking and question analysis.',
  },
  {
    question: 'Can a student copy from a neighbour?',
    answer: 'No. Every student gets a separate question booklet, and the options are shuffled separately.',
  },
  {
    question: 'How much does it cost?',
    answer: 'The price depends on the number of students, subjects and format. We give the exact sum after an application or a call.',
  },
  {
    question: 'What is needed to join the tournament?',
    answer: 'Schools of Qashqadarya region take part in the Chemistry and Biology team tournament. Send an application or call us and we will explain the details.',
  },
];

export const FAQ_PAGE_RU = {
  dtm: {
    title: 'Частые вопросы о DTM mock test',
    items: [
      {
        question: 'Где проводится DTM mock test?',
        answer: 'В вашей школе, в заранее согласованном кабинете. Важно, чтобы ученики проходили испытание в знакомой обстановке.',
      },
      {
        question: 'Для каких классов подходит DTM mock test?',
        answer: 'В основном для учеников 9–11 классов. Точный состав классов определим вместе после заявки.',
      },
      {
        question: 'В каком виде выдаётся результат?',
        answer: 'Ученик получает свой результат по предметам. Школа получает общую картину, рейтинг и анализ вопросов.',
      },
    ],
  },
  milliy: {
    title: 'Вопросы о пробном экзамене национального сертификата',
    items: [
      {
        question: 'Чем пробный экзамен национального сертификата отличается от DTM mock test?',
        answer: 'В формате национального сертификата кроме закрытых тестов есть открытые и письменные задания. Каждый ученик получает отдельную книгу вопросов, а варианты перемешиваются отдельно.',
      },
      {
        question: 'Зачем каждому ученику отдельная книга?',
        answer: 'Варианты в книгах расположены в разном порядке, поэтому списать у соседа не получится. Каждый ученик проверяет свои знания самостоятельно.',
      },
      {
        question: 'Кто проверяет письменные задания?',
        answer: 'Ответы проверяет команда ExaMock. Ученик и школа получают готовый результат.',
      },
    ],
  },
  turnir: {
    title: 'Вопросы о турнире',
    items: [
      {
        question: 'Какие школы участвуют в турнире?',
        answer: 'Школы Кашкадарьинской области участвуют в командном турнире по химии и биологии.',
      },
      {
        question: 'Когда пройдёт турнир?',
        answer: 'Дата будет объявлена на странице турнира, как только её подтвердят. Оставьте заявку, и мы свяжемся с вами.',
      },
      {
        question: 'Можно ли стать спонсором турнира?',
        answer: 'Да. Для обсуждения спонсорства выберите тему «Спонсорство» в заявке или позвоните нам.',
      },
    ],
  },
};

export const FAQ_PAGE_EN = {
  dtm: {
    title: 'Frequently asked questions about the DTM mock test',
    items: [
      {
        question: 'Where is the DTM mock test held?',
        answer: 'At your own school, in a room agreed in advance. It matters that students take the trial in a familiar place.',
      },
      {
        question: 'Which grades is the DTM mock test suitable for?',
        answer: 'Mainly students of grades 9–11. We will set the exact grades together after your application.',
      },
      {
        question: 'In what form is the result given?',
        answer: 'Each student gets their own result by subject. The school gets the overall picture, a ranking and question analysis.',
      },
    ],
  },
  milliy: {
    title: 'Questions about the national certificate mock exam',
    items: [
      {
        question: 'How does the national certificate mock exam differ from the DTM mock test?',
        answer: 'The national certificate format has open and written tasks in addition to closed tests. Each student gets a separate question booklet and the options are shuffled separately.',
      },
      {
        question: 'Why does every student get a separate booklet?',
        answer: 'The options in the booklets are in a different order, so copying from a neighbour will not help. Every student checks their knowledge independently.',
      },
      {
        question: 'Who checks the written tasks?',
        answer: 'The ExaMock team checks the answers. The student and the school get a finished result.',
      },
    ],
  },
  turnir: {
    title: 'Questions about the tournament',
    items: [
      {
        question: 'Which schools take part in the tournament?',
        answer: 'Schools of Qashqadarya region take part in the Chemistry and Biology team tournament.',
      },
      {
        question: 'When will the tournament be held?',
        answer: 'The date will be announced on the tournament page once confirmed. Leave an application and we will contact you.',
      },
      {
        question: 'Can I sponsor the tournament?',
        answer: 'Yes. Choose the “Sponsorship” topic in your application or call us to discuss sponsorship.',
      },
    ],
  },
};

export const TOURNAMENT_RU = {
  title: 'Школьный турнир по химии и биологии',
  subtitle: 'Командное интеллектуальное состязание среди школ Кашкадарьинской области',
  location: 'Кашкадарьинская область, город Карши',
  description:
    'Командный турнир по химии и биологии среди школ Кашкадарьинской области. Каждая школьная команда проверяет свои знания, показывает сильные стороны и обменивается опытом с другими школами.\n\nЧтобы участвовать или поддержать турнир, оставьте заявку. Дата, место и срок заявок будут опубликованы на этой странице после подтверждения.',
  sponsorNote: 'Спонсорство турнира — практический способ поддержать школы области.',
};

export const TOURNAMENT_EN = {
  title: 'Schools tournament in Chemistry and Biology',
  subtitle: 'A team knowledge contest among schools of Qashqadarya region',
  location: 'Qashqadarya region, Qarshi city',
  description:
    'A team tournament in Chemistry and Biology among schools of Qashqadarya region. Each school team tests its knowledge, shows its strengths and shares experience with other schools.\n\nTo take part or sponsor the tournament, send an application. The date, venue and deadline will be published on this page once confirmed.',
  sponsorNote: 'Sponsoring the tournament is a practical way to support the region’s schools.',
};

export const PRICING_FALLBACK_I18N = {
  uz: "Narx o'quvchilar soni, fanlar va formatga qarab hisoblanadi",
  ru: 'Цена рассчитывается в зависимости от числа учеников, предметов и формата',
  en: 'The price depends on the number of students, subjects and format',
};
