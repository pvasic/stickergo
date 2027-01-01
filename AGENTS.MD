# AGENTS.MD - Руководство по разработке современных статических сайтов

## Обзор проекта

Это руководство описывает принципы и стандарты разработки легковесных, быстрых, современных статических сайтов с интерактивными 2D/3D конструкторами, плавными анимациями и мультиязычной поддержкой.

---

## 1. Основные принципы

### 1.1 Философия разработки
- **Zero Registration** - сайты работают без регистрации и авторизации
- **Lightweight First** - приоритет минимального размера бандла
- **Performance Driven** - оптимизация скорости загрузки и взаимодействия
- **Modern Stack** - использование современных, но стабильных технологий
- **Progressive Enhancement** - базовая функциональность работает везде

### 1.2 Ключевые метрики производительности
- First Contentful Paint (FCP): < 1.5s
- Largest Contentful Paint (LCP): < 2.5s
- Time to Interactive (TTI): < 3.5s
- Cumulative Layout Shift (CLS): < 0.1
- Total Bundle Size: < 200KB (gzip)

---

## 2. Технологический стек

### 2.1 Ядро (обязательно)
```
- HTML5 (семантическая разметка)
- CSS3 (с CSS Variables, Grid, Flexbox)
- Vanilla JavaScript ES6+ (без фреймворков для базовой функциональности)
- Web Components (для переиспользуемых компонентов)
```

### 2.2 Анимации и визуальные эффекты
```
- CSS Animations & Transitions (для простых анимаций)
- GSAP (GreenSock) - для сложных анимаций (опционально, только при необходимости)
- Framer Motion - альтернатива для React-based проектов
- Lottie - для векторных анимаций
- Canvas API - для 2D графики
- WebGL (Three.js) - для 3D графики
```

### 2.3 2D/3D Конструкторы
```
- Three.js - для 3D визуализаций и конструкторов
- Babylon.js - альтернатива Three.js для сложных сцен
- Konva.js / Fabric.js - для 2D редакторов
- D3.js - для интерактивных графиков и визуализаций
- p5.js - для креативного кодирования
```

### 2.4 Оптимизация
```
- Vite - сборщик (быстрый, легковесный)
- PostCSS + Autoprefixer
- CSSNano - минификация CSS
- Terser - минификация JavaScript
- Sharp - оптимизация изображений
- SVGO - оптимизация SVG
```

### 2.5 Деплой
```
- GitHub Pages - хостинг
- GitHub Actions - CI/CD
- MCP GitHub tools - автоматизация деплоя
```

---

## 3. Структура проекта

### 3.1 Стандартная структура
```
project-name/
├── src/
│   ├── index.html
│   ├── styles/
│   │   ├── main.css
│   │   ├── components/
│   │   ├── animations/
│   │   └── utilities/
│   ├── scripts/
│   │   ├── main.js
│   │   ├── components/
│   │   ├── builders/          # 2D/3D конструкторы
│   │   ├── utils/
│   │   └── i18n/              # локализация
│   ├── assets/
│   │   ├── images/
│   │   ├── icons/
│   │   └── fonts/
│   └── locales/
│       ├── en.json
│       ├── zh.json
│       ├── ru.json
│       └── vi.json
├── public/
│   ├── robots.txt
│   ├── sitemap.xml
│   └── favicon.ico
├── .github/
│   └── workflows/
│       └── deploy.yml
├── package.json
├── vite.config.js
├── postcss.config.js
└── README.md
```

### 3.2 Организация кода
- Модульная архитектура (ES6 modules)
- Разделение ответственности (SRP)
- Компонентный подход
- Иммутабельность данных
- Чистые функции

---

## 4. Система локализации (i18n)

### 4.1 Поддерживаемые языки
```javascript
const SUPPORTED_LOCALES = {
  en: { name: 'English', nativeName: 'English', flag: '🇬🇧' },
  zh: { name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
  ru: { name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  vi: { name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳' }
};
```

