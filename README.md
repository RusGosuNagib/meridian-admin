# Meridian Admin

**Чистый корпоративный шаблон админки** на vanilla HTML / CSS / JS: без React, без сборщика, без CSS-фреймворков и без внешних запросов. Светлая и тёмная темы, 27 готовых страниц, общий каркас и компонентная база.

**Live demo:** https://rusgosunagib.github.io/meridian-admin/

Вдохновлён классическими корпоративными админками (в духе AdminLTE), но собран с нуля: белые поверхности, спокойный синий акцент, прямые углы, системный шрифт и никаких неоновых эффектов.

## Скриншоты

[![Dashboard](docs/screenshots/dashboard.jpg)](docs/screenshots/dashboard.jpg)
[![Dashboard dark](docs/screenshots/dashboard-dark.jpg)](docs/screenshots/dashboard-dark.jpg)

[![Tables](docs/screenshots/tables.jpg)](docs/screenshots/tables.jpg)
[![Users](docs/screenshots/users.jpg)](docs/screenshots/users.jpg)

[![Calendar](docs/screenshots/calendar.jpg)](docs/screenshots/calendar.jpg)
[![Mail](docs/screenshots/mail.jpg)](docs/screenshots/mail.jpg)

[![Task board](docs/screenshots/board.jpg)](docs/screenshots/board.jpg)
[![Files](docs/screenshots/files.jpg)](docs/screenshots/files.jpg)

[![Components](docs/screenshots/components.jpg)](docs/screenshots/components.jpg)
[![Forms](docs/screenshots/forms.jpg)](docs/screenshots/forms.jpg)

[![Login](docs/screenshots/login.jpg)](docs/screenshots/login.jpg)
[![Invoice](docs/screenshots/invoice.jpg)](docs/screenshots/invoice.jpg)

[![Invoices](docs/screenshots/invoices.jpg)](docs/screenshots/invoices.jpg)
[![User details](docs/screenshots/user.jpg)](docs/screenshots/user.jpg)

[![Settings dark](docs/screenshots/settings-dark.jpg)](docs/screenshots/settings-dark.jpg)
[![Activity](docs/screenshots/activity.jpg)](docs/screenshots/activity.jpg)

[![Notifications](docs/screenshots/notifications.jpg)](docs/screenshots/notifications.jpg)
[![Mobile dashboard](docs/screenshots/dashboard-mobile.jpg)](docs/screenshots/dashboard-mobile.jpg)

## Быстрый старт

Просто откройте `index.html` в браузере — навигация, темы и демо-данные работают по `file://`.

Либо запустите локальный сервер:

```bash
npm run serve
# http://127.0.0.1:4173
```

Проверка локальных ссылок, дублей `id` и имён иконок:

```bash
npm run check
```

## Страницы

| Файл | Назначение |
| --- | --- |
| `index.html` | Dashboard: KPI, график выручки, источники трафика, заказы, цели, активность |
| `tables.html` | Таблица: поиск, фильтры, сортировка, пагинация, выбор строк |
| `charts.html` | Графики: line, bar, donut, sparklines, прогресс |
| `forms.html` | Формы: input/select/textarea, switch, валидация, upload |
| `components.html` | UI-kit: кнопки, бейджи, алерты, табы, аккордеон, модалки, тосты |
| `users.html` / `user.html` | Пользователи и карточка пользователя |
| `invoices.html` / `invoice.html` | Список счетов и печатный счёт |
| `calendar.html` | Календарь на месяц + ближайшие события |
| `mail.html` | Трёхпанельная почта: папки, список, чтение, compose |
| `board.html` | Kanban с drag & drop |
| `files.html` | Файлы: папки, поиск, загрузка, занятое место |
| `profile.html` | Профиль: bio, навыки, сессии, активность |
| `settings.html` | Настройки: профиль, безопасность, уведомления, тема, API-ключи |
| `activity.html` | Журнал аудита с фильтрами |
| `notifications.html` | Центр уведомлений: unread/read, mark all |
| `login.html`, `register.html`, `forgot.html`, `reset.html`, `lock.html` | Auth-набор |
| `blank.html` | Пустая страница-заготовка |
| `404.html`, `500.html`, `offline.html` | Служебные страницы |
| `pages.html` | Индекс всех страниц |

## Структура

```
.
├── *.html                     # страницы
├── assets/
│   ├── css/
│   │   ├── tokens.css         # цвета, типографика, отступы, тени (light/dark)
│   │   ├── base.css           # reset, типографика, утилиты, сетка
│   │   ├── layout.css         # sidebar, topbar, content, responsive
│   │   ├── components.css     # кнопки, карточки, таблицы, формы, модалки
│   │   └── pages.css          # стили конкретных страниц, auth, print
│   ├── js/
│   │   ├── theme.js           # тема до первой отрисовки (без мигания)
│   │   ├── icons.js           # инлайн SVG-иконки
│   │   ├── data.js            # демо-данные и форматирование
│   │   ├── shell.js           # общие sidebar и topbar
│   │   └── app.js             # поведение и рендер страниц
│   └── img/favicon.svg
├── scripts/serve.mjs          # локальный сервер без зависимостей
├── scripts/check.mjs          # проверка ссылок, id и иконок
├── docs/screenshots/          # JPG для README
├── _headers                   # security headers для Netlify/Cloudflare Pages
├── vercel.json                # security headers для Vercel
├── .nojekyll                  # GitHub Pages без Jekyll
├── manifest.webmanifest       # PWA-манифест
├── brand.json                 # название, цвета, ссылки
├── package.json
└── README.md
```

