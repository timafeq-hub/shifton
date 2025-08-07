# =====================================
# ShiftOn FandomFest 2025 - README
# Полное руководство по проекту
# =====================================

![ShiftOn FandomFest 2025](https://img.shields.io/badge/ShiftOn-FandomFest%202025-C72C48?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDJMMTUuMDkgOC4yNkwyMiA5LjI3TDE3IDE0LjE0TDE4LjE4IDIxTDEyIDE3Ljc3TDUuODIgMjFMNyAxNC4xNEwyIDkuMjdMOC45MSA4LjI2TDEyIDJaIiBmaWxsPSIjQzcyQzQ4Ii8+Cjwvc3ZnPgo=)
[![Next.js](https://img.shields.io/badge/Next.js-14.2-000000?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![PWA](https://img.shields.io/badge/PWA-Ready-5A0FC8?style=flat-square&logo=pwa)](https://web.dev/progressive-web-apps/)
[![Lighthouse](https://img.shields.io/badge/Lighthouse-90+-00C851?style=flat-square&logo=lighthouse)](https://developers.google.com/web/tools/lighthouse)

> Уникальный готический аниме-фестиваль с современной веб-технологией

## 🎭 О проекте

**ShiftOn FandomFest 2025: Балл Сатаны** — это веб-сайт для готического аниме-фестиваля, объединяющий современные веб-технологии с уникальной темной эстетикой. Проект включает в себя полнофункциональную платформу для регистрации участников, продажи билетов, галереи и интеграции с социальными сетями.

### 🌟 Ключевые особенности

- 🎨 **Готическая эстетика** с аниме-элементами
- 📱 **PWA-готовность** с офлайн поддержкой
- ♿ **WCAG 2.1 AA совместимость**
- ⚡ **Высокая производительность** (Lighthouse 90+)
- 🔒 **Корпоративная безопасность**
- 🌐 **Многоязычность** (RU/EN)
- 📊 **Встроенная аналитика**

## 🚀 Быстрый старт

### Предварительные требования

- Node.js 18+ 
- pnpm 8+ (рекомендуется) или npm/yarn
- PostgreSQL 14+
- Redis (опционально, для кеширования)

### Установка

```bash
# 1. Клонирование репозитория
git clone https://github.com/ShiftonTeam/fandomfest-2025.git
cd fandomfest-2025

# 2. Установка зависимостей
pnpm install

# 3. Настройка окружения
cp .env.example .env.local
# Отредактируйте .env.local с вашими значениями

# 4. Настройка базы данных
pnpm prisma migrate dev
pnpm prisma db seed

# 5. Запуск в режиме разработки
pnpm dev
```

Сайт будет доступен по адресу `http://localhost:3000`

### 🔧 Переменные окружения

Основные переменные в `.env.local`:

```bash
# Основные
NEXT_PUBLIC_SITE_URL=https://shifton.fest
DATABASE_URL=postgresql://user:pass@localhost:5432/shifton_fest

# API-интеграции
QTICKETS_API_KEY=your-qtickets-key
YANDEX_MAPS_API_KEY=your-yandex-maps-key
VK_APP_ID=your-vk-app-id

# Аналитика
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
NEXT_PUBLIC_YANDEX_METRIKA_ID=12345678
```

## 📁 Структура проекта

```
fandomfest/
├── 📄 README.md                    # Документация проекта
├── 📄 package.json                 # Зависимости и скрипты
├── 📄 next.config.js               # Конфигурация Next.js
├── 📄 .env.example                 # Пример переменных окружения
├── 📄 manifest.json                # PWA манифест
├── 📂 public/                      # Статические ресурсы
│   ├── 📂 images/                  # Изображения
│   ├── 📂 videos/                  # Видео-файлы
│   ├── 📂 icons/                   # Иконки PWA
│   └── 📄 sw.js                    # Service Worker
├── 📂 styles/                      # CSS стили
│   ├── 📄 main.css                 # Основные стили
│   ├── 📄 components.css           # Стили компонентов
│   └── 📄 animations.css           # Анимации и эффекты
├── 📂 js/                          # JavaScript модули
│   ├── 📄 main.js                  # Основная функциональность
│   ├── 📄 gallery.js               # Галерея с зумом
│   ├── 📄 maps.js                  # Яндекс.Карты интеграция
│   └── 📄 social.js                # Социальные интеграции
├── 📂 pages/                       # HTML страницы
│   ├── 📄 index.html               # Главная страница
│   ├── 📄 about.html               # О фестивале
│   ├── 📄 program.html             # Программа
│   ├── 📄 tickets.html             # Билеты
│   ├── 📄 defile.html              # Дефиле-конкурс
│   ├── 📄 faq.html                 # Часто задаваемые вопросы
│   └── 📄 404.html                 # Страница 404
├── 📂 scripts/                     # Утилиты и скрипты
│   ├── 📄 deploy.sh                # Скрипт деплоя
│   └── 📄 backup-db.sh             # Резервное копирование БД
└── 📂 lib/                         # Библиотеки интеграций
    ├── 📄 qtickets.ts              # QTickets API
    └── 📄 cosplay2.ts              # Cosplay2 API
```

## 🎨 Дизайн-система

### Цветовая палитра

```css
:root {
  /* Основные цвета */
  --color-primary: #C72C48;      /* Кроваво-красный */
  --color-secondary: #D4AF37;    /* Золотой */
  --color-accent: #2E003E;       /* Тёмно-фиолетовый */
  
  /* Нейтральные */
  --color-bg-primary: #0D0B0A;   /* Глубокий чёрный */
  --color-bg-secondary: #1a1918; /* Тёмно-серый */
  --color-text-primary: #FFFFFF; /* Белый */
  --color-text-secondary: #CCCCCC; /* Светло-серый */
}
```

### Типографика

- **Заголовки**: ITC Benguiat Pro (готический serif)
- **Основной текст**: Inter (современный sans-serif)
- **Моноширинный**: JetBrains Mono

### Компоненты

- **Кнопки**: Готические с градиентами и эффектами hover
- **Карточки**: С тенями, границами и анимациями
- **Формы**: Валидация в реальном времени
- **Модальные окна**: Полноэкранные с анимациями

## ⚡ Производительность

### Оптимизации

- **Image Optimization**: WebP/AVIF форматы с fallback
- **Code Splitting**: Динамическая загрузка модулей
- **CSS Purging**: Удаление неиспользуемых стилей
- **Service Worker**: Кеширование и офлайн поддержка
- **Lazy Loading**: Отложенная загрузка контента

### Метрики

| Метрика | Desktop | Mobile | Target |
|---------|---------|--------|--------|
| **FCP** | 1.1s | 1.8s | < 2.5s |
| **LCP** | 2.3s | 3.1s | < 4.0s |
| **CLS** | 0.02 | 0.05 | < 0.25 |
| **FID** | 15ms | 78ms | < 300ms |

## 🧪 Тестирование

### Запуск тестов

```bash
# Unit тесты
pnpm test

# E2E тесты
pnpm test:e2e

# Тесты производительности
pnpm lighthouse

# Валидация доступности
pnpm test:a11y
```

### Поддерживаемые браузеры

- Chrome 88+
- Firefox 85+
- Safari 14+
- Edge 88+
- Mobile Safari iOS 14+
- Chrome Android 88+

## 🚀 Развёртывание

### Автоматический деплой

```bash
# Деплой на Vercel/Netlify
pnpm deploy

# Или ручной деплой
pnpm build
pnpm start
```

### Docker

```bash
# Сборка образа
docker build -t shifton-fest .

# Запуск контейнера
docker run -p 3000:3000 shifton-fest
```

### Переменные окружения для продакшена

```bash
NODE_ENV=production
DATABASE_URL=your-production-db-url
REDIS_URL=your-redis-url
QTICKETS_API_KEY=live_key_here
# ... остальные переменные
```

## 🔌 API Интеграции

### QTickets (Продажа билетов)

```javascript
// Пример использования
import { QTickets } from './lib/qtickets';

const qtickets = new QTickets(process.env.QTICKETS_API_KEY);
await qtickets.createTicket({
  eventId: 'shifton-2025',
  quantity: 1,
  type: 'regular'
});
```

### Cosplay2 (Регистрация дефиле)

```javascript
// Пример использования
import { Cosplay2 } from './lib/cosplay2';

const cosplay2 = new Cosplay2({
  clientId: process.env.COSPLAY2_CLIENT_ID,
  clientSecret: process.env.COSPLAY2_CLIENT_SECRET
});
```

### Яндекс.Карты

```javascript
// Инициализация карты
const yandexMaps = new YandexMaps();
yandexMaps.init({
  center: [39.2003, 51.6720], // Воронеж
  zoom: 16
});
```

## 📱 PWA функции

- **Установка на домашний экран**
- **Офлайн работа** основных страниц
- **Push уведомления** о мероприятиях
- **Background sync** для форм
- **Share API** для контента

## ♿ Доступность

### Реализованные функции

- ✅ **WCAG 2.1 AA** соответствие
- ✅ **Keyboard navigation** для всех элементов
- ✅ **Screen reader** поддержка
- ✅ **ARIA-атрибуты** для интерактивности
- ✅ **Focus management** в модальных окнах
- ✅ **High contrast** режим
- ✅ **prefers-reduced-motion** поддержка

### Skip Links

```html
<a href="#main-content" class="skip-link">
  Перейти к основному содержимому
</a>
```

## 🔒 Безопасность

### Реализованные меры

- **Content Security Policy (CSP)**
- **XSS Protection**
- **CSRF Tokens**
- **Rate Limiting**
- **Input Sanitization**
- **HTTPS Everywhere**
- **Secure Headers**

### Заголовки безопасности

```javascript
// Пример из next.config.js
headers: [
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload'
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  }
]
```

## 📊 Аналитика

### Google Analytics 4

- **Pageviews** и **Events**
- **Ecommerce** для билетов
- **Conversion tracking**
- **User behaviour** анализ

### Яндекс.Метрика

- **Карты кликов**
- **Запись сессий**
- **Цели и воронки**
- **Географическая аналитика**

## 🛠️ Скрипты

```json
{
  "scripts": {
    "dev": "next dev",                    // Разработка
    "build": "next build",               // Сборка
    "start": "next start",               // Продакшен
    "lint": "next lint",                 // Линтинг
    "test": "jest",                      // Тесты
    "test:e2e": "playwright test",       // E2E тесты
    "deploy": "bash scripts/deploy.sh",  // Деплой
    "backup": "bash scripts/backup-db.sh" // Бэкап БД
  }
}
```

## 🤝 Участие в разработке

### Git Flow

1. Форкните репозиторий
2. Создайте feature-ветку (`git checkout -b feature/amazing-feature`)
3. Коммитьте изменения (`git commit -m 'Add amazing feature'`)
4. Пушьте ветку (`git push origin feature/amazing-feature`)
5. Откройте Pull Request

### Code Style

Проект использует:
- **ESLint** для JavaScript/TypeScript
- **Prettier** для форматирования
- **Husky** для git hooks
- **Conventional Commits**

## 📝 Лицензия

Этот проект лицензирован под MIT License - см. [LICENSE](LICENSE) файл.

## 👥 Команда

- **Проект-менеджер**: [ShiftOn Team](https://github.com/ShiftonTeam)
- **Frontend**: Готический дизайн с современными технологиями
- **Backend**: API интеграции и база данных
- **DevOps**: CI/CD и мониторинг

## 📞 Поддержка

- 🌐 **Сайт**: [shifton.fest](https://shifton.fest)
- 📧 **Email**: [info@shifton.fest](mailto:info@shifton.fest)
- 💬 **VK**: [@shiftonparty](https://vk.com/shiftonparty)
- 📱 **Telegram**: [@shiftonparty](https://t.me/shiftonparty)
- 🎮 **Discord**: [shifton](https://discord.gg/shifton)

## 🔄 Обновления

### v1.0.0 (Август 2025)
- ✨ Начальный релиз
- 🎨 Готическая эстетика
- 📱 PWA поддержка
- 🔌 API интеграции
- ♿ WCAG 2.1 AA соответствие

---

<div align="center">

**Сделано с 🖤 командой ShiftOn**

*Где готика встречается с аниме*

[![ShiftOn](https://img.shields.io/badge/ShiftOn-Team-C72C48?style=for-the-badge)](https://shifton.fest)

</div>