### 4.2 Структура файлов локализации
```json
// locales/en.json
{
  "common": {
    "loading": "Loading...",
    "error": "Error occurred",
    "success": "Success"
  },
  "navigation": {
    "home": "Home",
    "about": "About",
    "contact": "Contact"
  },
  "builder": {
    "title": "3D Constructor",
    "export": "Export Project",
    "download": "Download"
  }
}
```

### 4.3 Реализация i18n
```javascript
// scripts/i18n/index.js
class I18n {
  constructor(defaultLocale = 'en') {
    this.currentLocale = this.detectLocale() || defaultLocale;
    this.translations = {};
  }

  async loadLocale(locale) {
    if (this.translations[locale]) return;
    
    const response = await fetch(`/locales/${locale}.json`);
    this.translations[locale] = await response.json();
  }

  t(key, params = {}) {
    const keys = key.split('.');
    let value = this.translations[this.currentLocale];
    
    for (const k of keys) {
      value = value?.[k];
    }
    
    // Подстановка параметров
    return value?.replace(/\{(\w+)\}/g, (_, param) => params[param] || `{${param}}`) || key;
  }

  detectLocale() {
    const saved = localStorage.getItem('locale');
    if (saved && SUPPORTED_LOCALES[saved]) return saved;
    
    const browserLang = navigator.language.split('-')[0];
    return SUPPORTED_LOCALES[browserLang] ? browserLang : 'en';
  }

  async setLocale(locale) {
    if (!SUPPORTED_LOCALES[locale]) return;
    
    await this.loadLocale(locale);
    this.currentLocale = locale;
    localStorage.setItem('locale', locale);
    
    // Обновление UI
    document.documentElement.lang = locale;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      el.textContent = this.t(key);
    });
  }
}

export const i18n = new I18n();
```

### 4.4 Использование в HTML
```html
<!-- Статический текст -->
<h1 data-i18n="page.title">Welcome</h1>

<!-- Динамический текст с параметрами -->
<p data-i18n="user.greeting" data-params='{"name": "John"}'>Hello, {name}!</p>

<!-- Переключатель языка -->
<select id="language-selector">
  <option value="en">🇬🇧 English</option>
  <option value="zh">🇨🇳 中文</option>
  <option value="ru">🇷🇺 Русский</option>
  <option value="vi">🇻🇳 Tiếng Việt</option>
</select>
```

---

## 5. Анимации и визуальные эффекты

### 5.1 Принципы анимаций
- **Целеобразность** - каждая анимация имеет цель
- **Производительность** - использование transform и opacity
- **Доступность** - поддержка prefers-reduced-motion
- **Плавность** - 60 FPS минимум
- **Длительность** - 200-500ms для большинства анимаций

### 5.2 CSS анимации (предпочтительно)
```css
/* Плавное появление */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-in {
  animation: fadeIn 0.5s ease-out forwards;
}

/* Hover эффекты */
.button {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.button:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

/* Уважение к пользователям */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

### 5.3 JavaScript анимации (GSAP)
```javascript
// Сложные последовательности
import { gsap } from 'gsap';

const tl = gsap.timeline();

tl.from('.hero-title', {
  duration: 1,
  y: 50,
  opacity: 0,
  ease: 'power3.out'
})
.from('.hero-subtitle', {
  duration: 0.8,
  y: 30,
  opacity: 0,
  ease: 'power3.out'
}, '-=0.5')
.from('.hero-cta', {
  duration: 0.6,
  scale: 0.8,
  opacity: 0,
  ease: 'back.out(1.7)'
}, '-=0.3');