## Темы

Тема применяется до первой отрисовки (`theme.js` в `<head>`), поэтому нет вспышки светлого экрана при загрузке. Режимы:

- `light` — светлая;
- `dark` — тёмная;
- `system` — следует настройке ОС.

Переключатель — кнопка солнца/луны в topbar и раздел **Settings → Appearance**. Выбор сохраняется в `localStorage` (`meridian.theme`).

Все цвета — CSS-переменные в `assets/css/tokens.css`:

```css
:root {
  --primary: #2563eb;
  --bg: #f3f5f8;
  --surface: #ffffff;
  --text: #1b2430;
  --border: #dfe4ea;
}

:root[data-theme="dark"] {
  --primary: #4f8cff;
  --bg: #0e1319;
  --surface: #161c24;
  --text: #e7edf4;
  --border: #2a3440;
}
```

Чтобы сменить акцент, поменяйте `--primary`, `--primary-hover`, `--primary-soft` и `--primary-text` в обеих темах.

## Каркас

Каждая внутренняя страница содержит только свой контент:

```html
<body data-page="dashboard">
  <div class="app">
    <aside class="sidebar" id="sidebar"></aside>
    <div class="app__main">
      <header class="topbar" id="topbar"></header>
      <main class="content">…</main>
      <footer class="footer">…</footer>
    </div>
  </div>
</body>
```

`shell.js` сам рисует навигацию и topbar по `data-page`, поэтому меню правится в одном месте. Активный пункт подсвечивается автоматически, `user.html` и `invoice.html` подсвечивают разделы Users и Invoices.

## Компоненты

- **Кнопки:** `btn`, `btn--primary`, `btn--secondary`, `btn--ghost`, `btn--danger`, размеры `btn--sm/lg`, `btn--icon`.
- **Карточки:** `card`, `card__header`, `card__body`, `card__footer`.
- **Таблицы:** `table`, `table-toolbar`, `table-footer`, `pagination`; клиентская сортировка/поиск/фильтры включаются атрибутами `data-table-*`.
- **Формы:** `field`, `input`, `select`, `textarea`, `switch`, `check`, `dropzone`; валидация — `data-validate`.
- **Оверлеи:** `modal`, `dropdown`, `toast`; открытие — `data-modal-open="id"`, закрытие — `data-modal-close`.
- **Навигация:** `tabs`, `segmented`, `breadcrumb`, `pagination`.
- **Данные:** `badge`, `avatar`, `progress`, `timeline`, `empty`, `skeleton`, `metric-row`.

Пример модалки:

```html
<button class="btn btn--primary" data-modal-open="my-modal">Открыть</button>

<div class="modal" id="my-modal" role="dialog" aria-modal="true" aria-hidden="true">
  <div class="modal__dialog">
    <div class="modal__header">
      <div class="modal__title">Заголовок</div>
      <button class="modal__close" data-modal-close aria-label="Закрыть">×</button>
    </div>
    <div class="modal__body">…</div>
    <div class="modal__footer">
      <button class="btn btn--secondary" data-modal-close>Отмена</button>
      <button class="btn btn--primary" data-modal-close>ОК</button>
    </div>
  </div>
</div>
```

## Данные и подключение API

Все демо-данные лежат в `assets/js/data.js` (`window.MeridianData`). Страницы рендерятся в `assets/js/app.js`: `renderUsers`, `renderInvoices`, `renderBoard` и т.д.

Чтобы подключить бэкенд:

1. Замените вызовы рендера на `fetch('/api/...')`.
2. Сохраните ту же разметку и классы — визуальная система не зависит от источника данных.
3. Добавьте серверную валидацию, CSRF-защиту, rate limiting и хранение секретов вне клиента.

Шаблон не делает сетевых запросов: шрифты, иконки и изображения локальные.

## Доступность

- Видимый `:focus-visible` у всех интерактивных элементов.
- Модалки закрываются по `Escape`, фокус удерживается внутри диалога.
- Дропдауны и меню управляются с клавиатуры.
- Поддержка `prefers-reduced-motion`.
- Семантические `table`, `nav`, `main`, `aria-*` у ключевых контролов.

## Печать

`invoice.html` печатается без sidebar, topbar, футера и кнопок. Правила — в конце `assets/css/pages.css` (`@media print`).

## Security headers

В `_headers` лежит готовый набор для Netlify и Cloudflare Pages: CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options` и `Cross-Origin-Opener-Policy`. Для демонстрационных инлайн-стилей (полосы прогресса, skeleton, цвета легенды графика) в CSP разрешён `style-src 'unsafe-inline'`; скрипты остаются только `'self'`. Для nginx/Express перенесите заголовки из `_headers` в конфиг сервера.

## Браузеры

Последние Chrome, Edge, Firefox и Safari. Используются CSS custom properties, `:focus-visible`, `backdrop-filter`, `Intl` и нативный drag & drop.

## Лицензия

Код — MIT. Шрифты не подключаются: используется системный стек. Иконки — собственные SVG в стиле Feather (MIT).

Название, цвета и ссылки легко поменять в `brand.json`, `tokens.css` и `theme.js`.
