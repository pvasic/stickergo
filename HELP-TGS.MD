# HELP-TGS.MD - Полное руководство по экспорту анимаций в TGS формат (Telegram)

## Что такое TGS?

**TGS (Telegram Sticker)** - это формат анимированных стикеров Telegram, основанный на **Lottie** (Bodymovin JSON) с gzip сжатием.

**Структура TGS файла:**
```
TGS = Lottie JSON + GZIP compression + .tgs extension
```

---

## 1. Требования к TGS анимациям

```javascript
// utils/tgsRequirements.js
export const TGS_REQUIREMENTS = {
  // Размеры — ровно 512×512 (официальное требование)
  maxWidth: 512,
  maxHeight: 512,
  minSize: 32,
  
  // Длительность
  maxDuration: 3, // секунды
  fps: 60,        // официально: «All animations must run at 60 FPS»
  minFps: 30,     // диапазон, который допускают клиенты
  maxFps: 60,
  
  // Размер файла
  maxFileSize: 64 * 1024, // 64 KB
  
  // Ограничения
  maxLayers: 30,
  supportedShapes: ['path', 'rect', 'circle', 'ellipse', 'polygon'],
  
  // Запрещено (официальный список: core.telegram.org/animated_stickers)
  forbidden: [
    'raster images',
    'expressions',
    'text layers',
    '3d layers',
    'light layers',
    'camera layers',
    'track mattes',
    'masks with alpha',
    'auto-bezier keys',
    'layer effects',
    'solids',
    'merge paths',
    'star shapes',
    'gradient strokes',
    'repeaters',
    'time stretching',
    'time remapping',
    'auto-oriented layers'
  ]
};
```

### Что поддерживается:

✅ **Поддерживается:**
- Векторные фигуры (круги, прямоугольники, пути)
- Трансформации (позиция, масштаб, поворот)
- Анимации свойств (opacity, color, position)
- Keyframe анимации
- Градиенты

❌ **Не поддерживается:**
- Растровые изображения (PNG, JPG)
- 3D объекты (только 2D проекция)
- Текст (нужно конвертировать в пути)
- Сложные эффекты (blur, shadows)
- Expressions и скрипты
- Более 30 слоев

---

## 2. TGS Exporter (Lottie → TGS)