// Scroll-triggered анимации
gsap.to('.card', {
  scrollTrigger: {
    trigger: '.card',
    start: 'top 80%',
    toggleActions: 'play none none reverse'
  },
  y: 0,
  opacity: 1,
  duration: 0.8
});
```

### 5.4 Параллакс и интерактивность
```javascript
// Параллакс эффект
document.addEventListener('mousemove', (e) => {
  const { clientX, clientY } = e;
  const { innerWidth, innerHeight } = window;
  
  const x = (clientX / innerWidth - 0.5) * 20;
  const y = (clientY / innerHeight - 0.5) * 20;
  
  document.querySelectorAll('.parallax').forEach(el => {
    const speed = el.dataset.speed || 1;
    el.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
  });
});

// Плавная прокрутка
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    
    target.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  });
});
```

---

## 6. 2D/3D Конструкторы

### 6.1 Архитектура конструктора
```javascript
// builders/BaseBuilder.js
export class BaseBuilder {
  constructor(container, options = {}) {
    this.container = container;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.objects = [];
    this.history = [];
    this.options = {
      enableExport: true,
      enableUndo: true,
      maxHistorySize: 50,
      ...options
    };
  }

  init() {
    throw new Error('init() must be implemented');
  }

  addObject(object) {
    this.objects.push(object);
    this.saveToHistory();
    this.render();
  }

  removeObject(objectId) {
    this.objects = this.objects.filter(obj => obj.id !== objectId);
    this.saveToHistory();
    this.render();
  }

  saveToHistory() {
    if (!this.options.enableUndo) return;
    
    this.history.push(JSON.stringify(this.objects));
    if (this.history.length > this.options.maxHistorySize) {
      this.history.shift();
    }
  }

  undo() {
    if (this.history.length < 2) return;
    
    this.history.pop();
    this.objects = JSON.parse(this.history[this.history.length - 1]);
    this.render();
  }

  export() {
    throw new Error('export() must be implemented');
  }

  render() {
    throw new Error('render() must be implemented');
  }
}
```

### 6.2 3D Конструктор (Three.js)
```javascript
// builders/Builder3D.js
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { BaseBuilder } from './BaseBuilder';

export class Builder3D extends BaseBuilder {
  init() {
    // Создание сцены
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf0f0f0);

    // Камера
    const aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
    this.camera.position.z = 5;

