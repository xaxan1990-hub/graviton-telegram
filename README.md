# Гравитон — Telegram Mini App

Отдельная платформенная версия проекта. Игровая логика, физика, баланс, графика и звук не изменялись. Отличается только платформенная обвязка.

## Ссылки

- Mini App: https://t.me/graviton_merge_bot/play
- Бот: https://t.me/graviton_merge_bot
- Игра (GitHub Pages): https://xaxan1990-hub.github.io/graviton-telegram/
- Репозиторий: https://github.com/xaxan1990-hub/graviton-telegram

GitHub Pages публикует сайт из ветки `main` автоматически.

## Файлы

- `index.html` — Telegram WebApp SDK и AdsGram SDK в `<head>`.
- `style.css` — адаптация под safe area Telegram и запрет масштабирования/выделения.
- `game.js` — игра, Telegram WebApp, AdsGram, CloudStorage.
- `promo-banner.png` — обложка 640×360 для карточки Mini App.
- `bot-icon.png` — аватар бота.

## Управление

- Короткий тап по колонке — планета падает туда сама, палец держать не нужно.
- Перетаскивание пальцем — точное прицеливание, сброс по отпусканию.
- Полупрозрачный «призрак» показывает точку падения на поверхности кучи.
- Вибрация при сбросе и слиянии (через Telegram HapticFeedback).

## Поделиться рекордом

Кнопка есть в верхней панели и на экране Game Over. Открывает нативный выбор чата Telegram с текстом на языке игрока и ссылкой `BOT_APP_URL`:

```js
const BOT_APP_URL = "https://t.me/graviton_merge_bot/play";
```

Вне Telegram ссылка открывается в новой вкладке браузера.

## Реклама

Подключены реальные блоки AdsGram:

```js
const ADSGRAM_REWARDED_BLOCK_ID = "65206";
const ADSGRAM_INTERSTITIAL_BLOCK_ID = "int-65207";
const ADSGRAM_DEBUG = false;
```

- Reward `65206` — бустеры и «Второй шанс».
- Interstitial `int-65207` — перезапуск, не чаще одного раза в 180 секунд.
- Площадка AdsGram: `Гравитон`, PlatformID `61051`.

## AdsGram

- `window.Adsgram.init({ blockId, debug: ADSGRAM_DEBUG })` создаёт отдельные контроллеры для Reward и Interstitial.
- Контроллеры создаются только внутри Telegram. Это защищает от блокирующих окон SDK при локальном запуске.
- Все бустеры и «Второй шанс» используют rewarded-рекламу. Награда выдаётся только в `.then()` после полного просмотра.
- `.catch()` снимает паузу, но не выдаёт награду.
- Interstitial вызывается при «Играть снова».
- Вне Telegram и при незаменённых ID работает тестовая заглушка: 1 секунда, затем награда/продолжение.

## Telegram WebApp

- Вызываются `ready()`, `expand()`, `disableVerticalSwipes()`.
- `safeAreaInset`, `contentSafeAreaInset`, `viewportChanged`, `safeAreaChanged` и `contentSafeAreaChanged` обновляют отступ сверху.
- На мобильном экране сверху зарезервировано минимум 48 px под системные кнопки Telegram.
- Язык берётся из `initDataUnsafe.user.language_code`, затем из `navigator.language`.
- `CloudStorage` дублирует рекорд при наличии поддержки (Bot API 6.9+); локальная копия рекорда всегда хранится в `localStorage`.
- Игра и звук ставятся на паузу во время рекламы, при потере фокуса, скрытии вкладки и событии `deactivated`.

## Проверка

Откройте `index.html` обычным локальным сервером. Вне Telegram должны работать игровая логика и тестовая реклама с задержкой 1 секунда.