```javascript
// utils/tgsExporter.js
import pako from 'pako'; // gzip библиотека

export class TGSExporter {
  static async exportToTGS(animation, options = {}) {
    // Валидация
    this.validateAnimation(animation, options);
    
    // Конвертация в Lottie JSON
    const lottieData = await this.toLottieJSON(animation, options);
    
    // Сжатие в gzip
    const jsonString = JSON.stringify(lottieData);
    const compressed = pako.gzip(jsonString);
    
    // Создание Blob и скачивание
    const blob = new Blob([compressed], { type: 'application/x-tgs' });
    const timestamp = Date.now();
    
    this.downloadBlob(blob, `sticker_${timestamp}.tgs`);
    
    return blob;
  }

  static validateAnimation(animation, options) {
    const { width, height, duration, fps } = animation;
    
    if (width > TGS_REQUIREMENTS.maxWidth || height > TGS_REQUIREMENTS.maxHeight) {
      throw new Error(`Size must be <= ${TGS_REQUIREMENTS.maxWidth}x${TGS_REQUIREMENTS.maxHeight}`);
    }
    
    if (duration > TGS_REQUIREMENTS.maxDuration) {
      throw new Error(`Duration must be <= ${TGS_REQUIREMENTS.maxDuration} seconds`);
    }
    
    if (fps < TGS_REQUIREMENTS.minFps || fps > TGS_REQUIREMENTS.maxFps) {
      throw new Error(`FPS must be between ${TGS_REQUIREMENTS.minFps} and ${TGS_REQUIREMENTS.maxFps}`);
    }
  }

  static async toLottieJSON(animation, options) {
    // Конвертация из Canvas/Three.js/Konva в Lottie формат
    const layers = [];
    
    // Обработка каждого объекта анимации
    for (const obj of animation.objects) {
      const layer = this.objectToLottieLayer(obj, animation);
      layers.push(layer);
    }

    return {
      v: "5.7.4", // Lottie version
      fr: animation.fps, // frame rate
      ip: 0, // in point
      op: animation.totalFrames, // out point
      w: animation.width,
      h: animation.height,
      nm: animation.name || "Animation",
      ddd: 0, // 3d flag
      assets: [],
      layers: layers
    };
  }

  static objectToLottieLayer(object, animation) {
    const baseLayer = {
      ddd: 0,
      ind: object.id,
      ty: 4, // shape layer
      nm: object.name || `Layer ${object.id}`,
      sr: 1,
      ks: {
        o: { a: 0, k: 100 }, // opacity
        r: this.convertRotation(object.rotation),
        p: this.convertPosition(object.position),
        a: this.convertAnchor(object.anchor),
        s: this.convertScale(object.scale)
      },
      ao: 0,
      shapes: this.convertShapes(object.shapes),
      ip: 0,
      op: animation.totalFrames,
      st: 0,
      bm: 0
    };

    return baseLayer;
  }

  static convertPosition(position) {
    // Конвертация keyframes в Lottie формат
    if (Array.isArray(position) && position.length > 0) {
      return {
        a: 1, // animated
        k: position.map(frame => ({
          t: frame.time,
          s: [frame.x, frame.y, 0],
          i: { x: 0.5, y: 0.5 },
          o: { x: 0.5, y: 0.5 }
        }))
      };
    }
    
    return {
      a: 0, // static
      k: [position.x || 0, position.y || 0, 0]
    };
  }

  static convertRotation(rotation) {
    if (typeof rotation === 'number') {
      return { a: 0, k: rotation };
    }
    
    return {
      a: 1,
      k: rotation.map(frame => ({
        t: frame.time,
        s: [frame.value],
        i: { x: 0.5, y: 0.5 },
        o: { x: 0.5, y: 0.5 }
      }))
    };
  }

  static convertScale(scale) {
    if (typeof scale === 'object' && !Array.isArray(scale)) {
      return { a: 0, k: [scale.x * 100, scale.y * 100, 100] };
    }
    
    return { a: 0, k: [100, 100, 100] };
  }

  static convertAnchor(anchor) {
    return { a: 0, k: [anchor?.x || 0, anchor?.y || 0, 0] };
  }

  static convertShapes(shapes) {
    return shapes.map(shape => {
      switch (shape.type) {
        case 'rect':
          return this.createRectShape(shape);
        case 'circle':
          return this.createCircleShape(shape);
        case 'path':
          return this.createPathShape(shape);
        default:
          return null;
      }
    }).filter(Boolean);
  }

  static createRectShape(shape) {
    return {
      ty: "rc", // rectangle
      d: 1,
      nm: "Rectangle",
      p: { a: 0, k: [shape.x || 0, shape.y || 0] },
      s: { a: 0, k: [shape.width, shape.height] },
      r: { a: 0, k: shape.cornerRadius || 0 }
    };
  }

  static createCircleShape(shape) {
    return {
      ty: "el", // ellipse
      d: 1,
      nm: "Ellipse",
      p: { a: 0, k: [shape.x || 0, shape.y || 0] },
      s: { a: 0, k: [shape.radius * 2, shape.radius * 2] }
    };
  }

  static createPathShape(shape) {
    return {
      ty: "sh", // shape path
      d: 1,
      nm: "Path",
      ks: {
        a: 0,
        k: {
          i: shape.inPoints || [],
          o: shape.outPoints || [],
          v: shape.vertices || [],
          c: shape.closed || false
        }
      }
    };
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
}
```

---

## 3. Konva → TGS конвертер

```javascript
// builders/KonvaTGSExporter.js
import { TGSExporter } from '../utils/tgsExporter.js';

export class KonvaTGSExporter extends TGSExporter {
  static async exportStageToTGS(stage, options = {}) {
    const animation = {
      width: stage.width(),
      height: stage.height(),
      fps: 30,
      duration: 3,
      totalFrames: 90,
      name: 'Konva Animation',
      objects: []
    };

    // Конвертация Konva объектов
    stage.getChildren().forEach((layer, index) => {
      layer.getChildren().forEach((node) => {
        const obj = this.konvaNodeToAnimationObject(node);
        animation.objects.push(obj);
      });
    });

    return this.exportToTGS(animation, options);
  }

  static konvaNodeToAnimationObject(node) {
    const base = {
      id: node.id() || Math.random(),
      name: node.name() || node.getClassName(),
      position: { x: node.x(), y: node.y() },
      rotation: node.rotation(),
      scale: { x: node.scaleX(), y: node.scaleY() },
      anchor: { x: node.offsetX(), y: node.offsetY() },
      shapes: []
    };

    switch (node.getClassName()) {
      case 'Rect':
        base.shapes.push({
          type: 'rect',
          x: 0,
          y: 0,
          width: node.width(),
          height: node.height(),
          cornerRadius: node.cornerRadius() || 0
        });
        break;
        
      case 'Circle':
        base.shapes.push({
          type: 'circle',
          x: 0,
          y: 0,
          radius: node.radius()
        });
        break;
        
      case 'Line':
        base.shapes.push({
          type: 'path',
          vertices: this.extractLineVertices(node.points()),
          closed: node.closed()
        });
        break;
    }

    // Добавление fill и stroke
    if (node.fill()) {
      base.fill = this.colorToLottie(node.fill());
    }
    if (node.stroke()) {
      base.stroke = {
        color: this.colorToLottie(node.stroke()),
        width: node.strokeWidth() || 1
      };
    }

    return base;
  }

  static extractLineVertices(points) {
    const vertices = [];
    for (let i = 0; i < points.length; i += 2) {
      vertices.push([points[i], points[i + 1]]);
    }
    return vertices;
  }

  static colorToLottie(color) {
    // Конвертация цвета в Lottie формат [r, g, b, a] (0-1)
    // Упрощенная версия, нужна полная реализация
    return [1, 0, 0, 1]; // красный
  }
}
```

