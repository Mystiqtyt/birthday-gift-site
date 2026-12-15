export type SlideType =
  | 'cover'
  | 'photo'
  | 'collage'
  | 'video'
  | 'dossier'
  | 'poll'
  | 'redacted'
  | 'runaway'
  | 'lie-detector'
  | 'excuse-wheel'
  | 'voices'
  | 'counter'
  | 'coupons'
  | 'capsule'
  | 'letter'
  | 'gift';

export interface MediaAsset {
  /** Путь внутри public/media/... */
  src: string;
  alt: string;
  slotLabel: string;
}

export interface DossierItem {
  label: string;
  value: string;
}

export interface PollOption {
  label: string;
  reaction: string;
}

export interface RedactedItem {
  prompt: string;
  secret: string;
}

export interface RunawayConfig {
  acceptLabel: string;
  declineLabel: string;
  declineTaunts: string[];
  acceptedMessage: string;
}

export interface LieDetectorConfig {
  prompt: string;
  holdLabel: string;
  scanningLabel: string;
  verdict: string;
  subline: string;
  retryLabel: string;
  verdictTone?: 'lie' | 'truth';
}

export interface ExcuseWheelConfig {
  buttonLabel: string;
  excuses: string[];
}

export interface VoiceNoteItem {
  name: string;
  role: string;
  src: string;
  slotLabel: string;
}

export interface CounterConfig {
  /** Дата начала отсчёта в формате ISO (поменяйте на вашу реальную дату) */
  sinceIso: string;
  subtitle: string;
}

export interface CouponItem {
  title: string;
  description: string;
  code: string;
}

export interface CapsuleConfig {
  placeholder: string;
  buttonLabel: string;
  sealedHeading: string;
  sealedNote: string;
  rewriteLabel: string;
}

export type SlideMood = 'default' | 'romantic';

export interface PresentationSlide {
  id: string;
  type: SlideType;
  mood?: SlideMood;
  title?: string;
  caption?: string;
  media?: MediaAsset;
  secondaryMedia?: MediaAsset;
  items?: DossierItem[];
  options?: PollOption[];
  redacted?: RedactedItem[];
  runaway?: RunawayConfig;
  lieDetector?: LieDetectorConfig;
  excuseWheel?: ExcuseWheelConfig;
  voices?: VoiceNoteItem[];
  counter?: CounterConfig;
  coupons?: CouponItem[];
  capsule?: CapsuleConfig;
  giftReveal?: {
    title: string;
    details: string;
    code?: string;
  };
}

export const SITE_CONFIG = {
  /**
   * 4-значный код доступа (поменяйте на нужную дату/числа позже)
   */
  accessCode: '0000',

  /** Включает кнопку «Выбрать файл» на пустых медиа-слотах и подсказку кода */
  previewMode: true,

  /** Фоновый трек: положите MP3 в public/media/audio/theme.mp3 */
  soundtrackSrc: '/media/audio/theme.mp3',

  /** 4 вопроса-подсказки для кодового замка (по кнопке «?» на стартовом экране) */
  lockHints: [
    'Последняя цифра года, когда мы связались на свою голову',
    'Последняя цифра дня, когда ты вылез на этот свет',
    'Сколько букв в твоём имени (посчитай на пальцах)',
    'Последняя цифра возраста, с которого тебя уже посадят',
  ] as readonly string[],

  /** Короткие реакции замка при неверных попытках */
  wrongCodeMessages: [
    'Хуй там',
    'Ты тупой?',
    'Еблан, подумай',
    'Жми «?» сверху, гений',
  ] as readonly string[],
} as const;

