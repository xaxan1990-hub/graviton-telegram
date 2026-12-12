# Гравитон — Telegram Mini App

Отдельная платформенная версия проекта. Игровая логика, физика, баланс, графика и звук не изменялись. Отличается только платформенная обвязка.

## Живая сборка

https://xaxan1990-hub.github.io/graviton-telegram/

Репозиторий: https://github.com/xaxan1990-hub/graviton-telegram

GitHub Pages публикует сайт из ветки `main` автоматически.

## Файлы

- `index.html` — Telegram WebApp SDK и AdsGram SDK в `<head>`.
- `style.css` — адаптация под safe area Telegram и запрет масштабирования/выделения.
- `game.js` — игра, Telegram WebApp, AdsGram, CloudStorage.

## Перед публикацией

1. Получите два рекламных блока в личном кабинете AdsGram:
   - Reward block ID (числовой);
   - Interstitial block ID (формат `int-...`).
2. В начале `game.js` замените:
   ```js
   const ADSGRAM_REWARDED_BLOCK_ID = "REPLACE_WITH_REWARDED_ID";
   const ADSGRAM_INTERSTITIAL_BLOCK_ID = "REPLACE_WITH_INTERSTITIAL_ID";
   const ADSGRAM_DEBUG = true;
   ```
   На реальные ID и установите `ADSGRAM_DEBUG = false` в продакшене.
3. Разместите папку на HTTPS-домене.
4. Создайте бота через @BotFather, включите для него Mini App и укажите HTTPS URL игры.
5. Откройте Mini App внутри Telegram из кнопки бота или прямой ссылки.

## AdsGram

- `window.Adsgram.init({ blockId, debug: ADSGRAM_DEBUG })` создаёт отдельные контроллеры для Reward и Interstitial.
- Контроллеры создаются только внутри Telegram и только после замены placeholder-ID. Это защищает от блокирующих окон SDK при локальном запуске и от случайных запросов с неверными ID.
- Все бустеры и «Второй шанс» используют rewarded-рекламу. Награда выдаётся только в `.then()`.
- `.catch()` снимает паузу, но не выдаёт награду.
- Interstitial вызывается при «Играть снова», не чаще одного раза в 180 секунд.
- На localhost или при незаменённых ID работает тестовая заглушка: 1 секунда, затем награда/продолжение.

## Telegram WebApp

- Вызываются `ready()`, `expand()`, `disableVerticalSwipes()`.
- `safeAreaInset`, `contentSafeAreaInset`, `viewportChanged`, `safeAreaChanged` и `contentSafeAreaChanged` обновляют отступ сверху.
- На мобильном экране сверху зарезервировано минимум 48 px под системные кнопки Telegram.
- Язык берётся из `initDataUnsafe.user.language_code`, затем из `navigator.language`.
- `CloudStorage` дублирует рекорд при наличии поддержки (Bot API 6.9+); локальная копия рекорда всегда хранится в `localStorage`.
- Игра и звук ставятся на паузу во время рекламы, при потере фокуса, скрытии вкладки и событии `deactivated`.

## Проверка

Откройте `index.html` обычным локальным сервером. Вне Telegram должны работать игровая логика и тестовая реклама с задержкой 1 секунда.