---

## 4. Three.js → TGS конвертер (для простых 2D проекций)

```javascript
// builders/ThreeTGSExporter.js
import { TGSExporter } from '../utils/tgsExporter.js';

export class ThreeTGSExporter extends TGSExporter {
  static async exportSceneToTGS(scene, camera, options = {}) {
    const animation = {
      width: 512,
      height: 512,
      fps: 30,
      duration: 3,
      totalFrames: 90,
      name: '3D Animation',
      objects: []
    };

    // Конвертация Three.js объектов в 2D проекцию
    scene.traverse((object) => {
      if (object.isMesh) {
        const obj = this.meshToAnimationObject(object, camera);
        animation.objects.push(obj);
      }
    });

    return this.exportToTGS(animation, options);
  }

  static meshToAnimationObject(mesh, camera) {
    // Проекция 3D координат в 2D
    const position = mesh.position.clone();
    position.project(camera);
    
    return {
      id: mesh.id,
      name: mesh.name || `Mesh_${mesh.id}`,
      position: {
        x: (position.x + 1) * 256, // конвертация в пиксели
        y: (-position.y + 1) * 256
      },
      rotation: mesh.rotation.z * (180 / Math.PI),
      scale: { x: mesh.scale.x, y: mesh.scale.y },
      anchor: { x: 0, y: 0 },
      shapes: this.geometryToShapes(mesh.geometry)
    };
  }

  static geometryToShapes(geometry) {
    // Упрощенная конвертация геометрии в 2D shape
    const shapes = [];
    
    if (geometry.type === 'BoxGeometry' || geometry.type === 'BoxBufferGeometry') {
      shapes.push({
        type: 'rect',
        x: 0,
        y: 0,
        width: 50,
        height: 50
      });
    } else if (geometry.type === 'SphereGeometry' || geometry.type === 'SphereBufferGeometry') {
      shapes.push({
        type: 'circle',
        x: 0,
        y: 0,
        radius: 25
      });
    }
    
    return shapes;
  }
}
```

---

## 5. Использование TGS экспорта

```javascript
// Пример использования
import { KonvaTGSExporter } from './builders/KonvaTGSExporter.js';

// Создание анимации в Konva
const stage = new Konva.Stage({
  container: 'canvas-container',
  width: 512,
  height: 512
});

const layer = new Konva.Layer();
stage.add(layer);

// Добавление объектов
const circle = new Konva.Circle({
  x: 256,
  y: 256,
  radius: 50,
  fill: 'red',
  stroke: 'black',
  strokeWidth: 4
});

layer.add(circle);

// Анимация
const anim = new Konva.Animation((frame) => {
  circle.x(256 + Math.sin(frame.time / 500) * 100);
  circle.y(256 + Math.cos(frame.time / 500) * 100);
}, layer);

anim.start();

// Экспорт в TGS через 3 секунды
setTimeout(async () => {
  anim.stop();
  await KonvaTGSExporter.exportStageToTGS(stage, {
    name: 'My Sticker'
  });
  console.log('TGS exported!');
}, 3000);
```

---

## 6. Валидация TGS файла