export const SLIDES: PresentationSlide[] = [
  /* ── БЛОК 1: ВХОД И ДОСЬЕ ── */
  {
    id: 'cover',
    type: 'cover',
    title: 'Пиздец,\nтебе 18',
    media: {
      src: '/media/photos/cover.jpg',
      alt: 'Главная обложка архива',
      slotLabel: 'cover.jpg',
    },
  },
  {
    id: 'photo-1',
    type: 'photo',
    caption: 'Ебальник, который лучше не сливать',
    media: {
      src: '/media/photos/moment-1.jpg',
      alt: 'Архивное фото',
      slotLabel: 'moment-1.jpg',
    },
  },
  {
    id: 'dossier',
    type: 'dossier',
    title: 'ТТХ именинника',
    items: [
      {
        label: 'Пунктуальность',
        value: '«Уже выхожу» — значит ещё даже трусы не надел',
      },
      {
        label: 'Финансовая грамотность',
        value: 'Бабки проёбываются быстрее, чем приходят',
      },
      {
        label: 'Трезвые решения',
        value: 'В архиве не обнаружены',
      },
      {
        label: 'Главный козырь',
        value: 'Впишется в любую хуйню за 3 секунды',
      },
    ],
  },
  {
    id: 'collage',
    type: 'collage',
    caption: 'До и после «бля, я только по одной»',
    media: {
      src: '/media/photos/detail-1.jpg',
      alt: 'Кадр 1',
      slotLabel: 'detail-1.jpg',
    },
    secondaryMedia: {
      src: '/media/photos/detail-2.jpg',
      alt: 'Кадр 2',
      slotLabel: 'detail-2.jpg',
    },
  },

  /* ── БЛОК 2: ВЗРОСЛАЯ ЖИЗНЬ → ДЕТЕКТОР #1 (99%) ── */
  {
    id: 'poll-1',
    type: 'poll',
    title: 'Первое взрослое решение в 18?',
    options: [
      {
        label: 'Взяться за ум и наладить режим',
        reaction: 'Ага, пизди больше. Сейчас проверим на детекторе.',
      },
      {
        label: 'Проебать первые деньги в тот же вечер',
        reaction: 'Вот это уже похоже на правду, хули.',
      },
      {
        label: 'Сделать вид, что стал серьёзным',
        reaction: 'Хватит максимум минут на пятнадцать. Проверь дальше.',
      },
    ],
  },
  {
    id: 'lie-detector',
    type: 'lie-detector',
    title: 'Детектор пиздежа',
    lieDetector: {
      prompt: 'Ответь вслух: «В 18 я стану серьёзным и перестану опаздывать»',
      holdLabel: 'Приложи палец',
      scanningLabel: 'Сканирую…',
      verdict: 'Пиздёж · 99%',
      subline: 'Даже датчик еле сдержался, чтобы не заржать.',
      retryLabel: 'Проверить ещё раз',
    },
  },
  {
    id: 'photo-2',
    type: 'photo',
    caption: 'Человек, которому теперь можно всё (зря)',
    media: {
      src: '/media/photos/moment-2.jpg',
      alt: 'Компромат 2',
      slotLabel: 'moment-2.jpg',
    },
  },

  /* ── БЛОК 3: ОТМАЗКИ → ДЕТЕКТОР #2 (146%) ── */
  {
    id: 'excuse-wheel',
    type: 'excuse-wheel',
    title: 'Рулетка твоих отмазок',
    excuseWheel: {
      buttonLabel: 'Крутануть',
      excuses: [
        '«Я уже выхожу»',
        '«Бля, телефон сел»',
        '«Я буквально на пять минут»',
        '«Будильник не сработал»',
        '«Меня задержали, отвечаю»',
        '«Щас, обуваюсь уже»',
        '«Да я вообще не пил»',
      ],
    },
  },
  {
    id: 'lie-detector-excuse',
    type: 'lie-detector',
    title: 'Детектор пиздежа',
    lieDetector: {
      prompt: 'Ответь вслух: «Я никогда не сливался с гулянки с тупой отмазкой»',
      holdLabel: 'Приложи палец',
      scanningLabel: 'Сканирую…',
      verdict: 'Наглый пиздёж · 146%',
      subline: 'Половина чата прямо сейчас вспоминает твой «телефон сел».',
      retryLabel: 'Проверить ещё раз',
    },
  },
  {
    id: 'redacted',
    type: 'redacted',
    title: 'Секретные факты',
    redacted: [
      {
        prompt: 'Главная суперсила',
        secret: 'Найти приключения на свою жопу на ровном месте',
      },
      {
        prompt: 'Фраза перед любым пиздецом',
        secret: '«Да не ссы, я так сто раз делал»',
      },
      {
        prompt: 'Что мы реально о тебе думаем',
        secret: 'Конченый, но наш родной. Не променяем.',
      },
    ],
  },

  /* ── БЛОК 4: ОШИБКИ МОЛОДОСТИ И БАБКИ → ДЕТЕКТОР #3 (999%) ── */
  {
    id: 'mistakes-dossier',
    type: 'dossier',
    title: 'Ошибки молодости',
    items: [
      {
        label: 'Стрижка и стиль',
        value: 'Момент, когда даже зеркало просило пощады',
      },
      {
        label: 'Сообщения в 3 ночи',
        value: '«Щас напишу, что может пойти не так» — пошло вообще всё',
      },
      {
        label: 'Гениальные покупки',
        value: 'Спустил все бабки на хуйню, которая сдохла через два дня',
      },
      {
        label: 'Последняя фраза перед ЧП',
        value: '«Пацаны, смотрите как могу» — и дальше уже легенда',
      },
    ],
  },
  {
    id: 'mistakes-photo',
    type: 'photo',
    caption: 'Слава богу, этот период прошёл (но фотки остались)',
    media: {
      src: '/media/photos/mistakes-1.jpg',
      alt: 'Ошибка молодости',
      slotLabel: 'mistakes-1.jpg',
    },
  },
  {
    id: 'mistakes-poll',
    type: 'poll',
    title: 'Какую ошибку молодости точно повторишь и в 18?',
    options: [
      {
        label: 'Лечь в 5 утра перед важным днём',
        reaction: 'Классика. Ничему жизнь не учит, и слава богу.',
      },
      {
        label: 'Сказать «да я быстро» и пропасть на полдня',
        reaction: 'Стабильность — признак мастерства.',
      },
      {
        label: 'Вписаться в мутную тему вообще без плана',
        reaction: 'Правильно, нахуя нам спокойная старость.',
      },
    ],
  },
  {
    id: 'runaway',
    type: 'runaway',
    title: 'Проставляешься сегодня за всех?',
    runaway: {
      acceptLabel: 'Конечно, братья',
      declineLabel: 'Хуй вам',
      declineTaunts: [
        'Не попал',
        'Хуй поймаешь',
        'Даже не пытайся',
        'Жми нормально, жмот',
        'Всё равно платишь ты',
      ],
      acceptedMessage: 'Заскринено. Отмазаться уже не выйдет, брат.',
    },
  },
  {
    id: 'lie-detector-money',
    type: 'lie-detector',
    title: 'Детектор пиздежа',
    lieDetector: {
      prompt: 'Ответь вслух: «Больше никаких тупых трат — в 18 начну копить»',
      holdLabel: 'Приложи палец',
      scanningLabel: 'Сканирую…',
      verdict: 'Датчик сгорел · 999%',
      subline: 'Твоя карта плачет заранее, даже не начинай.',
      retryLabel: 'Проверить ещё раз',
    },
  },

  /* ── БЛОК 5: БАНДА → ПОСЛЕДНЯЯ ПРОВЕРКА (100% ПРАВДА) → ПИСЬМО ── */
  {
    id: 'video',
    type: 'video',
    media: {
      src: '/media/videos/memory.mp4',
      alt: 'Видео от компании',
      slotLabel: 'memory.mp4',
    },
  },
  {
    id: 'voices',
    type: 'voices',
    title: 'Голосовые от банды',
    voices: [
      {
        name: 'Друг 1',
        role: 'Главный по косякам',
        src: '/media/audio/voice-1.mp3',
        slotLabel: 'voice-1.mp3',
      },
      {
        name: 'Друг 2',
        role: 'Соучастник',
        src: '/media/audio/voice-2.mp3',
        slotLabel: 'voice-2.mp3',
      },
      {
        name: 'Друг 3',
        role: 'Свидетель всего',
        src: '/media/audio/voice-3.mp3',
        slotLabel: 'voice-3.mp3',
      },
      {
        name: 'Друг 4',
        role: 'Голос разума',
        src: '/media/audio/voice-4.mp3',
        slotLabel: 'voice-4.mp3',
      },
    ],
  },
  {
    id: 'poll-2',
    type: 'poll',
    title: 'Что тебе подарить, если без пиздежа?',
    options: [
      {
        label: 'Новые мозги',
        reaction: 'Поздно, заводская гарантия закончилась в 14.',
      },
      {
        label: 'Алиби на ближайшие выходные',
        reaction: 'Не боись, прикроем как всегда.',
      },
      {
        label: 'Просто бабки и не ебите мозг',
        reaction: 'Уважение за честность. Главный подарок ждёт в финале.',
      },
    ],
  },
  {
    id: 'lie-detector-truth',
    type: 'lie-detector',
    title: 'Последняя проверка',
    lieDetector: {
      prompt: 'Ответь вслух: «Я, конечно, долбоёб, но без меня пацанам было бы скучно»',
      holdLabel: 'Приложи палец',
      scanningLabel: 'Сканирую…',
      verdict: 'Правда · 100%',
      subline: 'Вот тут не придраться. Датчик подтверждает.',
      retryLabel: 'Проверить ещё раз',
      verdictTone: 'truth',
    },
  },
  {
    id: 'letter',
    type: 'letter',
    title: 'Ну всё, долбоёб, тебе 18. Теперь за всю хуйню отвечаешь сам. Не сдохни, не зазнавайся и оставайся таким же охуенным — другого такого придурка мы хуй найдём.',
  },

  /* ── БЛОК 6: РОМАНТИЧЕСКАЯ ГЛАВА ОТ ДЕВУШКИ ── */
  {
    id: 'love-intro',
    type: 'letter',
    mood: 'romantic',
    title: 'А теперь без шуток. Есть человек, для которого этот день значит ещё больше.',
  },
  {
    id: 'counter',
    type: 'counter',
    mood: 'romantic',
    title: 'Сколько мы уже вместе',
    counter: {
      /** Замените на вашу реальную дату знакомства или начала отношений */
      sinceIso: '2025-06-14T18:00:00',
      subtitle: 'И каждый день с тобой — мой любимый',
    },
  },
  {
    id: 'love-photo-1',
    type: 'photo',
    mood: 'romantic',
    caption: 'С тобой даже самый обычный вечер — мой любимый',
    media: {
      src: '/media/photos/love-1.jpg',
      alt: 'Наше фото',
      slotLabel: 'love-1.jpg',
    },
  },
  {
    id: 'love-collage',
    type: 'collage',
    mood: 'romantic',
    caption: 'Моменты, которые хочется поставить на повтор',
    media: {
      src: '/media/photos/love-2.jpg',
      alt: 'Наш кадр 1',
      slotLabel: 'love-2.jpg',
    },
    secondaryMedia: {
      src: '/media/photos/love-3.jpg',
      alt: 'Наш кадр 2',
      slotLabel: 'love-3.jpg',
    },
  },
  {
    id: 'love-redacted',
    type: 'redacted',
    mood: 'romantic',
    title: 'За что я тебя люблю',
    redacted: [
      {
        prompt: 'Когда ты рядом',
        secret: 'Сразу становится спокойно, что бы ни происходило вокруг',
      },
      {
        prompt: 'Твоя главная суперсила',
        secret: 'Умеешь рассмешить даже тогда, когда я пытаюсь злиться',
      },
      {
        prompt: 'То, что редко говорю вслух',
        secret: 'Я правда очень горжусь тем, какой ты человек',
      },
    ],
  },
  {
    id: 'love-poll',
    type: 'poll',
    mood: 'romantic',
    title: 'Как проведём наш ближайший идеальный вечер?',
    options: [
      {
        label: 'Поздняя прогулка по городу вдвоём',
        reaction: 'Договорились. Только не забудь обнять, когда станет прохладно.',
      },
      {
        label: 'Кино, плед и ноль уведомлений на телефоне',
        reaction: 'Идеально — я выбираю вкусняшки, ты отвечаешь за обнимашки.',
      },
      {
        label: 'Сорваться куда-нибудь без плана',
        reaction: 'С тобой — хоть на край света, просто скажи когда.',
      },
    ],
  },
  {
    id: 'coupons',
    type: 'coupons',
    mood: 'romantic',
    title: 'Купон желаний',
    coupons: [
      {
        title: 'Вечер кино без споров',
        description: 'Ты выбираешь фильм, я не комментирую и отвечаю за еду',
        code: 'LOVE-MOVIE',
      },
      {
        title: 'Иммунитет на сутки',
        description: 'Целый день без единого моего ворчания — на любой случай',
        code: 'LOVE-PEACE',
      },
      {
        title: 'Любое свидание на выходных',
        description: 'Куда скажешь и когда скажешь — я сразу собираюсь',
        code: 'LOVE-DATE',
      },
    ],
  },
  {
    id: 'capsule',
    type: 'capsule',
    mood: 'romantic',
    title: 'Капсула на 19 лет',
    capsule: {
      placeholder: 'Напиши одно желание или цель на этот год…',
      buttonLabel: 'Запечатать',
      sealedHeading: 'Запечатано до 19',
      sealedNote: 'Сделай скриншот — проверим ровно через год',
      rewriteLabel: 'Изменить',
    },
  },
  {
    id: 'love-letter',
    type: 'letter',
    mood: 'romantic',
    title: 'С 18-летием, мой хороший. Пусть всё, о чём ты мечтаешь, сбывается легко — а я всегда буду рядом, чтобы держать тебя за руку и радоваться каждой твоей победе.',
  },
  {
    id: 'gift',
    type: 'gift',
    giftReveal: {
      title: 'Забирай, сука',
      details: 'Твой подарок уже ждёт — вечером накидываемся всей толпой.',
      code: 'EBLAN-18',
    },
  },
];
