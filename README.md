# AI WorkStation Mobile

Мобильная/портативная версия AI WorkStation — **Ver 0.0.1b**.

Клиент для работы с ИИ-агентом OpenCode (агент Build и другие агенты OpenCode) в отдельном окне Chromium. Работает локально: интерфейс обслуживает `server.py` на `127.0.0.1:8741`, запросы к OpenCode проксируются через локальный API.

## Поддержать проект

https://www.donationalerts.com/r/adamnoue

![DonationAlerts QR](donationalerts-qr.png)

Ссылка и QR-код также встроены в само приложение: в боковой панели и в разделе **Общие настройки → О программе**.

## Скриншоты

| Чат и верхняя панель лимитов | Общие настройки |
|---|---|
| ![Чат](screenshots/main.png) | ![Настройки](screenshots/settings.png) |

![О программе](screenshots/about.png)

## Возможности

- **Чат с OpenCode**: темы общения (создание, переименование, удаление, закреплённая тема «ОБЩАЯ»), поиск по темам, потоковые ответы ассистента, формы и запросы разрешений, ошибки и остановка выполнения.
- **Ход работы**: правая панель с размышлениями, вызовами инструментов и событиями; фильтры и раскрывающиеся карточки.
- **Верхняя панель лимитов**: активная модель и переключение моделей, баланс DeepSeek с конвертацией в рубли, расход за день и неделю (зелёным, с белым жирным разделителем), сумма прописью/после суммы.
- **Вложения**: меню «+» — **Фото из галереи** (через `omalauncher pick`, Android-пикер на телефоне) и **Прикрепить файл**; превью и удаление вложений.
- **Эмодзи-пикер** и поле ввода с автоподстройкой высоты.
- **Кнопка отправить**: прозрачная неактивная, зелёная активная.
- **Стоп и индикатор печати**: компактные, в одном ряду с кнопкой «Общие настройки».
- **Нижние вкладки виджетов**: часы, погода, календарь дел, график крипто-пары Binance; вкладки скрываются при открытой клавиатуре.
- **Оформление**: светлая/тёмная тема, фон, шрифт, размер шрифта, цвета, прозрачность и границы панелей.
- **Настройки подключения**: OpenCode (полный чат) или OpenAI-совместимый/другой HTTP API, проверка подключения, кнопка «Открыть в браузере телефона».
- **Память и стабильность**: кэширование последних удачных данных лимитов при временной недоступности OpenCode, защита от мерцания списка тем и чата при потоковом ответе.
- **Донат**: ссылка и QR-код DonationAlerts в боковой панели и в разделе «О программе».

## Установка (Arch Linux / Omalauncher)

```bash
git clone https://github.com/ADaMNoue/ai-workstation-mobile.git
cd ai-workstation-mobile
./run.sh
```

Если браузер не открылся автоматически, открой `http://127.0.0.1:8741` (порт можно изменить через `OPENCODE_CHAT_PORT`).

Для Omalauncher можно скопировать `ai-workstation-mobile.desktop` в `~/.local/share/applications/` и при необходимости поправить пути в `Exec=`/`TryExec=`/`Icon=`.

## Зависимости

- `python3` (стандартная библиотека)
- `curl`
- браузер на базе Chromium
- для полного чата: OpenCode (`opencode`) и запущенный сервис OpenCode
- для пункта «Фото из галереи» на телефоне: `omalauncher` (команда `omalauncher pick`)

## Важно: ввод русских букв и Chromium for Testing 161

В **Chromium 159 и ниже под Wayland** русские буквы, набранные с системной клавиатуры телефона, не доходят до страницы: omalauncher отправляет символы вне базовой US-раскладки через запасные слоты xkb-раскладки с кодами выше `evdev KEY_MAX`, а Chromium такие коды отбрасывает и не перечитывает обновления keymap (подробности — в issue omalauncher: https://github.com/SimonSchubert/omalauncher/issues/411). Из-за этого в поле ввода видны только латинские буквы, цифры и знаки препинания, а кириллица «теряется».

**Для решения нужна версия Chromium for Testing 161 (Chrome for Testing 161):**

- установить Chrome for Testing 161, например в `/opt/chromium-161/` (можно через `npx @puppeteer/browsers install chrome@161.0.8219.4 --path /opt/chromium-161`, либо скачать с https://googlechromelabs.github.io/chrome-for-testing/);
- направить `chromium` в `PATH` (например, wrapper `/usr/local/bin/chromium`) на `/opt/chromium-161/chrome`:
  ```sh
  #!/bin/sh
  exec /opt/chromium-161/chrome --user-data-dir="${CHROMIUM_USER_DATA_DIR:-$HOME/.config/chromium}" "$@"
  ```
- в `run.sh` уже передаются флаги для скрытия тестовой плашки Chrome for Testing и служебных инфобаров:
  - `--chrome-for-testing-config=$DIR/chrome-for-testing-config.json` (с `enableUserEducationUI: false` и др.);
  - `--no-first-run --no-default-browser-check --disable-infobars --disable-session-crashed-bubble`;
  - `--ozone-platform=wayland` при работе под Wayland.

В Chromium for Testing 161 русский ввод с системной клавиатуры работает штатно. Без этой версии браузера остаётся только обходной ввод (латинская раскладка + преобразование в русскую или экранная клавиатура).

## Файлы

- `server.py` — локальный HTTP-сервер: статика, прокси OpenCode API, лимиты/погода/график, пикер фото.
- `app.js`, `style.css`, `index.html` — интерфейс приложения.
- `run.sh` — запуск сервера и Chromium.
- `chrome-for-testing-config.json` — конфиг Chrome for Testing (скрывает тестовую плашку).
- `donationalerts-qr.png` — QR-код поддержки проекта.
- `screenshots/` — скриншоты приложения.