```javascript
// utils/tgsValidator.js
import pako from 'pako';

export class TGSValidator {
  static async validate(file) {
    const errors = [];
    const warnings = [];

    // Проверка размера файла
    if (file.size > TGS_REQUIREMENTS.maxFileSize) {
      errors.push(`File size ${file.size} exceeds maximum ${TGS_REQUIREMENTS.maxFileSize} bytes`);
    }

    // Чтение и декомпрессия
    try {
      const arrayBuffer = await file.arrayBuffer();
      const jsonString = pako.ungzip(arrayBuffer, { to: 'string' });
      const lottieData = JSON.parse(jsonString);

      // Проверка структуры Lottie
      if (!lottieData.v) errors.push('Missing Lottie version');
      if (!lottieData.fr) errors.push('Missing frame rate');
      if (!lottieData.layers || !Array.isArray(lottieData.layers)) {
        errors.push('Missing or invalid layers');
      }

      // Проверка размеров
      if (lottieData.w > TGS_REQUIREMENTS.maxWidth) {
        errors.push(`Width ${lottieData.w} exceeds maximum ${TGS_REQUIREMENTS.maxWidth}`);
      }
      if (lottieData.h > TGS_REQUIREMENTS.maxHeight) {
        errors.push(`Height ${lottieData.h} exceeds maximum ${TGS_REQUIREMENTS.maxHeight}`);
      }

      // Проверка длительности
      const duration = (lottieData.op - lottieData.ip) / lottieData.fr;
      if (duration > TGS_REQUIREMENTS.maxDuration) {
        errors.push(`Duration ${duration}s exceeds maximum ${TGS_REQUIREMENTS.maxDuration}s`);
      }

      // Проверка количества слоев
      if (lottieData.layers.length > TGS_REQUIREMENTS.maxLayers) {
        warnings.push(`Layer count ${lottieData.layers.length} exceeds recommended ${TGS_REQUIREMENTS.maxLayers}`);
      }

      // Проверка запрещенных элементов
      this.checkForbiddenElements(lottieData, errors);

    } catch (e) {
      errors.push(`Failed to parse TGS file: ${e.message}`);
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }

  static checkForbiddenElements(lottieData, errors) {
    const jsonStr = JSON.stringify(lottieData);
    
    TGS_REQUIREMENTS.forbidden.forEach(item => {
      if (jsonStr.includes(item)) {
        errors.push(`Contains forbidden element: ${item}`);
      }
    });
  }
}
```

---

## 7. Предварительный просмотр TGS

```html
<!-- components/tgs-preview.html -->
<div class="tgs-preview">
  <div id="lottie-preview" style="width: 512px; height: 512px;"></div>
  <div class="preview-controls">
    <button id="play-btn">Play</button>
    <button id="pause-btn">Pause</button>
    <button id="validate-btn">Validate</button>
    <span id="validation-status"></span>
  </div>
</div>

<script type="module">
import lottie from 'lottie-web';
import { TGSValidator } from './utils/tgsValidator.js';

let animation = null;

document.getElementById('play-btn').addEventListener('click', () => {
  animation?.play();
});

document.getElementById('pause-btn').addEventListener('click', () => {
  animation?.pause();
});

document.getElementById('validate-btn').addEventListener('click', async () => {
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = '.tgs';
  
  fileInput.onchange = async (e) => {
    const file = e.target.files[0];
    const result = await TGSValidator.validate(file);
    
    const status = document.getElementById('validation-status');
    if (result.valid) {
      status.textContent = '✓ Valid TGS file';
      status.style.color = 'green';
      
      // Предварительный просмотр
      const arrayBuffer = await file.arrayBuffer();
      const decoder = new TextDecoder();
      const jsonString = pako.ungzip(arrayBuffer, { to: 'string' });
      const lottieData = JSON.parse(jsonString);
      
      if (animation) animation.destroy();
      animation = lottie.loadAnimation({
        container: document.getElementById('lottie-preview'),
        renderer: 'svg',
        loop: true,
        autoplay: true,
        animationData: lottieData
      });
    } else {
      status.textContent = `✗ Invalid: ${result.errors.join(', ')}`;
      status.style.color = 'red';
    }
  };
  
  fileInput.click();
});
</script>
```

---

## 8. Пошаговый процесс создания TGS стикера

### Шаг 1: Создание анимации

```javascript
import Konva from 'konva';

const stage = new Konva.Stage({
  container: 'canvas',
  width: 512,
  height: 512
});

const layer = new Konva.Layer();
stage.add(layer);

// Добавление объектов
const circle = new Konva.Circle({
  x: 256,
  y: 256,
  radius: 50,
  fill: 'red'
});
layer.add(circle);

// Создание анимации
const anim = new Konva.Animation((frame) => {
  circle.x(256 + Math.sin(frame.time / 500) * 100);
  circle.y(256 + Math.cos(frame.time / 500) * 100);
}, layer);
anim.start();
```

### Шаг 2: Экспорт в TGS

```javascript
// Экспорт через 3 секунды
setTimeout(async () => {
  anim.stop();
  
  // Конвертация и сохранение
  const tgsBlob = await KonvaTGSExporter.exportStageToTGS(stage);
  
  // Скачивание файла
  const url = URL.createObjectURL(tgsBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'animated_sticker.tgs';
  a.click();
}, 3000);
```