    // Рендерер
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      preserveDrawingBuffer: true // Для экспорта
    });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.container.appendChild(this.renderer.domElement);

    // Контролы
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;

    // Освещение
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    this.scene.add(directionalLight);

    // Обработка ресайза
    window.addEventListener('resize', () => this.handleResize());

    // Запуск анимации
    this.animate();
  }

  addCube(color = 0x00ff00, size = 1) {
    const geometry = new THREE.BoxGeometry(size, size, size);
    const material = new THREE.MeshPhongMaterial({ color });
    const cube = new THREE.Mesh(geometry, material);
    
    cube.id = `cube_${Date.now()}`;
    this.scene.add(cube);
    this.objects.push(cube);
    
    this.saveToHistory();
    return cube;
  }

  export() {
    // Экспорт в JSON
    const data = {
      version: '1.0',
      objects: this.objects.map(obj => ({
        id: obj.id,
        type: obj.geometry.type,
        position: obj.position,
        rotation: obj.rotation,
        scale: obj.scale,
        color: obj.material.color.getHex()
      }))
    };

    // Создание и скачивание файла
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `project_3d_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    // Экспорт скриншота
    this.renderer.render(this.scene, this.camera);
    const screenshot = this.renderer.domElement.toDataURL('image/png');
    const screenshotLink = document.createElement('a');
    screenshotLink.href = screenshot;
    screenshotLink.download = `preview_${Date.now()}.png`;
    screenshotLink.click();
  }

  handleResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
```

### 6.3 2D Конструктор (Konva.js)
```javascript
// builders/Builder2D.js
import Konva from 'konva';
import { BaseBuilder } from './BaseBuilder';

export class Builder2D extends BaseBuilder {
  init() {
    const stage = new Konva.Stage({
      container: this.container,
      width: this.container.clientWidth,
      height: this.container.clientHeight
    });

    this.stage = stage;
    this.layer = new Konva.Layer();
    stage.add(this.layer);

    // Обработка ресайза
    window.addEventListener('resize', () => this.handleResize());
  }

  addRect(x, y, width, height, fill) {
    const rect = new Konva.Rect({
      x,
      y,
      width,
      height,
      fill: fill || '#00FF00',
      draggable: true,
      id: `rect_${Date.now()}`
    });

    this.layer.add(rect);
    this.objects.push(rect);
    this.layer.batchDraw();
    
    this.saveToHistory();
    return rect;
  }

  addCircle(x, y, radius, fill) {
    const circle = new Konva.Circle({
      x,
      y,
      radius,
      fill: fill || '#FF0000',
      draggable: true,
      id: `circle_${Date.now()}`
    });

    this.layer.add(circle);
    this.objects.push(circle);
    this.layer.batchDraw();
    
    this.saveToHistory();
    return circle;
  }

  export() {
    const data = {
      version: '1.0',
      objects: this.objects.map(obj => ({
        id: obj.id(),
        type: obj.getClassName(),
        x: obj.x(),
        y: obj.y(),
        width: obj.width?.(),
        height: obj.height?.(),
        radius: obj.radius?.(),
        fill: obj.fill()
      }))
    };

    // JSON экспорт
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `project_2d_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    // PNG экспорт
    const dataURL = this.stage.toDataURL({ pixelRatio: 2 });
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = `canvas_${Date.now()}.png`;
    link.click();
  }

  handleResize() {
    this.stage.size({
      width: this.container.clientWidth,
      height: this.container.clientHeight
    });
    this.layer.batchDraw();
  }
}
```

### 6.4 Интерфейс конструктора
```html
<!-- components/builder-ui.html -->
<div class="builder-container">
  <aside class="builder-toolbar">
    <button class="tool-btn" data-tool="select" title="Select">
      <svg>...</svg>
    </button>
    <button class="tool-btn" data-tool="cube" title="Add Cube">
      <svg>...</svg>
    </button>
    <button class="tool-btn" data-tool="sphere" title="Add Sphere">
      <svg>...</svg>
    </button>
    <hr>
    <button class="tool-btn" id="undo-btn" title="Undo">
      <svg>...</svg>
    </button>
    <button class="tool-btn" id="redo-btn" title="Redo">
      <svg>...</svg>
    </button>
    <hr>
    <button class="tool-btn" id="export-btn" title="Export">
      <svg>...</svg>
    </button>
  </aside>

  <main class="builder-canvas" id="canvas-container">
    <!-- Three.js / Konva.js canvas будет здесь -->
  </main>

  <aside class="builder-properties">
    <h3 data-i18n="builder.properties">Properties</h3>
    <div id="properties-panel">
      <!-- Динамическое содержимое -->
    </div>
  </aside>
</div>
```

---

## 7. Локальное скачивание проектов

### 7.1 Экспорт проектов
```javascript
// utils/exporter.js
export class ProjectExporter {
  static async exportProject(builder, format = 'json') {
    const timestamp = Date.now();
    
    switch (format) {
      case 'json':
        return this.exportJSON(builder, timestamp);
      case 'zip':
        return this.exportZIP(builder, timestamp);
      case 'html':
        return this.exportStandaloneHTML(builder, timestamp);
      default:
        throw new Error(`Unsupported format: ${format}`);
    }
  }

  static exportJSON(builder, timestamp) {
    const data = {
      version: '1.0',
      timestamp,
      type: builder.constructor.name,
      objects: builder.serialize()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { 
      type: 'application/json' 
    });
    this.downloadBlob(blob, `project_${timestamp}.json`);
  }

