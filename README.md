# StickerGo 🦊

**StickerGo** — лёгкий статический сайт-конструктор анимированных стикеров в аниме-стиле
с экспортом в формат **TGS** (анимированные стикеры Telegram).

![Build & Deploy](https://github.com/pvasic/stickergo/actions/workflows/deploy.yml/badge.svg)

## Возможности

- 🎨 **6 аниме-персонажей**: девочка, мальчик, лиса, кошка, собака, птица
- 🧩 **Редактор частей тела и лица** — для каждой части 23 шаблона-варианта (3 базовых + 20 генерируемых) на выбор
- 🕺 **Движение каждой части** — моргание, махание, виляние хвостом, прыжки и другие пресеты
- 📦 **Экспорт в TGS** — Lottie JSON + gzip, с валидацией лимитов Telegram (512×512, ≤3 с, ≤64 КБ)
- 🖼 **Экспорт в PNG** — статический стикер 512×512
- 🌍 **4 языка**: English, Русский, 中文, Tiếng Việt
- 📱 **Mobile-first** — touch-управление, адаптивный редактор
- ⚡ **Лёгкий бандл** — vanilla JS, lazy loading, без тяжёлых фреймворков

## Технологии

- Vite + Vanilla JavaScript (ES6 modules)
- Canvas 2D — рендер 2.5D-рига персонажей
- lottie-web — предпросмотр TGS (lazy chunk)
- pako — gzip-сжатие для TGS
- Vitest — unit-тесты
- GitHub Actions → GitHub Pages

## Локальная разработка

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # сборка в dist/
npm run test     # unit-тесты
```

## Структура проекта

```
src/
├── index.html            # лендинг
├── editor.html           # редактор стикеров
├── styles/               # CSS (дизайн-токены, компоненты)
├── scripts/
│   ├── builders/         # риг-движок, персонажи, конвертер в Lottie/TGS
│   ├── components/       # UI-компоненты редактора
│   ├── i18n/             # локализация
│   └── utils/            # утилиты (экспорт, history)
├── locales/              # en.json, ru.json, zh.json, vi.json
└── assets/
```

## Как загрузить стикер в Telegram

1. Соберите персонажа в редакторе и нажмите **Export TGS**
2. Откройте [@Stickers](https://t.me/Stickers) → `/newpack` → *Animated*
3. Отправьте скачанный `.tgs` файл и добавьте эмодзи

## Лицензия

MIT