### Шаг 3: Загрузка в Telegram

1. Откройте @Stickers bot в Telegram
2. Отправьте `/newpack` для создания нового пака
3. Выберите "Animated"
4. Загрузите `.tgs` файл
5. Добавьте эмодзи
6. Опубликуйте пак!

---

## 9. Инструменты для работы с TGS

### Библиотеки:

1. **Lottie Web** - рендеринг Lottie анимаций
   ```bash
   npm install lottie-web
   ```

2. **Pako** - GZIP сжатие в браузере
   ```bash
   npm install pako
   ```

3. **Konva.js** - создание 2D анимаций
   ```bash
   npm install konva
   ```

4. **Three.js** - 3D анимации (с проекцией в 2D)
   ```bash
   npm install three
   ```

### Альтернативные инструменты:

- **Bodymovin** - плагин для After Effects для экспорта в Lottie
- **LottieFiles** - онлайн редактор Lottie анимаций
- **Telegram Sticker Bot** - официальный бот для загрузки стикеров

---

## 10. Примеры использования

### Пример 1: Простая анимация с вращением

```javascript
const rect = new Konva.Rect({
  x: 200,
  y: 200,
  width: 100,
  height: 100,
  fill: 'blue',
  offsetX: 50,
  offsetY: 50
});

const anim = new Konva.Animation((frame) => {
  rect.rotation(frame.time / 10);
}, layer);

anim.start();
```

### Пример 2: Анимация с изменением масштаба

```javascript
const circle = new Konva.Circle({
  x: 256,
  y: 256,
  radius: 50,
  fill: 'green'
});

const anim = new Konva.Animation((frame) => {
  const scale = 1 + Math.sin(frame.time / 500) * 0.5;
  circle.scaleX(scale);
  circle.scaleY(scale);
}, layer);

anim.start();
```

### Пример 3: Анимация с изменением цвета

```javascript
const rect = new Konva.Rect({
  x: 156,
  y: 206,
  width: 200,
  height: 100,
  fill: 'red'
});

const anim = new Konva.Animation((frame) => {
  const hue = (frame.time / 50) % 360;
  rect.fill(`hsl(${hue}, 100%, 50%)`);
}, layer);

anim.start();
```

---

## 11. Оптимизация TGS файлов

### Советы по уменьшению размера:

1. **Используйте простые формы** - круги, прямоугольники вместо сложных путей
2. **Минимизируйте количество слоев** - максимум 30 слоев
3. **Оптимизируйте keyframes** - используйте меньше промежуточных кадров
4. **Избегайте сложных градиентов** - простые цвета лучше сжимаются
5. **Сократите длительность** - 1-2 секунды часто достаточно

### Проверка размера:

```javascript
const blob = await KonvaTGSExporter.exportStageToTGS(stage);
console.log(`TGS file size: ${(blob.size / 1024).toFixed(2)} KB`);

if (blob.size > 64 * 1024) {
  console.warn('Warning: File exceeds 64KB limit!');
}
```

---

## 12. Отладка и troubleshooting

### Частые проблемы:

**Проблема:** Файл не загружается в Telegram
**Решение:** Проверьте размер файла (должен быть < 64KB)

**Проблема:** Анимация не воспроизводится
**Решение:** Убедитесь, что FPS = 60 (официальное требование; клиенты допускают 30-60), длительность < 3 секунды

**Проблема:** Цвета отображаются неправильно
**Решение:** Проверьте конвертацию цветов в формат Lottie [r, g, b, a] (0-1)

**Проблема:** Слишком большой размер файла
**Решение:** Упростите анимацию, уменьшите количество слоев

---

## 13. Ресурсы и ссылки

### Документация:

- [Lottie Documentation](https://airbnb.io/lottie/)
- [Telegram Animated Stickers](https://core.telegram.org/animated_stickers)
- [Konva.js Documentation](https://konvajs.org/docs/)
- [Three.js Documentation](https://threejs.org/docs/)

### Инструменты:

- [LottieFiles](https://lottiefiles.com/) - онлайн редактор
- [Lottie Web Player](https://lottiefiles.com/web-player) - предпросмотр
- [Telegram Sticker Bot](https://t.me/Stickers) - официальный бот

### Примеры:

- [Lottie Examples](https://lottiefiles.com/featured)
- [Telegram Sticker Examples](https://telegram.org/blog/animated-stickers)

---

**Версия:** 1.0.0  
**Последнее обновление:** 2024  
**Статус:** Активно развивается