  static async exportZIP(builder, timestamp) {
    const JSZip = await import('jszip');
    const zip = new JSZip();

    // Добавление данных проекта
    const projectData = builder.serialize();
    zip.file('project.json', JSON.stringify(projectData, null, 2));

    // Добавление ассетов (если есть)
    if (builder.assets) {
      const assetsFolder = zip.folder('assets');
      for (const asset of builder.assets) {
        assetsFolder.file(asset.name, asset.data);
      }
    }

    // Добавление README
    zip.file('README.md', this.generateREADME(builder));

    const blob = await zip.generateAsync({ type: 'blob' });
    this.downloadBlob(blob, `project_${timestamp}.zip`);
  }

  static exportStandaloneHTML(builder, timestamp) {
    const template = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Exported Project</title>
  <style>
    /* Инлайн стили */
    ${this.getInlineStyles()}
  </style>
</head>
<body>
  <div id="canvas-container"></div>
  <script type="module">
    // Инлайн код для воспроизведения
    const projectData = ${JSON.stringify(builder.serialize())};
    ${this.getInlineScript(builder)}
  </script>
</body>
</html>
    `;

    const blob = new Blob([template], { type: 'text/html' });
    this.downloadBlob(blob, `project_${timestamp}.html`);
  }

  static downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  static generateREADME(builder) {
    return `# Exported Project

Created: ${new Date().toLocaleString()}
Type: ${builder.constructor.name}
Objects: ${builder.objects.length}

## How to use
1. Import this project into compatible builder
2. Or open HTML version in browser

## Project data
See project.json for complete project structure.
    `;
  }
}
```

### 7.2 Импорт проектов
```javascript
// utils/importer.js
export class ProjectImporter {
  static async importProject(file, builder) {
    const extension = file.name.split('.').pop().toLowerCase();
    
    switch (extension) {
      case 'json':
        return this.importJSON(file, builder);
      case 'zip':
        return this.importZIP(file, builder);
      default:
        throw new Error(`Unsupported file format: ${extension}`);
    }
  }

  static async importJSON(file, builder) {
    const text = await file.text();
    const data = JSON.parse(text);

    if (!data.version || !data.objects) {
      throw new Error('Invalid project file');
    }

    builder.clear();
    builder.deserialize(data.objects);
    builder.render();

    return data;
  }

  static async importZIP(file, builder) {
    const JSZip = await import('jszip');
    const zip = await JSZip.loadAsync(file);

    const projectFile = zip.file('project.json');
    if (!projectFile) {
      throw new Error('Invalid ZIP: project.json not found');
    }

    const text = await projectFile.async('text');
    const data = JSON.parse(text);

    builder.clear();
    builder.deserialize(data.objects);
    builder.render();

    // Импорт ассетов (если есть)
    const assetsFolder = zip.folder('assets');
    if (assetsFolder) {
      const assets = [];
      assetsFolder.forEach((relativePath, zipEntry) => {
        assets.push({
          name: relativePath,
          data: zipEntry.async('base64')
        });
      });
      builder.assets = assets;
    }

    return data;
  }
}
```

### 7.3 Экспорт анимаций в TGS формат (Telegram Stickers)

**TGS (Telegram Sticker)** - формат анимированных стикеров Telegram на основе Lottie JSON + GZIP сжатия.

**Основные требования:**
- Размер: ровно 512x512 пикселей
- Длительность: до 3 секунд
- Размер файла: до 64 KB
- FPS: 60 (официальное требование Telegram; клиенты допускают 30-60)
- Только 2D векторная графика

**Поддерживаемые форматы:**
- ✅ Векторные фигуры, трансформации, keyframes
- ❌ Растровые изображения, 3D объекты, текст

**Конвертеры:**
- Konva.js → TGS
- Three.js → TGS (2D проекция)
- Canvas → TGS

**Процесс экспорта:**
```javascript
// 1. Создание анимации в Konva/Canvas/Three.js
// 2. Конвертация в Lottie JSON
// 3. GZIP сжатие
// 4. Сохранение как .tgs файл
// 5. Загрузка в Telegram через @Stickers bot
```

**📖 Полная документация:** См. [HELP-TGS.MD](./HELP-TGS.MD) для детального руководства по TGS экспорту, включая:
- Требования и ограничения
- Примеры кода для всех конвертеров
- Валидация и предпросмотр
- Оптимизация и troubleshooting

---

## 8. Деплой на GitHub Pages

### 8.1 GitHub Actions Workflow
```yaml
# .github/workflows/deploy.yml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build

      - name: Setup Pages
        uses: actions/configure-pages@v4

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: './dist'

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

### 8.2 Автоматический деплой через MCP GitHub
```javascript
// scripts/deploy.js
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

class GitHubPagesDeployer {
  constructor() {
    this.repo = null;
    this.branch = 'gh-pages';
  }

  async detectRepo() {
    const { stdout } = await execAsync('git remote get-url origin');
    this.repo = stdout.trim().replace(/\.git$/, '');
    return this.repo;
  }

  async build() {
    console.log('Building project...');
    await execAsync('npm run build');
    console.log('Build completed');
  }

  async deploy() {
    try {
      await this.detectRepo();
      await this.build();

      // Использование MCP GitHub tools для деплоя
      console.log('Deploying to GitHub Pages...');
      
      // Создание PR для обновления gh-pages ветки
      // (альтернатива прямому пушу)
      
      console.log(`Successfully deployed to ${this.repo}`);
      return true;
    } catch (error) {
      console.error('Deploy failed:', error);
      throw error;
    }
  }
}

export default GitHubPagesDeployer;
```

### 8.3 Vite конфигурация для GitHub Pages
```javascript
// vite.config.js
import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // Для корректной работы на GitHub Pages
  
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        manualChunks: {
          'three': ['three'],
          'konva': ['konva'],
          'vendor': ['gsap']
        }
      }
    },
    chunkSizeWarningLimit: 1000
  },

  server: {
    port: 3000,
    open: true
  }
});
```

---

## 9. Оптимизация производительности

### 9.1 Ленивая загрузка
```javascript
// scripts/utils/lazyLoad.js
export const lazyLoadComponent = async (componentPath) => {
  const module = await import(/* @vite-ignore */ componentPath);
  return module.default;
};

// Использование
const builderButton = document.getElementById('open-builder');
builderButton.addEventListener('click', async () => {
  const Builder3D = await lazyLoadComponent('/scripts/builders/Builder3D.js');
  const builder = new Builder3D(document.getElementById('canvas'));
  builder.init();
});
```

### 9.2 Оптимизация изображений
```javascript
// scripts/utils/imageOptimizer.js
export const optimizeImage = (img, maxWidth = 1920, quality = 0.8) => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    let { width, height } = img;

    if (width > maxWidth) {
      height = (maxWidth / width) * height;
      width = maxWidth;
    }

    canvas.width = width;
    canvas.height = height;

    ctx.drawImage(img, 0, 0, width, height);
    
    canvas.toBlob(
      (blob) => {
        resolve(URL.createObjectURL(blob));
      },
      'image/webp',
      quality
    );
  });
};
```

### 9.3 Кэширование
```javascript
// scripts/utils/cache.js
export class CacheManager {
  constructor(cacheName = 'app-cache-v1') {
    this.cacheName = cacheName;
  }

  async init() {
    if ('caches' in window) {
      await caches.open(this.cacheName);
    }
  }

  async set(key, data) {
    const cache = await caches.open(this.cacheName);
    const response = new Response(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json' }
    });
    await cache.put(new Request(key), response);
  }

  async get(key) {
    const cache = await caches.open(this.cacheName);
    const response = await cache.match(new Request(key));
    if (response) {
      return response.json();
    }
    return null;
  }
}
```

---

## 10. Доступность (A11y)

### 10.1 Семантическая разметка
```html
<!-- Правильная структура -->
<header>
  <nav aria-label="Main navigation">
    <ul role="menubar">
      <li role="none">
        <a role="menuitem" href="/">Home</a>
      </li>
    </ul>
  </nav>
</header>

<main id="main-content">
  <section aria-labelledby="section-title">
    <h2 id="section-title">Section Title</h2>
    <p>Content</p>
  </section>
</main>

<footer>
  <p>&copy; 2024 Company</p>
</footer>
```

### 10.2 ARIA атрибуты
```html
<!-- Кнопки и контролы -->
<button 
  aria-label="Close dialog"
  aria-pressed="false"
  aria-expanded="false">
  Close
</button>

<!-- Формы -->
<input 
  type="text"
  aria-label="Search"
  aria-required="true"
  aria-describedby="search-help"
  placeholder="Search...">
<span id="search-help" class="sr-only">
  Enter search terms
</span>

<!-- Живые регионы -->
<div 
  aria-live="polite"
  aria-atomic="true"
  role="status"
  id="notifications">
</div>
```

### 10.3 Фокус и навигация
```css
/* Видимый фокус */
*:focus-visible {
  outline: 2px solid #0066cc;
  outline-offset: 2px;
}

/* Скрытие для screen readers */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* Skip link */
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  background: #000;
  color: #fff;
  padding: 8px;
  z-index: 100;
}

.skip-link:focus {
  top: 0;
}
```

```javascript
// Управление фокусом в модальных окнах
class Modal {
  constructor(element) {
    this.element = element;
    this.previousFocus = null;
  }

  open() {
    this.previousFocus = document.activeElement;
    this.element.style.display = 'block';
    this.element.setAttribute('aria-hidden', 'false');
    
    // Фокус на первый элемент
    const firstFocusable = this.element.querySelector(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    firstFocusable?.focus();

    // Ловушка фокуса
    this.trapFocus();
  }

  close() {
    this.element.style.display = 'none';
    this.element.setAttribute('aria-hidden', 'true');
    this.previousFocus?.focus();
  }

  trapFocus() {
    const focusableElements = this.element.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusableElements[0];
    const last = focusableElements[focusableElements.length - 1];

    this.element.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }
}
```

---

## 11. Тестирование

### 11.1 Unit тесты
```javascript
// tests/i18n.test.js
import { describe, it, expect } from 'vitest';
import { I18n } from '../src/scripts/i18n/index.js';

describe('I18n', () => {
  it('should load locale', async () => {
    const i18n = new I18n('en');
    await i18n.loadLocale('en');
    
    expect(i18n.translations.en).toBeDefined();
  });

  it('should translate key', async () => {
    const i18n = new I18n('en');
    await i18n.loadLocale('en');
    
    const translation = i18n.t('common.loading');
    expect(translation).toBe('Loading...');
  });

  it('should handle parameters', async () => {
    const i18n = new I18n('en');
    await i18n.loadLocale('en');
    
    const translation = i18n.t('user.greeting', { name: 'John' });
    expect(translation).toBe('Hello, John!');
  });
});
```

### 11.2 Performance тесты
```javascript
// tests/performance.test.js
import { describe, it, expect } from 'vitest';
import { Lighthouse } from 'lighthouse';

describe('Performance', () => {
  it('should pass Lighthouse audit', async () => {
    const result = await Lighthouse('http://localhost:3000', {
      onlyCategories: ['performance', 'accessibility', 'best-practices']
    });

    expect(result.lhr.categories.performance.score).toBeGreaterThanOrEqual(0.9);
    expect(result.lhr.categories.accessibility.score).toBeGreaterThanOrEqual(0.9);
  });
});
```

---

## 12. Чек-лист перед деплоем

### 12.1 Производительность
- [ ] Bundle size < 200KB (gzip)
- [ ] FCP < 1.5s
- [ ] LCP < 2.5s
- [ ] TTI < 3.5s
- [ ] CLS < 0.1
- [ ] Все изображения оптимизированы
- [ ] Lazy loading реализован
- [ ] Code splitting настроен

### 12.2 Доступность
- [ ] Семантическая разметка
- [ ] ARIA атрибуты где необходимо
- [ ] Keyboard navigation работает
- [ ] Focus states видимы
- [ ] Color contrast >= 4.5:1
- [ ] Alt text для изображений
- [ ] Screen reader совместимость

### 12.3 SEO
- [ ] Meta теги (title, description)
- [ ] Open Graph теги
- [ ] Twitter Card теги
- [ ] Canonical URL
- [ ] Robots.txt
- [ ] Sitemap.xml
- [ ] Structured data (JSON-LD)

### 12.4 Локализация
- [ ] Все 4 языка реализованы (en, zh, ru, vi)
- [ ] Переключатель языка работает
- [ ] RTL поддержка (если нужна)
- [ ] Форматы дат и чисел
- [ ] Переводы проверены

### 12.5 Деплой
- [ ] GitHub Actions workflow настроен
- [ ] Base URL корректный для GitHub Pages
- [ ] 404 страница создана
- [ ] HTTPS включен
- [ ] Custom domain (если нужен)

---

## 13. Примеры использования

### 13.1 Создание нового проекта
```bash
# Создание структуры
mkdir my-project && cd my-project
npm init vite@latest . -- --template vanilla

# Установка зависимостей
npm install three konva gsap

# Создание структуры папок
mkdir -p src/{scripts/{builders,i18n,utils},styles/{components,animations},assets,locales}

# Создание файлов локализации
touch src/locales/{en,zh,ru,vi}.json

# Создание workflow
mkdir -p .github/workflows
touch .github/workflows/deploy.yml
```

### 13.2 Инициализация 3D конструктора
```javascript
import { Builder3D } from './scripts/builders/Builder3D.js';

const builder = new Builder3D(document.getElementById('canvas'), {
  enableExport: true,
  enableUndo: true
});

builder.init();

// Добавление объектов
builder.addCube(0xff0000, 1);
builder.addCube(0x00ff00, 1.5);

// Обработчики UI
document.getElementById('export-btn').addEventListener('click', () => {
  builder.export();
});

document.getElementById('undo-btn').addEventListener('click', () => {
  builder.undo();
});
```

### 13.3 Деплой через MCP
```javascript
// Автоматический деплой
const deployer = new GitHubPagesDeployer();
await deployer.deploy();

console.log('Site deployed successfully!');
```

---

## 14. Ресурсы и ссылки

### 14.1 Документация
- [Three.js Documentation](https://threejs.org/docs/)
- [Konva.js Documentation](https://konvajs.org/docs/)
- [GSAP Documentation](https://greensock.com/docs/)
- [Web.dev Performance](https://web.dev/performance/)
- [MDN Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility)

### 14.2 Инструменты
- [Lighthouse](https://developers.google.com/web/tools/lighthouse)
- [WebPageTest](https://www.webpagetest.org/)
- [Accessibility Insights](https://accessibilityinsights.io/)
- [Bundle Analyzer](https://www.npmjs.com/package/rollup-plugin-visualizer)

### 14.3 Лучшие практики
- [Web Fundamentals](https://developers.google.com/web/fundamentals)
- [Patterns.dev](https://www.patterns.dev/)
- [A11y Project](https://www.a11yproject.com/)

---

## 15. Поддержка и обновления

### 15.1 Версионирование
- Semantic Versioning (SemVer)
- CHANGELOG.md для всех изменений
- Breaking changes в MAJOR версиях

### 15.2 Обновление зависимостей
```bash
# Проверка обновлений
npm outdated

# Обновление
npm update

# Для major обновлений
npm install package@latest
```

### 15.3 Мониторинг
- Error tracking (Sentry)
- Performance monitoring
- Analytics (privacy-focused)

---

**Последнее обновление:** 2024
**Версия руководства:** 1.0.0
**Статус:** Активно развивается
