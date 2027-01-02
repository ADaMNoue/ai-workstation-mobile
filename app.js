(() => {
  'use strict';

  /* ---------------- Language and session-token auth ---------------- */
  const AIWS_QUERY = new URLSearchParams(location.search);
  const AIWS_SUPPORTED_LANGS = ['ru', 'en', 'de', 'ja', 'zh', 'fr'];
  const AIWS_LOCALES = { ru: 'ru-RU', en: 'en-US', de: 'de-DE', ja: 'ja-JP', zh: 'zh-CN', fr: 'fr-FR' };
  function normalizeLang(value) {
    const v = String(value || '').toLowerCase();
    if (!v) return '';
    if (v.startsWith('ru')) return 'ru';
    if (v.startsWith('de')) return 'de';
    if (v.startsWith('ja')) return 'ja';
    if (v.startsWith('zh')) return 'zh';
    if (v.startsWith('fr')) return 'fr';
    if (v.startsWith('en')) return 'en';
    return '';
  }
  const AIWS_LANG = (() => {
    const q = normalizeLang(AIWS_QUERY.get('lang'));
    if (q) return q;
    try {
      const saved = normalizeLang(localStorage.getItem('aiws-lang'));
      if (saved) return saved;
    } catch (_) {}
    return 'en';
  })();
  const LOCALE = AIWS_LOCALES[AIWS_LANG] || 'en-US';
  const DEFAULT_CITY = AIWS_LANG === 'ru' ? 'Москва' : 'Moscow';
  document.documentElement.lang = AIWS_LANG;
  const AIWS_TOKEN = AIWS_QUERY.get('token') || '';
  const __nativeFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    const opts = Object.assign({}, init || {});
    const headers = new Headers(opts.headers || {});
    if (AIWS_TOKEN && !headers.has('X-AIWS-Token')) headers.set('X-AIWS-Token', AIWS_TOKEN);
    opts.headers = headers;
    return __nativeFetch(input, opts);
  };
  const I18N_PAIRS = [["Темы общения", "Conversations"], ["Скрыть панель тем", "Hide topics panel"], ["Поиск тем", "Search topics"], ["Новая тема", "New topic"], ["Поиск тем…", "Search topics…"], ["Загрузка тем…", "Loading topics…"], ["❤ Поддержать проект", "❤ Support the project"], ["Показать/скрыть панель тем", "Show/hide topics panel"], ["Обновить данные о лимите", "Refresh usage limit data"], ["Ответы", "Assistant"], ["Ваши", "Your"], ["вопросы", "messages"], ["AI WorkStation Mobile печатает", "AI WorkStation Mobile is typing"], ["Выбрать смайлик", "Choose emoji"], ["Открыть общие настройки", "Open general settings"], ["⚙ Общие настройки", "⚙ General settings"], ["Прикрепить фото или файл", "Attach photo or file"], ["🖼 Фото из галереи", "🖼 Photo from gallery"], ["📎 Прикрепить файл", "📎 Attach file"], ["Остановить текущую работу AI WorkStation Mobile", "Stop current AI WorkStation Mobile work"], ["Напишите сообщение…", "Type a message…"], ["Отправить", "Send"], ["Время, погода, календарь и график LUNC/USD", "Time, weather, calendar and LUNC/USD chart"], ["Время", "Time"], ["Погода", "Weather"], ["Город", "City"], ["Город для погоды", "Weather city"], ["Обновить погоду", "Refresh weather"], ["Загрузка…", "Loading…"], ["Календарь", "Calendar"], ["Предыдущий месяц", "Previous month"], ["Нажмите, чтобы вернуться к текущему месяцу", "Click to return to the current month"], ["Следующий месяц", "Next month"], ["Пн", "Mo"], ["Вт", "Tu"], ["Ср", "We"], ["Чт", "Th"], ["Пт", "Fr"], ["Сб", "Sa"], ["Вс", "Su"], ["График", "Chart"], ["Крипто-пара Binance", "Binance crypto pair"], ["Базовая монета", "Base coin"], ["Монета, например BTC", "Coin, e.g. BTC"], ["Котируемая монета", "Quote coin"], ["Валюта, например USDT", "Currency, e.g. USDT"], ["Интервал свечи", "Candle interval"], ["1 мин", "1 min"], ["1 час", "1 hour"], ["1 день", "1 day"], ["1 месяц", "1 month"], ["Обновление графика", "Chart refresh"], ["10 сек", "10 sec"], ["30 сек", "30 sec"], ["2 мин", "2 min"], ["5 мин", "5 min"], ["10 мин", "10 min"], ["Свечной график крипто-пары", "Crypto pair candlestick chart"], ["Ход работы агента", "Agent work activity"], ["Ход работы", "Activity"], ["Очистить журнал", "Clear journal"], ["Очистить", "Clear"], ["Скрыть панель", "Hide panel"], ["Ожидание", "Idle"], ["Мысли, инструменты и события появятся здесь", "Reasoning, tools and events will appear here"], ["Показать все события", "Show all events"], ["Всё", "All"], ["Показать размышления", "Show reasoning"], ["Мысли", "Reasoning"], ["Показать вызовы инструментов", "Show tool calls"], ["Инструменты", "Tools"], ["Показать служебные события", "Show service events"], ["Служба", "Service"], ["Здесь появятся размышления, вызовы инструментов и служебные события", "Reasoning, tool calls and service events will appear here"], ["Показать/скрыть панель хода работы", "Show/hide activity panel"], ["Показать темы общения", "Show conversations"], ["◧ Темы", "◧ Topics"], ["Показать панель хода работы", "Show activity panel"], ["Ход работы ◧", "Activity ◧"], ["Отменить и закрыть", "Cancel and close"], ["Отмена", "Cancel"], ["Подтвердить действие", "Confirm action"], ["Сохранить", "Save"], ["обрезано", "truncated"], ["вх ", "in "], ["вых ", "out "], ["кэш ", "cache "], ["сегодня ", "today "], ["вчера ", "yesterday "], ["Без названия", "Untitled"], ["Закреплённая тема", "Pinned topic"], ["Тема №", "Topic #"], ["Переименовать тему", "Rename topic"], ["Удалить тему", "Delete topic"], ["Темы не найдены", "No topics found"], ["Пока нет тем — создайте новую", "No topics yet — create a new one"], ["Не удалось загрузить темы", "Failed to load topics"], ["Не удалось создать тему «ОБЩАЯ»: ", "Failed to create \"GENERAL\" topic: "], ["title: \"ОБЩАЯ\"", "title: \"GENERAL\""], ["Закреплённую тему «ОБЩАЯ» нельзя переименовать", "The pinned topic cannot be renamed"], ["Закреплённую тему «ОБЩАЯ» нельзя удалить", "The pinned topic cannot be deleted"], ["Тема: ", "Topic: "], ["Тема: новая", "Topic: new"], ["Не удалось создать тему", "Failed to create topic"], ["Название не может быть пустым", "Name cannot be empty"], ["Тема переименована", "Topic renamed"], ["Дождитесь завершения текущего ответа", "Wait for the current answer to finish"], ["Удалить тему?", "Delete topic?"], ["и все сообщения в ней будут удалены без возможности восстановления.", "and all messages in it will be deleted without recovery."], ["Тема удалена", "Topic deleted"], ["Удалить", "Delete"], ["Закрыть", "Close"], ["Работает", "Working"], ["Готово", "Done"], ["Ошибка", "Error"], ["Прервано", "Interrupted"], ["Остановлено", "Stopped"], ["Повтор", "Retry"], ["Требуется разрешение", "Permission required"], ["Ждёт вашего ответа", "Waiting for your answer"], ["Связь потеряна, переподключение…", "Connection lost, reconnecting…"], ["Связь с OpenCode восстановлена", "Connection to OpenCode restored"], ["Агент работает: ", "Agent is working: "], ["Агент: ", "Agent: "], ["выполняется", "running"], ["вызов", "call"], ["готово", "done"], ["ошибка", "error"], ["ожидание", "waiting"], ["ответ", "answer"], ["отмена", "cancelled"], ["стоп", "stop"], ["старт", "start"], ["шаг", "step"], ["учёт", "usage"], ["служба", "service"], ["повтор", "retry"], ["форма", "form"], ["модель", "model"], ["агент", "agent"], ["новая", "new"], ["общая", "general"], ["прервано", "interrupted"], ["вопрос", "question"], ["Событие", "Event"], ["Размышление", "Reasoning"], ["инструмент", "tool"], ["Разрешить один раз", "Allow once"], ["Разрешить всегда", "Allow always"], ["Отклонить запрос", "Reject request"], ["Разрешение: ", "Permission: "], ["запрос", "request"], ["Скопировать код", "Copy code"], ["Копировать", "Copy"], ["Скопировано", "Copied"], ["Привет, я ", "Hello, I am "], ["твой ИИ-агент", "your AI agent"], ["Работаю через OpenCode · агент ", "Powered by OpenCode · agent "], ["Вы", "You"], ["Вход:\n", "Input:\n"], ["Выход:\n", "Output:\n"], ["Ошибка: ", "Error: "], ["Метаданные:\n", "Metadata:\n"], ["Текстовых сообщений пока нет — подробности в панели «Ход работы» справа", "No text messages yet — see the Activity panel on the right"], ["Не удалось загрузить сообщения: ", "Failed to load messages: "], ["Тема «ОБЩАЯ»", "Topic \"GENERAL\""], ["Общение продолжено в закреплённой теме", "Continuing in the pinned topic"], ["Файл: ", "File: "], ["Сессия создана", "Session created"], ["Ошибка отправки", "Send error"], ["Выполнение остановлено", "Execution stopped"], ["Бесплатный лимит модели временно исчерпан", "Free model limit temporarily exhausted"], ["OpenCode сообщает: «Free usage limit reached».", "OpenCode reports: \"Free usage limit reached\"."], ["Что можно сделать:", "What you can do:"], ["1. Переключиться на другую бесплатную модель (кнопки ниже) и повторить запрос.", "1. Switch to another free model below and retry."], ["2. Подождать восстановления лимита.", "2. Wait for the limit to reset."], ["3. Оформить подписку OpenCode Go на https://opencode.ai/go", "3. Get an OpenCode Go subscription at https://opencode.ai/go"], ["Ошибка выполнения", "Execution error"], ["Неизвестная ошибка", "Unknown error"], ["Переключить модель", "Switch model"], ["Модель: ", "Model: "], ["После смены модели отправьте сообщение ещё раз.", "After switching the model, send the message again."], ["Свой вариант (необязательно)", "Custom answer (optional)"], ["Дополнительные варианты через запятую", "Extra options separated by comma"], ["Да", "Yes"], ["Нет", "No"], ["AI WorkStation Mobile задаёт вопрос — выберите ответ", "AI WorkStation Mobile asks a question — choose an answer"], ["Отправить ответ", "Send answer"], ["Отменить вопрос", "Cancel question"], ["Еве нужно разрешение: ", "Permission required: "], ["действие", "action"], ["Всегда", "Always"], ["Отклонить", "Reject"], ["Заполните поле: ", "Fill in the field: "], ["Ответ на вопрос отправлен", "Answer sent"], ["Форма отменена пользователем", "Form cancelled by user"], ["Вопрос отменён", "Question cancelled"], ["Не удалось отправить ответ: ", "Failed to send answer: "], ["Не удалось отменить вопрос: ", "Failed to cancel question: "], ["Сначала откройте тему", "Open a topic first"], ["Модель переключена на ", "Model switched to "], [". Отправьте сообщение ещё раз.", ". Send the message again."], ["Модель изменена", "Model changed"], ["Остановлено пользователем", "Stopped by user"], ["Не удалось остановить: ", "Failed to stop: "], ["Ответ: ", "Answer: "], ["Выполнение начато", "Execution started"], ["Выполнение завершено", "Execution finished"], ["Выполнение прервано ошибкой", "Execution failed"], ["Выполнение прервано", "Execution interrupted"], ["Шаг модели", "Model step"], ["Шаг завершён", "Step finished"], ["Сбой шага", "Step failed"], ["Расход токенов", "Token usage"], ["Сжатие контекста", "Context compaction"], ["Повторная попытка ", "Retry attempt "], ["Команда запущена", "Command started"], ["Команда завершена", "Command finished"], ["Модель выбрана", "Model selected"], ["Агент выбран", "Agent selected"], ["Статус сессии", "Session status"], ["Форма: ", "Form: "], ["Статус: ", "Status: "], ["бюджет", "budget"], ["контекст ", "context "], ["ответ ", "answer "], [" ток.", " tok."], ["Лимит бесплатной модели", "Free model limit"], ["Лимит", "Limit"], ["Баланс", "Balance"], ["курс ", "rate "], [" · недоступен", " · unavailable"], ["Расход за период: ", "Usage for period: "], [" · токенов: ", " · tokens: "], [" · день: ", " · day: "], [" · неделя: ", " · week: "], [" · сессий: ", " · sessions: "], [" · шагов: ", " · steps: "], ["Расход:", "Usage:"], ["День ", "Day "], ["Неделя ", "Week "], ["Активная модель", "Active model"], ["Сменить модель", "Change model"], ["Актуальные данные OpenCode · нажмите для обновления", "Live OpenCode data · click to refresh"], ["Обновить данные OpenCode", "Refresh OpenCode data"], ["Модель переключена: ", "Model switched: "], ["Не удалось переключить модель: ", "Failed to switch model: "], ["Не удалось открыть галерею: ", "Failed to open gallery: "], ["На сегодня дел нет", "No tasks for today"], ["* Для добавления дел используйте календарь", "* Use the calendar to add tasks"], ["Есть дела на сегодня:", "Tasks for today:"], ["По умолчанию", "Default"], ["Шёлк", "Silk"], ["Нет", "None"], ["Лён", "Linen"], ["Точки", "Dots"], ["Линии", "Lines"], ["Сетка", "Grid"], ["Из файла", "From file"], ["Системный", "System"], ["Оформление: ", "Appearance: "], ["Текстура", "Texture"], ["Файл", "File"], ["Цвет фона", "Background color"], ["Шрифт", "Font"], ["Размер шрифта (px)", "Font size (px)"], ["по умолч.", "default"], ["Цвет шрифта", "Text color"], ["Сброшено", "Cleared"], ["Сброс", "Reset"], ["Выбрать файл текстуры", "Choose texture file"], ["Настройки", "Settings"], ["Темы", "Topics"], ["Чат", "Chat"], ["Верхнее", "Top"], ["Нижнее", "Bottom"], ["Подключение", "Connection"], ["Настройки окна тем", "Topics window settings"], ["Настройки чата", "Chat settings"], ["Настройки окна хода работы", "Activity window settings"], ["Настройки верхней панели", "Top bar settings"], ["Настройки нижней панели", "Bottom panel settings"], ["Настройки подключения к ИИ", "AI connection settings"], ["Показывать окно тем", "Show topics window"], ["окно тем", "topics window"], ["Размер шрифта чата (px)", "Chat font size (px)"], ["Маркер AI WorkStation Mobile", "AI WorkStation Mobile marker"], ["Маркер ваших вопросов", "Your message marker"], ["Круг", "Circle"], ["Квадрат", "Square"], ["Треугольник", "Triangle"], ["Звёздочка", "Star"], ["Слеш", "Slash"], ["Решётка", "Hash"], ["Показывать окно хода работы", "Show activity window"], ["окно хода работы", "activity window"], ["Показывать верхнее окно", "Show top bar"], ["верхнее окно", "top bar"], ["Показывать нижнее окно", "Show bottom panel"], ["нижнее окно", "bottom panel"], ["Город погоды", "Weather city"], ["Москва", "Moscow"], ["Крипто-пара", "Crypto pair"], ["Свеча графика", "Chart interval"], ["Тип подключения", "Connection type"], ["OpenCode (локальный сервис)", "OpenCode (local service)"], ["OpenAI-совместимый API", "OpenAI-compatible API"], ["Другой HTTP API", "Other HTTP API"], ["Агент OpenCode", "OpenCode agent"], ["Рабочая папка", "Working directory"], ["Текущая модель OpenCode", "Current OpenCode model"], ["не определена", "not determined"], ["URL сервиса / API", "Service / API URL"], ["для OpenCode: авто (opencode service status)", "for OpenCode: auto (opencode service status)"], ["API ключ / токен (для API)", "API key / token (for API)"], ["для OpenCode не требуется", "not required for OpenCode"], ["Модель API (ID)", "API model (ID)"], ["например gpt-4o-mini (для OpenAI/HTTP API)", "e.g. gpt-4o-mini (for OpenAI/HTTP API)"], ["Текущий адрес", "Current address"], ["не найден", "not found"], ["Файл авторизации OpenCode", "OpenCode authorization file"], ["Исполняемый файл OpenCode", "OpenCode executable"], ["Проверка", "Test"], ["Проверить подключение к сервису", "Test service connection"], ["Проверить подключение", "Test connection"], ["Русский ввод", "Russian input"], ["Открыть приложение в браузере Android с системной клавиатурой", "Open app in Android browser with system keyboard"], ["Открыть в браузере телефона", "Open in phone browser"], ["OpenCode работает полностью (сессии, инструменты, SSE). Режимы OpenAI-совместимый/Другой HTTP API сохраняются и проверяются; для полного чата нужен OpenCode или OpenCode-совместимый API с тем же протоколом.", "OpenCode works fully (sessions, tools, SSE). The OpenAI-compatible and other HTTP API modes are removed; only OpenCode is supported."], ["Версия:", "Version:"], ["(мобильная версия)", "(mobile version)"], ["Автор:", "Author:"], ["Назначение:", "Purpose:"], ["мобильный клиент для работы с ИИ-агентом OpenCode (агент Build и другие агенты OpenCode, рабочая папка /root).", "mobile client for the OpenCode AI agent (Build and other OpenCode agents, working directory /root)."], ["Подключение:", "Connection:"], ["OpenCode — полная работа чата, тем, инструментов и потока событий. OpenAI-совместимый и другой HTTP API — сохранение настроек и проверка подключения.", "OpenCode provides full chat, topics, tools and the event stream."], ["Данные:", "Data:"], ["настройки интерфейса хранятся локально в браузере (localStorage), темы и сообщения — в OpenCode на устройстве.", "interface settings are stored locally in the browser (localStorage); topics and messages stay in OpenCode on the device."], ["Интерфейс:", "Interface:"], ["нумерованные темы с переименованием и удалением, чат, ход работы, дашборд (часы, погода, календарь дел, график), боковые и нижние панели, оформление окон.", "numbered topics with rename/delete, chat, activity, dashboard (clock, weather, task calendar, chart), side and bottom panels, window styling."], ["Поддержать проект:", "Support the project:"], ["Открыть DonationAlerts", "Open DonationAlerts"], ["QR-код DonationAlerts", "DonationAlerts QR code"], ["О программе", "About"], ["Информация о программе", "About the app"], ["Сбросить настройки интерфейса", "Reset interface settings"], ["Сбросить настройки UI", "Reset UI settings"], ["Настройки сохранены", "Settings saved"], ["Текстура загружена: ", "Texture loaded: "], ["Проверка подключения...", "Testing connection..."], ["Подключение OK: ", "Connection OK: "], [" / ответ: ", " / response: "], ["Ошибка подключения: ", "Connection error: "], ["неизвестно", "unknown"], ["Ошибка проверки: ", "Test error: "], ["Открываю в браузере телефона", "Opening in phone browser"], ["Не удалось открыть браузер: ", "Failed to open browser: "], ["Сбросить настройки интерфейса (город, пара, график, шрифт, панели)?", "Reset interface settings (city, pair, chart, font, panels)?"], ["Настройки интерфейса сброшены", "Interface settings reset"], ["Дел на этот день нет", "No tasks for this day"], ["Новое дело...", "New task..."], ["Добавить дело", "Add task"], ["Ввод", "Add"], ["Дела на ", "Tasks for "], ["Текущий месяц", "Current month"], ["Открыть дела на ", "Open tasks for "], ["Ясно", "Clear"], ["Малооблачно", "Partly cloudy"], ["Пасмурно", "Overcast"], ["Туман", "Fog"], ["Морось", "Drizzle"], ["Дождь", "Rain"], ["Снег", "Snow"], ["Ливни", "Showers"], ["Снегопад", "Snowfall"], ["Гроза", "Thunderstorm"], ["Нет данных", "No data"], ["ощущается ", "feels like "], ["влажн. ", "humidity "], ["ветер ", "wind "], [" км/ч", " km/h"], ["Погода недоступна", "Weather unavailable"], ["нет данных", "no data"], ["недоступно", "unavailable"], ["Убрать файл", "Remove file"], ["Файл слишком большой (максимум 20 МБ): ", "File is too large (max 20 MB): "], ["Не удалось прочитать файл: ", "Failed to read file: "], ["Улыбки", "Smileys"], ["Жесты", "Gestures"], ["Сердца", "Hearts"], ["Природа", "Nature"], ["Еда", "Food"], ["Символы", "Symbols"], ["Пример: какой вариант выбрать?", "Example: which option to choose?"], ["Вариант 1 — зелёный", "Option 1 — green"], ["Вариант 2 — синий", "Option 2 — blue"], ["Вариант 3 — оставить как есть", "Option 3 — keep as is"], ["Выбрать вариант", "Choose option"], ["Выбор фото отменён", "Photo selection cancelled"], ["Фото не выбрано", "No photo selected"], ["URL сервиса OpenCode не найден", "OpenCode service URL not found"], ["OpenCode API отвечает", "OpenCode API responds"], ["некорректный ответ OpenCode: ", "invalid OpenCode response: "], ["URL API не задан", "API URL is not set"], ["unauthorized", "Unauthorized"], ["Язык", "Language"], ["Выберите язык", "Choose language"], ["Язык интерфейса", "Interface language"], ["Калькулятор", "Calculator"], ["Уведомления PR", "PR notifications"], ["Обновить", "Refresh"], ["Нет уведомлений PR", "No PR notifications"], ["Токен GitHub не найден", "GitHub token not found"], ["Токен GitHub отклонён", "GitHub token rejected"], ["Лимит запросов GitHub API", "GitHub API rate limit"], ["Не удалось загрузить уведомления", "Failed to load notifications"], ["Открыть на GitHub", "Open on GitHub"], ["Запрошено ревью", "Review requested"], ["Упоминание", "Mention"], ["Комментарий", "Comment"], ["Автор", "Author"], ["Упоминание команды", "Team mention"], ["Назначено", "Assigned"], ["Статус изменён", "Status changed"], ["Активность CI", "CI activity"], ["Удалить символ", "Backspace"], ["Разрешить", "Allow"], ["OpenCode — единственный режим подключения: сессии, инструменты и поток событий работают через локальный сервис OpenCode. Кнопка «Проверить подключение» проверяет, что сервис отвечает.", "OpenCode is the only connection mode: sessions, tools and the event stream work through the local OpenCode service. The “Test connection” button checks that the service responds."], [". Выключен — обмен остановится, локальные файлы останутся. В поле можно указать свою папку облачного хранилища (rclone-путь, например", ". Off — sharing stops, local files remain. You can set your own cloud storage folder (rclone path, e.g."], ["(ту же, что и для структур работы), забирает оттуда файлы о работе с памятью других устройств (например, AIW) и учится по сводке", "(same as for work structures), fetches memory-handling files of other devices (e.g. AIW) and learns from the summary"], [". Выключен — обмен файлами о работе с памятью остановится, локальные файлы останутся.", ". Off — memory-file sharing stops, local files remain."], [", забирает оттуда структуры других устройств (например, AIW) и учится по сводке", ", fetches other devices' structures there (e.g. AIW) and learns from the summary"], ["Открыть приложение в системном браузере устройства с системной клавиатурой", "Open the app in the device's system browser with the system keyboard"], ["OpenCode — полная работа чата, тем, инструментов и потока событий.", "OpenCode — full operation of chat, topics, tools and the event stream."], ["ток.", "tok."], ["агент ", "agent "], ["Режим совместного обучения работе с памятью", "Shared memory-handling learning mode"], ["Режим совместного обучения структуре работы", "Shared work-structure learning mode"], ["Включён — это устройство кладёт свой файл", "On — this device uploads its file"], ["Сохранить DeepSeek API-ключ в OpenCode", "Save DeepSeek API key to OpenCode"], ["Совместное обучение работе с памятью", "Shared learning of memory handling"], ["Совместное обучение структуре работы", "Shared learning of work structure"], ["Облачное хранилище (необязательно)", "Cloud storage (optional)"], ["по умолчанию — рядом с AI Memory", "default — next to AI Memory"], ["Ver 0.1.1d (мобильная версия)", "Ver 0.1.1d (mobile version)"], ["): внутри неё будет папка", "); a folder will be created inside it"], ["Применить ключ AIWM1-...", "Apply AIWM1-... key"], ["Сохранить ключ DeepSeek", "Save DeepSeek key"], ["Сбросить цвет шрифта", "Reset text color"], ["Ключ настройки AIWM", "AIWM setup key"], ["Сбросить цвет фона", "Reset background color"], ["DeepSeek API-ключ", "DeepSeek API key"], ["в облачную папку", "to the cloud folder"], ["Применить ключ", "Apply key"], ["Выключен", "Off"], ["Включён", "On"], ["(ошибка)", "(error)"], ["DeepSeek API-ключ сохранён", "DeepSeek API key saved"], ["Вставь DeepSeek API-ключ", "Paste the DeepSeek API key"], ["Вставь ключ AIWM1-...", "Paste the AIWM1-... key"], ["Ключ AIWM применён", "AIWM key applied"], ["Ключ применён: ", "Key applied: "], ["ОБЩАЯ", "GENERAL"], ["Открываю в системном браузере устройства", "Opening in the device's system browser"], ["Ошибка отправки: ", "Send error: "], ["Ошибка применения ключа: ", "Failed to apply key: "], ["Ошибка сохранения ключа: ", "Failed to save key: "], ["Применяю ключ...", "Applying key..."], ["Русский", "Russian"], ["Сохраняю ключ в OpenCode...", "Saving key to OpenCode..."], ["окно чата", "chat window"], ["печатает", "typing"], ["Обучение", "Learning"], ["Совместное обучение", "Shared learning"], ["Темы оформления", "Interface themes"], ["Стрит-классика", "Street classic"], ["Неон-тег", "Neon tag"], ["Кирпич", "Brick"], ["Токсик", "Toxic"], ["Розовый спрей", "Pink spray"], ["Хром", "Chrome"], ["Хардкор", "Hardcore"], ["Кобальт", "Cobalt"], ["Мел", "Chalk"], ["Спрей-закат", "Spray sunset"], ["Обычная тема", "Standard theme"], ["Стиль поля значков", "Icon field style"], ["Обычный", "Standard"], ["Прозрачный", "Transparent"]];
  const I18N_LANGS = {"de": ["Gespräche", "Themenbereich ausblenden", "Themen durchsuchen", "Neues Thema", "Themen durchsuchen…", "Themen werden geladen…", "❤ Unterstützen Sie das Projekt", "Themenbereich ein-/ausblenden", "Nutzungslimitdaten aktualisieren", "Assistent", "Ihre", "Nachrichten", "AI WorkStation Mobile tippt", "Wählen Sie Emoji", "Allgemeine Einstellungen öffnen", "⚙ Allgemeine Einstellungen", "Hängen Sie ein Foto oder eine Datei an", "🖼 Foto aus der Galerie", "📎 Datei anhängen", "Stoppen Sie die aktuelle AI WorkStation Mobile-Arbeit", "Geben Sie eine Nachricht ein…", "Senden", "Zeit, Wetter, Kalender und LUNC/USD-Diagramm", "Zeit", "Wetter", "Stadt", "Stadt für Wetter", "Wetter aktualisieren", "Laden…", "Kalender", "Vorheriger Monat", "Klicken Sie hier, um zum aktuellen Monat zurückzukehren", "Nächsten Monat", "Mo", "Di", "Mi", "Do", "Fr", "Sa", "So", "Diagramm", "Binance-Kryptopaar", "Basismünze", "Münze, z.B. BTC", "Kurswährung", "Währung, z.B. USDT", "Kerzenintervall", "1 Minute", "1 Stunde", "1 Tag", "1 Monat", "Diagrammaktualisierung", "10 Sek", "30 Sek", "2 Min", "5 Min", "10 Min", "Candlestick-Diagramm für Kryptowährungspaare", "Arbeitstätigkeit des Agenten", "Aktivität", "Protokoll leeren", "Leeren", "Panel ausblenden", "Bereit", "Hier werden Argumente, Tools und Ereignisse angezeigt", "Alle Veranstaltungen anzeigen", "Alle", "Begründung anzeigen", "Argumentation", "Werkzeugaufrufe anzeigen", "Werkzeuge", "Serviceereignisse anzeigen", "Service", "Hier werden Begründungen, Toolaufrufe und Serviceereignisse angezeigt", "Aktivitätsbereich ein-/ausblenden", "Gespräche anzeigen", "◧ Themen", "Aktivitätsbereich anzeigen", "Aktivität ◧", "Abbrechen und schließen", "Abbrechen", "Aktion bestätigen", "Speichern", "gekürzt", "ein ", "aus ", "Cache ", "Heute ", "gestern ", "Ohne Titel", "Angepinntes Thema", "Thema #", "Thema umbenennen", "Thema löschen", "Keine Themen gefunden", "Noch keine Themen – erstellen Sie ein neues", "Die Themen konnten nicht geladen werden", "Das Thema „ALLGEMEIN“ konnte nicht erstellt werden: ", "Titel: „ALLGEMEIN“", "Das angeheftete Thema kann nicht umbenannt werden", "Das angeheftete Thema kann nicht gelöscht werden", "Thema: ", "Thema: neu", "Thema konnte nicht erstellt werden", "Der Name darf nicht leer sein", "Thema umbenannt", "Warten Sie, bis die aktuelle Antwort fertig ist", "Thema löschen?", "und alle darin enthaltenen Nachrichten werden ohne Wiederherstellung gelöscht.", "Thema gelöscht", "Löschen", "Schließen", "Arbeitet", "Erledigt", "Fehler", "Unterbrochen", "Angehalten", "Wiederholen", "Erlaubnis erforderlich", "Wartet auf Ihre Antwort", "Verbindung unterbrochen, Verbindung wird wiederhergestellt ...", "Verbindung zu OpenCode wiederhergestellt", "Agent arbeitet: ", "Agent: ", "läuft", "Aufruf", "erledigt", "Fehler", "Warten", "Antwort", "abgesagt", "stoppen", "Start", "Schritt", "Verwendung", "Service", "wiederholen", "Formular", "Modell", "Agent", "neu", "allgemein", "unterbrochen", "Frage", "Ereignis", "Argumentation", "Werkzeug", "Einmal zulassen", "Immer zulassen", "Anfrage ablehnen", "Erlaubnis: ", "Anfrage", "Code kopieren", "Kopieren", "Kopiert", "Hallo, ich bin ", "Ihr KI-Agent", "Unterstützt von OpenCode · Agent ", "Du", "Eingabe:\n", "Ausgabe:\n", "Fehler: ", "Metadaten:\n", "Noch keine Textnachrichten – sehen Sie sich das Aktivitätsfeld rechts an", "Nachrichten konnten nicht geladen werden: ", "Thema „ALLGEMEIN“", "Weiter geht es mit dem angepinnten Thema", "Datei: ", "Sitzung erstellt", "Fehler senden", "Die Ausführung wurde gestoppt", "Das Limit für kostenlose Modelle ist vorübergehend erschöpft", "OpenCode meldet: „Kostenloses Nutzungslimit erreicht“.", "Was Sie tun können:", "1. Wechseln Sie unten zu einem anderen kostenlosen Modell und versuchen Sie es erneut.", "2. Warten Sie, bis das Limit zurückgesetzt wird.", "3. Holen Sie sich ein OpenCode Go-Abonnement unter https://opencode.ai/go", "Ausführungsfehler", "Unbekannter Fehler", "Modell wechseln", "Modell: ", "Senden Sie die Nachricht nach dem Modellwechsel erneut.", "Benutzerdefinierte Antwort (optional)", "Zusätzliche Optionen durch Komma getrennt", "Ja", "Nein", "AI WorkStation Mobile stellt eine Frage – wählen Sie eine Antwort", "Antwort senden", "Frage abbrechen", "Erlaubnis erforderlich: ", "Aktion", "Stets", "Ablehnen", "Füllen Sie das Feld aus: ", "Antwort gesendet", "Formular vom Benutzer abgebrochen", "Frage abgebrochen", "Antwort konnte nicht gesendet werden: ", "Frage konnte nicht abgebrochen werden: ", "Öffnen Sie zuerst ein Thema", "Modell umgestellt auf ", ". Senden Sie die Nachricht erneut.", "Modell geändert", "Vom Benutzer gestoppt", "Stoppen fehlgeschlagen: ", "Antwort: ", "Ausführung gestartet", "Ausführung beendet", "Die Ausführung ist fehlgeschlagen", "Ausführung unterbrochen", "Modellschritt", "Schritt fertig", "Schritt fehlgeschlagen", "Token-Nutzung", "Kontextkomprimierung", "Wiederholungsversuch ", "Befehl gestartet", "Befehl beendet", "Modell ausgewählt", "Agent ausgewählt", "Sitzungsstatus", "Formular: ", "Status: ", "Budget", "Kontext ", "Antwort ", " tok.", "Kostenloses Modelllimit", "Limit", "Guthaben", "Rate ", " · nicht verfügbar", "Verwendung für Zeitraum: ", " · Token: ", " · Tag: ", " · Woche: ", " · Sitzungen: ", " · Schritte: ", "Verwendung:", "Tag ", "Woche ", "Aktives Modell", "Modell wechseln", "Live-OpenCode-Daten · Klicken Sie zum Aktualisieren", "OpenCode-Daten aktualisieren", "Modellwechsel: ", "Modellwechsel fehlgeschlagen: ", "Galerie konnte nicht geöffnet werden: ", "Keine Aufgaben für heute", "* Verwenden Sie den Kalender, um Aufgaben hinzuzufügen", "Aufgaben für heute:", "Standard", "Seide", "Keiner", "Leinen", "Punkte", "Linien", "Netz", "Aus Datei", "System", "Aussehen: ", "Textur", "Datei", "Hintergrundfarbe", "Schriftart", "Schriftgröße (px)", "Standard", "Textfarbe", "Gelöscht", "Zurücksetzen", "Wählen Sie eine Texturdatei", "Einstellungen", "Themen", "Chat", "Oben", "Unten", "Verbindung", "Einstellungen des Themenfensters", "Chat-Einstellungen", "Einstellungen des Aktivitätsfensters", "Einstellungen der oberen Leiste", "Einstellungen im unteren Bereich", "AI-Verbindungseinstellungen", "Themenfenster anzeigen", "Themenfenster", "Chat-Schriftgröße (px)", "AI WorkStation Mobile Markierung", "Ihr Nachrichtenmarker", "Kreis", "Quadrat", "Dreieck", "Stern", "Schrägstrich", "Raute", "Aktivitätsfenster anzeigen", "Aktivitätsfenster", "Obere Leiste anzeigen", "obere Leiste", "Unteres Panel anzeigen", "unteres Panel", "Stadt für Wetter", "Moskau", "Kryptopaar", "Diagrammintervall", "Verbindungstyp", "OpenCode (lokaler Dienst)", "OpenAI-kompatible API", "Andere HTTP API", "OpenCode-Agent", "Arbeitsverzeichnis", "Aktuelles OpenCode-Modell", "nicht bestimmt", "Dienst-/API-URL", "für OpenCode: auto (opencode service status)", "API-Schlüssel/Token (für API)", "nicht erforderlich für OpenCode", "API-Modell (ID)", "z.B. gpt-4o-mini (für OpenAI/HTTP API)", "Aktuelle Adresse", "nicht gefunden", "OpenCode-Autorisierungsdatei", "OpenCode ausführbare Datei", "Prüfen", "Testen Sie die Dienstverbindung", "Testverbindung", "Russische Eingabe", "Öffnen Sie die App im Android-Browser mit der Systemtastatur", "Im Telefonbrowser öffnen", "OpenCode funktioniert vollständig (Sitzungen, Tools, SSE). Die OpenAI-kompatiblen und andere HTTP API-Modi werden entfernt; Es wird nur OpenCode unterstützt.", "Version:", "(mobile Version)", "Autor:", "Zweck:", "Mobiler Client für den KI-Agenten OpenCode (Build und andere OpenCode-Agenten, Arbeitsverzeichnis /root).", "Verbindung:", "OpenCode bietet vollständigen Chat, Themen, Tools und den Event-Stream.", "Daten:", "Schnittstelleneinstellungen werden lokal im Browser gespeichert (localStorage); Themen und Nachrichten bleiben in OpenCode auf dem Gerät.", "Schnittstelle:", "Nummerierte Themen mit Umbenennen/Löschen, Chat, Aktivität, Dashboard (Uhr, Wetter, Aufgabenkalender, Diagramm), Seiten- und Bodenbereiche, Fenstergestaltung.", "Unterstützen Sie das Projekt:", "Öffnen Sie DonationAlerts", "DonationAlerts QR-Code", "Über", "Über die App", "Schnittstelleneinstellungen zurücksetzen", "Setzen Sie die UI-Einstellungen zurück", "Einstellungen gespeichert", "Textur geladen: ", "Verbindung wird getestet...", "Verbindung OK: ", " / Antwort: ", "Verbindungsfehler: ", "unbekannt", "Testfehler: ", "Öffnen im Telefonbrowser", "Browser konnte nicht geöffnet werden: ", "Schnittstelleneinstellungen zurücksetzen (Stadt, Paar, Diagramm, Schriftart, Panels)?", "Schnittstelleneinstellungen zurückgesetzt", "Keine Aufgaben für diesen Tag", "Neue Aufgabe...", "Aufgabe hinzufügen", "Hinzufügen", "Aufgaben für ", "Aktueller Monat", "Aufgaben öffnen für ", "Leeren", "Teilweise bewölkt", "Bedeckt", "Nebel", "Nieselregen", "Regen", "Schnee", "Regenschauer", "Schneefall", "Gewitter", "Keine Daten", "fühlt sich an wie ", "Luftfeuchtigkeit ", "Wind ", " km/h", "Wetter nicht verfügbar", "keine Daten", "nicht verfügbar", "Datei entfernen", "Die Datei ist zu groß (maximal 20 MB): ", "Datei konnte nicht gelesen werden: ", "Smileys", "Gesten", "Herzen", "Natur", "Essen", "Symbole", "Beispiel: Welche Option soll ich wählen?", "Option 1 – grün", "Option 2 – blau", "Option 3 – so belassen, wie es ist", "Option wählen", "Fotoauswahl abgebrochen", "Kein Foto ausgewählt", "OpenCode-Dienst-URL nicht gefunden", "OpenCode API antwortet", "ungültige OpenCode-Antwort: ", "API-URL ist nicht festgelegt", "Nicht autorisiert", "Sprache", "Sprache wählen", "Schnittstellensprache", "Kalkulator", "PR-Benachrichtigungen", "Aktualisieren", "Keine PR-Benachrichtigungen", "GitHub-Token nicht gefunden", "GitHub-Token abgelehnt", "GitHub API Ratenbegrenzung", "Benachrichtigungen konnten nicht geladen werden", "Auf GitHub öffnen", "Überprüfung angefordert", "Erwähnen", "Kommentar", "Autor", "Erwähnung des Teams", "Zugewiesen", "Status geändert", "CI Aktivität", "Rücktaste", "Erlauben", "OpenCode ist der einzige Verbindungsmodus: Sitzungen, Werkzeuge und Ereignisstrom laufen über den lokalen OpenCode-Dienst. „Verbindung testen“ prüft, ob der Dienst antwortet.", ". Aus — der Austausch stoppt, lokale Dateien bleiben. Im Feld lässt sich ein eigener Cloud-Ordner angeben (rclone-Pfad, z. B.", "(wie bei den Arbeitsstrukturen), holt dort Dateien zur Speicherarbeit anderer Geräte (z. B. AIW) und lernt aus der Zusammenfassung", ". Aus — der Austausch zur Speicherarbeit stoppt, lokale Dateien bleiben.", ", holt dort Strukturen anderer Geräte (z. B. AIW) und lernt aus der Zusammenfassung", "Die App im Systembrowser des Geräts mit der Systemtastatur öffnen", "OpenCode — volle Funktion von Chat, Themen, Werkzeugen und Ereignisstrom.", "Tok.", "Agent ", "Modus: gemeinsames Lernen der Speicherarbeit", "Modus: gemeinsames Lernen der Arbeitsstruktur", "An — dieses Gerät legt seine Datei ab", "DeepSeek-API-Schlüssel in OpenCode speichern", "Gemeinsames Lernen der Speicherarbeit", "Gemeinsames Lernen der Arbeitsstruktur", "Cloud-Speicher (optional)", "Standard — neben AI Memory", "Ver 0.1.1d (Mobile-Version)", "); darin wird ein Ordner erstellt", "AIWM1-...-Schlüssel anwenden", "DeepSeek-Schlüssel speichern", "Textfarbe zurücksetzen", "AIWM-Einrichtungsschlüssel", "Hintergrundfarbe zurücksetzen", "DeepSeek-API-Schlüssel", "in den Cloud-Ordner", "Schlüssel anwenden", "Aus", "An", "(Fehler)", "DeepSeek-API-Schlüssel gespeichert", "DeepSeek-API-Schlüssel einfügen", "AIWM1-...-Schlüssel einfügen", "AIWM-Schlüssel angewendet", "Schlüssel angewendet: ", "ALLGEMEIN", "Wird im Systembrowser des Geräts geöffnet", "Sendefehler: ", "Schlüssel anwenden fehlgeschlagen: ", "Schlüssel speichern fehlgeschlagen: ", "Schlüssel wird angewendet...", "Russisch", "Schlüssel wird in OpenCode gespeichert...", "Chat-Fenster", "schreibt", "Lernen", "Gemeinsames Lernen", "Oberflächenthemen", "Street-Klassik", "Neon-Tag", "Ziegel", "Toxisch", "Rosa Spray", "Chrom", "Hardcore", "Kobalt", "Kreide", "Spray-Sonnenuntergang", "Standardthema", "Stil des Symbolfelds", "Standard", "Transparent"], "ja": ["会話", "トピックパネルを非表示にする", "トピックの検索", "新しいトピック", "トピックを検索…", "トピックを読み込んでいます…", "❤ プロジェクトをサポートしてください", "トピックパネルの表示/非表示", "使用制限データを更新する", "アシスタント", "あなたの", "メッセージ", "AI WorkStation Mobile が入力中です", "絵文字を選択してください", "一般設定を開く", "⚙ 一般設定", "写真またはファイルを添付する", "🖼 ギャラリーからの写真", "📎 ファイルを添付", "現在の AI WorkStation Mobile 作業を停止します", "メッセージを入力してください…", "送信", "時間、天気、カレンダー、LUNC/USD グラフ", "時間", "天気", "都市", "天気の都市", "天気を更新する", "読み込み中…", "カレンダー", "前月", "クリックすると現在の月に戻ります", "来月", "月", "火", "水", "木", "金", "土", "日", "チャート", "バイナンスの暗号ペア", "基軸通貨", "コイン、例: BTC", "クォート通貨", "通貨、例: USDT", "ローソクの間隔", "1分", "1時間", "1日", "1ヶ月", "チャートの更新", "10秒", "30秒", "2分", "5分", "10分", "暗号通貨ペアのローソク足チャート", "エージェントの作業活動", "活動", "履歴をクリア", "クリア", "パネルを非表示にする", "待機中", "推論、ツール、イベントがここに表示されます", "すべてのイベントを表示", "全て", "推論を表示", "推論", "ツール呼び出しを表示", "ツール", "サービスイベントを表示する", "サービス", "推論、ツール呼び出し、サービス イベントがここに表示されます", "アクティビティパネルの表示/非表示", "会話を表示する", "◧ トピックス", "アクティビティパネルを表示", "活動◧", "キャンセルして閉じる", "キャンセル", "アクションの確認", "保存", "切り詰められた", "入力 ", "出力 ", "キャッシュ ", "今日 ", "昨日 ", "無題", "固定されたトピック", "トピック ＃", "トピック名の変更", "トピックの削除", "トピックが見つかりませんでした", "まだトピックがありません — 新しいトピックを作成してください", "トピックの読み込みに失敗しました", "「GENERAL」トピックの作成に失敗しました: ", "タイトル：「ジェネラル」", "固定されたトピックの名前は変更できません", "固定されたトピックは削除できません", "トピック： ", "トピック: 新しい", "トピックの作成に失敗しました", "名前を空にすることはできません", "トピックの名前が変更されました", "現在の回答が完了するまで待ちます", "トピックを削除しますか?", "その中のすべてのメッセージは回復せずに削除されます。", "トピックが削除されました", "消去", "閉じる", "実行中", "完了", "エラー", "中断されました", "停止しました", "リトライ", "許可が必要です", "あなたの答えを待っています", "接続が失われました、再接続します…", "OpenCode への接続が復元されました", "エージェントが作業中: ", "エージェント： ", "実行中", "呼び出し", "完了", "エラー", "待機中", "回答", "キャンセル", "停止", "始める", "ステップ", "使用法", "サービス", "リトライ", "フォーム", "モデル", "エージェント", "新しい", "一般的な", "中断された", "質問", "イベント", "推論", "ツール", "一度許可する", "常に許可する", "リクエストを拒否する", "許可： ", "リクエスト", "コードをコピーする", "コピー", "コピーしました", "こんにちは、私です ", "あなたの AI エージェント", "OpenCode · エージェントによる提供 ", "あなた", "入力：\n", "出力：\n", "エラー： ", "メタデータ:\n", "テキスト メッセージはまだありません - 右側の [アクティビティ] パネルを参照してください", "メッセージのロードに失敗しました: ", "トピック「一般」", "固定されたトピックの続き", "ファイル： ", "セッションが作成されました", "送信エラー", "実行が停止されました", "無料モデルの制限が一時的になくなりました", "OpenCode は、「無料使用制限に達しました」と報告します。", "できること:", "1. 以下の別の無料モデルに切り替えて、再試行します。", "2. 制限がリセットされるまで待ちます。", "3. https://opencode.ai/go で OpenCode Go サブスクリプションを取得します。", "実行エラー", "不明なエラー", "モデルを切り替える", "モデル： ", "モデルを切り替えた後、メッセージを再送信してください。", "カスタム回答 (オプション)", "カンマで区切られた追加のオプション", "はい", "いいえ", "AI WorkStation Mobile が質問します — 回答を選択してください", "回答を送信する", "質問をキャンセルする", "必要な許可: ", "アクション", "いつも", "拒否する", "フィールドに入力します。 ", "回答を送信しました", "ユーザーによってフォームがキャンセルされました", "質問はキャンセルされました", "回答を送信できませんでした: ", "質問をキャンセルできませんでした: ", "まずトピックを開いてください", "モデルを切り替えました: ", "。メッセージを再送信してください。", "モデルを変更しました", "ユーザーによって停止されました", "停止に失敗しました: ", "答え： ", "実行が開始されました", "実行が終了しました", "実行に失敗しました", "実行が中断されました", "モデルステップ", "ステップが完了しました", "ステップが失敗しました", "トークン使用量", "コンテキストの圧縮", "再試行 ", "コマンドが開始されました", "コマンドが終了しました", "選択されたモデル", "エージェントが選択されました", "セッションステータス", "フォーム： ", "状態： ", "予算", "コンテクスト ", "答え ", " トークン", "無料モデル制限", "限界", "残高", "レート ", " · 利用不可", "期間中の使用量: ", " · トークン: ", " ・ 日： ", " ・ 週： ", " · セッション: ", " · 手順: ", "使用法：", "日 ", "週 ", "アクティブモデル", "機種変更", "ライブ OpenCode データ · クリックして更新", "OpenCode データを更新する", "モデルが切り替わりました: ", "モデルの切り替えに失敗しました: ", "ギャラリーを開けませんでした: ", "今日のタスクはありません", "* カレンダーを使用してタスクを追加します", "今日のタスク:", "デフォルト", "シルク", "なし", "リネン", "ドット", "ライン", "グリッド", "ファイルから", "システム", "外観： ", "テクスチャ", "ファイル", "背景色", "フォント", "フォントサイズ(px)", "デフォルト", "文字の色", "クリア済み", "リセット", "テクスチャファイルを選択", "設定", "トピックス", "チャット", "上", "下", "接続", "トピックウィンドウの設定", "チャット設定", "アクティビティウィンドウの設定", "トップバーの設定", "底部パネルの設定", "AI接続設定", "トピックウィンドウを表示", "トピックウィンドウ", "チャットのフォントサイズ (px)", "AI WorkStation Mobile マーカー", "あなたのメッセージマーカー", "丸", "四角", "三角形", "星", "スラッシュ", "シャープ", "アクティビティウィンドウを表示", "アクティビティウィンドウ", "トップバーを表示", "トップバー", "下部パネルを表示", "下部パネル", "天気の都市", "モスクワ", "暗号ペア", "チャート間隔", "接続タイプ", "OpenCode (ローカル サービス)", "OpenAI 互換 API", "その他 HTTP API", "OpenCode エージェント", "作業ディレクトリ", "現在の OpenCode モデル", "決まっていない", "サービス/API URL", "OpenCode の場合: 自動 (opencode service status)", "APIキー/トークン(API用)", "OpenCode には必要ありません", "APIモデル(ID)", "例えばgpt-4o-mini (OpenAI/HTTP API 用)", "現在のアドレス", "見つかりません", "OpenCode 認証ファイル", "OpenCode 実行可能ファイル", "テスト", "サービス接続のテスト", "テスト接続", "ロシア語の入力", "システム キーボードを使用して Android ブラウザでアプリを開く", "携帯電話のブラウザで開く", "OpenCode は完全に機能します (セッション、ツール、SSE)。 OpenAI 互換モードとその他の HTTP API モードは削除されました。 OpenCode のみがサポートされています。", "バージョン:", "(モバイル版)", "作者：", "目的：", "OpenCode AI エージェントのモバイル クライアント (Build および他の OpenCode エージェント、作業ディレクトリ /root)。", "繋がり：", "OpenCode は、完全なチャット、トピック、ツール、およびイベント ストリームを提供します。", "データ：", "インターフェイス設定はブラウザー (localStorage) にローカルに保存されます。トピックとメッセージはデバイス上の OpenCode に残ります。", "インタフェース：", "名前変更/削除、チャット、アクティビティ、ダッシュボード (時計、天気、タスク カレンダー、グラフ)、サイドパネルとボトムパネル、ウィンドウ スタイルを備えた番号付きトピック。", "プロジェクトをサポートします:", "DonationAlerts を開く", "DonationAlerts QRコード", "について", "アプリについて", "インターフェース設定をリセットする", "UI設定をリセットする", "設定が保存されました", "ロードされたテクスチャ: ", "接続をテストしています...", "接続OK: ", " / 応答： ", "接続エラー: ", "未知", "テストエラー: ", "携帯電話のブラウザで開く", "ブラウザを開けませんでした: ", "インターフェース設定 (都市、ペア、チャート、フォント、パネル) をリセットしますか?", "インターフェース設定のリセット", "この日のタスクはありません", "新しいタスク...", "タスクの追加", "追加", "のタスク ", "当月", "のタスクを開く ", "クリア", "所により曇り", "曇り", "霧", "霧雨", "雨", "雪", "にわか雨", "降雪", "雷雨", "データなし", "のように感じます ", "湿度 ", "風 ", " km/h", "天気が不明", "データがありません", "利用不可", "ファイルを削除する", "ファイルが大きすぎます (最大 20 MB): ", "ファイルの読み取りに失敗しました: ", "スマイリー", "ジェスチャー", "ハート", "自然", "食べ物", "記号", "例: どのオプションを選択しますか?", "オプション 1 — 緑", "オプション 2 — 青", "オプション 3 — そのままにしておく", "オプションを選択してください", "写真の選択がキャンセルされました", "写真が選択されていません", "OpenCode サービス URL が見つかりません", "OpenCode API が応答する", "無効な OpenCode 応答: ", "API URLが設定されていません", "認証されていません", "言語", "言語を選択してください", "インターフェース言語", "電卓", "PR 通知", "リフレッシュ", "PR 通知はありません", "GitHub トークンが見つかりません", "GitHub トークンが拒否されました", "GitHub API レート制限", "通知を読み込めませんでした", "GitHub で開く", "レビューが要求されました", "言及", "コメント", "著者", "チームの言及", "割り当て済み", "ステータスが変更されました", "CI アクティビティ", "バックスペース", "許可する", "OpenCode が唯一の接続モードです。セッション、ツール、イベント ストリームはローカルの OpenCode サービス経由で動作します。「接続テスト」ボタンはサービスの応答を確認します。", "。オフ — 交換は停止し、ローカル ファイルは残ります。欄には独自のクラウド フォルダー（rclone パス、例：", "（作業構造と同じ）、他デバイス（AIW など）のメモリ操作ファイルを取得し、サマリーから学びます", "。オフ — メモリ操作ファイルの交換は停止し、ローカル ファイルは残ります。", "、他デバイス（AIW など）の構造を取得し、サマリーから学びます", "端末のシステム ブラウザーでアプリを開く（システム キーボード使用）", "OpenCode — チャット、トピック、ツール、イベント ストリームが完全に動作。", "トークン", "エージェント ", "メモリ操作の共同学習モード", "作業構造の共同学習モード", "有効 — このデバイスが自分のファイルを置きます", "DeepSeek API キーを OpenCode に保存", "メモリ操作の共同学習", "作業構造の共同学習", "クラウド ストレージ（任意）", "既定 — AI Memory の隣", "Ver 0.1.1d（モバイル版）", "）：内にフォルダーが作られます", "AIWM1-... キーを適用", "DeepSeek キーを保存", "文字色をリセット", "AIWM セットアップ キー", "背景色をリセット", "DeepSeek API キー", "クラウド フォルダーへ", "キーを適用", "無効", "有効", "(エラー)", "DeepSeek API キーを保存しました", "DeepSeek API キーを貼り付けてください", "AIWM1-... キーを貼り付けてください", "AIWM キーを適用しました", "キーを適用しました: ", "一般", "端末のシステム ブラウザーで開きます", "送信エラー: ", "キーの適用エラー: ", "キーの保存エラー: ", "キーを適用中...", "ロシア語", "キーを OpenCode に保存中...", "チャット ウィンドウ", "入力中", "学習", "共同学習", "インターフェーステーマ", "ストリートクラシック", "ネオンタグ", "レンガ", "トキシック", "ピンクスプレー", "クローム", "ハードコア", "コバルト", "チョーク", "スプレーサンセット", "標準テーマ", "アイコンフィールドのスタイル", "標準", "透明"], "zh": ["对话", "隐藏主题面板", "搜索主题", "新话题", "搜索主题...", "正在加载主题...", "❤ 支持该项目", "显示/隐藏主题面板", "刷新使用限制数据", "助手", "你的", "消息", "AI WorkStation Mobile 正在输入", "选择表情符号", "打开常规设置", "⚙ 常规设置", "附上照片或文件", "🖼 来自画廊的照片", "📎 附加文件", "停止当前 AI WorkStation Mobile 工作", "输入消息...", "发送", "时间、天气、日历和LUNC/USD图表", "时间", "天气", "城市", "天气城市", "刷新天气", "加载中…", "日历", "上个月", "点击返回当前月份", "下个月", "一", "二", "三", "四", "五", "六", "日", "图表", "币安加密货币对", "基础币", "硬币，例如比特币", "计价币", "货币，例如USDT", "蜡烛间隔", "1分钟", "1小时", "1天", "1个月", "图表刷新", "10秒", "30秒", "2分钟", "5分钟", "10分钟", "加密货币对烛台图", "代理工作活动", "活动", "清除日志", "清除", "隐藏面板", "空闲", "推理、工具和事件都会出现在这里", "显示所有活动", "全部", "显示推理", "推理", "显示工具调用", "工具", "显示服务活动", "服务", "推理、工具调用和服务事件都会出现在这里", "显示/隐藏活动面板", "显示对话", "◧ 主题", "显示活动面板", "活动◧", "取消并关闭", "取消", "确认动作", "保存", "被截断的", "输入 ", "输出 ", "缓存 ", "今天 ", "昨天 ", "无题", "固定主题", "话题 ＃", "重命名主题", "删除主题", "没有找到主题", "还没有主题 — 创建一个新主题", "加载主题失败", "无法创建“GENERAL”主题： ", "标题：“一般”", "固定主题无法重命名", "固定主题无法删除", "话题： ", "主题：新", "创建主题失败", "名称不能为空", "主题已重命名", "等待当前答案完成", "删除主题？", "并且其中的所有消息将被删除且无法恢复。", "主题已删除", "删除", "关闭", "运行中", "完成", "错误", "已中断", "已停止", "重试", "需要许可", "等待您的答复", "连接丢失，正在重新连接...", "与 OpenCode 的连接已恢复", "代理正在工作： ", "代理： ", "运行中", "调用", "完成", "错误", "等待", "回答", "取消", "停止", "开始", "步", "用法", "服务", "重试", "表单", "模型", "代理人", "新的", "一般的", "被打断", "问题", "事件", "推理", "工具", "允许一次", "始终允许", "拒绝请求", "允许： ", "要求", "复制代码", "复制", "已复制", "你好，我是 ", "你的人工智能代理", "技术支持 OpenCode · 代理 ", "你", "输入：\n", "输出：\n", "错误： ", "元数据：\n", "尚无文本消息 — 请查看右侧的“活动”面板", "无法加载消息： ", "主题“一般”", "继续固定主题", "文件： ", "会话已创建", "发送错误", "执行停止", "免费模型限制暂时用完", "OpenCode 报告：“已达到免费使用限制”。", "你可以做什么：", "1. 切换到下面的另一个免费模型并重试。", "2. 等待限制重置。", "3. 在 https://opencode.ai/go 获取 OpenCode Go 订阅", "执行错误", "未知错误", "切换模型", "模型： ", "切换模型后，请重新发送消息。", "自定义答案（可选）", "额外选项以逗号分隔", "是的", "不", "AI WorkStation Mobile 提出问题 — 选择一个答案", "发送答案", "取消提问", "需要许可： ", "行动", "总是", "拒绝", "填写字段： ", "答复已发送", "用户取消了表单", "问题已取消", "未能发送答复： ", "无法取消问题： ", "先开个话题", "已切换到模型 ", "。请重新发送消息。", "模型已更改", "被用户停止", "停止失败： ", "回答： ", "执行开始", "执行完毕", "执行失败", "执行中断", "模型步骤", "步骤完成", "步骤失败", "令牌用量", "上下文压缩", "重试尝试 ", "命令开始", "命令完成", "所选型号", "选定代理", "会话状态", "表单： ", "地位： ", "预算", "语境 ", "回答 ", " 个令牌", "免费型号限制", "限制", "余额", "汇率 ", " · 不可用", "期间使用情况： ", " · 令牌：", " · 天： ", " · 星期： ", " · 会话： ", " · 步骤： ", "用法：", "天 ", "星期 ", "主动模型", "改变型号", "实时OpenCode数据·点击刷新", "刷新 OpenCode 数据", "型号切换： ", "切换型号失败： ", "无法打开图库： ", "今天没有任务", "* 使用日历添加任务", "今天的任务：", "默认", "丝绸", "没有任何", "亚麻布", "点", "线路", "网格", "来自文件", "系统", "外貌： ", "质地", "文件", "背景颜色", "字体", "字体大小（像素）", "默认", "文字颜色", "已清除", "重置", "选择纹理文件", "设置", "主题", "聊天", "顶部", "底部", "连接", "主题窗口设置", "聊天设置", "活动窗口设置", "顶栏设置", "底部面板设置", "AI连接设置", "显示主题窗口", "主题窗口", "聊天字体大小（px）", "AI WorkStation Mobile 标记", "您的消息标记", "圆圈", "正方形", "三角形", "星星", "斜杠", "井号", "显示活动窗口", "活动窗口", "显示顶栏", "顶栏", "显示底部面板", "底部面板", "天气城市", "莫斯科", "加密货币对", "图表区间", "连接类型", "OpenCode（本地服务）", "OpenAI 兼容 API", "其他HTTP API", "OpenCode 代理", "工作目录", "当前 OpenCode 型号", "未确定", "服务/API URL", "对于 OpenCode：自动（opencode service status）", "API 密钥/令牌（用于 API）", "OpenCode 不需要", "API 型号（ID）", "例如gpt-4o-mini（适用于 OpenAI/HTTP API）", "当前地址", "未找到", "OpenCode授权文件", "OpenCode 可执行文件", "测试", "测试服务连接", "测试连接", "俄语输入", "使用系统键盘在 Android 浏览器中打开应用程序", "在手机浏览器中打开", "OpenCode 可以正常工作（会话、工具、SSE）。删除了 OpenAI 兼容模式和其他 HTTP API 模式；仅支持 OpenCode。", "版本：", "（手机版）", "作者：", "目的：", "OpenCode AI 代理的移动客户端（Build 和其他 OpenCode 代理，工作目录 /root）。", "连接：", "OpenCode 提供完整的聊天、主题、工具和事件流。", "数据：", "界面设置存储在浏览器本地（localStorage）；主题和消息保留在设备上的 OpenCode 中。", "界面：", "编号主题，包括重命名/删除、聊天、活动、仪表板（时钟、天气、任务日历、图表）、侧面板和底部面板、窗口样式。", "支持项目：", "打开DonationAlerts", "DonationAlerts 二维码", "关于", "关于应用程序", "重置界面设置", "重置用户界面设置", "设置已保存", "纹理加载： ", "测试连接...", "连接正常： ", " / 回复： ", "连接错误： ", "未知", "测试错误： ", "在手机浏览器中打开", "无法打开浏览器： ", "重置界面设置（城市、货币对、图表、字体、面板）？", "界面设置重置", "这一天没有任务", "新任务...", "添加任务", "添加", "任务： ", "本月", "打开任务： ", "清除", "多云", "阴天", "雾", "细雨", "雨", "雪", "阵雨", "降雪", "雷雨", "无数据", "感觉就像 ", "湿度 ", "风 ", " 公里/小时", "天气不可用", "没有数据", "不可用", "删除文件", "文件太大（最大 20 MB）： ", "读取文件失败： ", "表情符号", "手势", "红心", "自然", "食物", "符号", "示例：选择哪个选项？", "选项 1 — 绿色", "选项 2 — 蓝色", "选项 3 — 保持原样", "选择选项", "照片选择已取消", "未选择照片", "OpenCode 服务 URL 未找到", "OpenCode API 响应", "无效 OpenCode 响应： ", "API URL 未设置", "未经授权", "语言", "选择语言", "界面语言", "计算器", "PR 通知", "刷新", "无 PR 通知", "未找到 GitHub 令牌", "GitHub 令牌被拒绝", "GitHub API 速率限制", "无法加载通知", "在 GitHub 上打开", "已请求审核", "提到", "评论", "作者", "团队提及", "已分配", "状态已更改", "CI 活动", "退格键", "允许", "OpenCode 是唯一的连接方式：会话、工具和事件流都通过本地 OpenCode 服务运行。“测试连接”按钮用于检查服务是否有响应。", "。关闭——交换停止，本地文件保留。可在字段中指定自己的云存储文件夹（rclone 路径，例如", "（与工作结构相同），获取其他设备（例如 AIW）的记忆处理文件，并据汇总学习", "。关闭——记忆文件交换停止，本地文件保留。", "，获取其他设备（例如 AIW）的结构并据汇总学习", "在设备系统浏览器中打开应用（使用系统键盘）", "OpenCode —— 聊天、话题、工具与事件流均完整可用。", "令牌", "代理 ", "共同学习记忆处理模式", "共同学习工作结构模式", "已启用——本设备上传自己的文件", "将 DeepSeek API 密钥保存到 OpenCode", "共同学习记忆处理", "共同学习工作结构", "云存储（可选）", "默认 — 与 AI Memory 同目录", "Ver 0.1.1d（移动版）", "）：其中将创建文件夹", "应用 AIWM1-... 密钥", "保存 DeepSeek 密钥", "重置文字颜色", "AIWM 配置密钥", "重置背景颜色", "DeepSeek API 密钥", "到云端文件夹", "应用密钥", "已关闭", "已启用", "（错误）", "DeepSeek API 密钥已保存", "请粘贴 DeepSeek API 密钥", "请粘贴 AIWM1-... 密钥", "AIWM 密钥已应用", "密钥已应用：", "通用", "正在设备系统浏览器中打开", "发送错误：", "应用密钥出错：", "保存密钥出错：", "正在应用密钥…", "俄语", "正在将密钥保存到 OpenCode…", "聊天窗口", "正在输入", "学习", "共同学习", "界面主题", "街头经典", "霓虹涂鸦", "砖墙", "毒性", "粉色喷漆", "铬", "硬核", "钴蓝", "粉笔", "喷漆日落", "标准主题", "图标栏样式", "标准", "透明"], "fr": ["Conversations", "Masquer le panneau des sujets", "Rechercher des sujets", "Nouveau sujet", "Rechercher des sujets…", "Chargement des sujets…", "❤ Soutenez le projet", "Afficher/masquer le panneau des sujets", "Actualiser les données de limite d'utilisation", "Assistant", "Vos", "messages", "AI WorkStation Mobile est en train de taper", "Choisissez des emoji", "Ouvrir les paramètres généraux", "⚙ Paramètres généraux", "Joindre une photo ou un fichier", "🖼 Photo de la galerie", "📎 Joindre un fichier", "Arrêter le travail AI WorkStation Mobile en cours", "Tapez un message…", "Envoyer", "Heure, météo, calendrier et graphique LUNC/USD", "Heure", "Météo", "Ville", "Ville météo", "Rafraîchir la météo", "Chargement…", "Calendrier", "Mois précédent", "Cliquez pour revenir au mois en cours", "Mois prochain", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim", "Graphique", "Paire de crypto Binance", "Devise de base", "Pièce de monnaie, par ex. BTC", "Devise de cotation", "Monnaie, par ex. USDT", "Intervalle de bougie", "1 minute", "1 heure", "1 jour", "1 mois", "Actualisation du graphique", "10 secondes", "30 secondes", "2 minutes", "5 minutes", "10 minutes", "Graphique en chandeliers de paires de cryptomonnaies", "Activité de travail d'agent", "Activité", "Effacer le journal", "Effacer", "Masquer le panneau", "Inactif", "Le raisonnement, les outils et les événements apparaîtront ici", "Afficher tous les événements", "Tous", "Afficher le raisonnement", "Raisonnement", "Afficher les appels d'outils", "Outils", "Afficher les événements de service", "Service", "Le raisonnement, les appels d'outils et les événements de service apparaîtront ici", "Afficher/masquer le panneau d'activité", "Afficher les conversations", "◧ Sujets", "Afficher le panneau d'activité", "Activité ◧", "Annuler et fermer", "Annuler", "Confirmer l'action", "Sauvegarder", "tronqué", "entrée ", "sortie ", "cache ", "aujourd'hui ", "hier ", "Sans titre", "Sujet épinglé", "Sujet #", "Renommer le sujet", "Supprimer le sujet", "Aucun sujet trouvé", "Aucun sujet pour l'instant — créez-en un nouveau", "Échec du chargement des sujets", "Échec de la création du sujet \"GÉNÉRAL\" : ", "titre : \"GÉNÉRAL\"", "Le sujet épinglé ne peut pas être renommé", "Le sujet épinglé ne peut pas être supprimé", "Sujet: ", "Sujet : nouveau", "Échec de la création du sujet", "Le nom ne peut pas être vide", "Sujet renommé", "Attendez que la réponse actuelle soit terminée", "Supprimer le sujet ?", "et tous les messages qu'il contient seront supprimés sans récupération.", "Sujet supprimé", "Supprimer", "Fermer", "En cours", "Terminé", "Erreur", "Interrompu", "Arrêté", "Réessayer", "Autorisation requise", "En attente de votre réponse", "Connexion perdue, reconnexion…", "Connexion à OpenCode restaurée", "L'agent travaille : ", "Agent: ", "en cours", "appel", "terminé", "erreur", "en attente", "réponse", "annulé", "arrêt", "commencer", "étape", "usage", "service", "réessayer", "formulaire", "modèle", "agent", "nouveau", "général", "interrompu", "question", "Événement", "Raisonnement", "outil", "Autoriser une fois", "Autoriser toujours", "Rejeter la demande", "Autorisation: ", "demande", "Copier le code", "Copier", "Copié", "Bonjour, je suis ", "votre agent IA", "Propulsé par OpenCode · agent ", "Toi", "Entrée :\n", "Sortie :\n", "Erreur: ", "Métadonnées :\n", "Pas encore de messages texte — voir le panneau Activité à droite", "Échec du chargement des messages : ", "Thème \"GÉNÉRAL\"", "On continue dans le sujet épinglé", "Fichier : ", "Session créée", "Erreur d'envoi", "Exécution arrêtée", "Limite de modèles gratuits temporairement épuisée", "OpenCode rapporte : \"Limite d'utilisation gratuite atteinte\".", "Ce que vous pouvez faire :", "1. Passez à un autre modèle gratuit ci-dessous et réessayez.", "2. Attendez que la limite soit réinitialisée.", "3. Obtenez un abonnement OpenCode Go sur https://opencode.ai/go", "Erreur d'exécution", "Erreur inconnue", "Changer de modèle", "Modèle: ", "Après avoir changé de modèle, envoyez à nouveau le message.", "Réponse personnalisée (facultatif)", "Options supplémentaires séparées par une virgule", "Oui", "Non", "AI WorkStation Mobile pose une question – choisissez une réponse", "Envoyer la réponse", "Annuler la question", "Autorisation requise : ", "action", "Toujours", "Rejeter", "Remplissez le champ : ", "Réponse envoyée", "Formulaire annulé par l'utilisateur", "Question annulée", "Échec de l'envoi de la réponse : ", "Échec de l'annulation de la question : ", "Ouvrir d'abord un sujet", "Modèle changé en ", ". Envoyez à nouveau le message.", "Modèle modifié", "Arrêté par l'utilisateur", "Échec de l'arrêt : ", "Réponse : ", "L'exécution a commencé", "Exécution terminée", "L'exécution a échoué", "Exécution interrompue", "Étape du modèle", "Étape terminée", "L'étape a échoué", "Utilisation des jetons", "Compactage du contexte", "Tentative de reconnexion ", "Commande lancée", "Commande terminée", "Modèle sélectionné", "Agent sélectionné", "Statut de la session", "Formulaire : ", "Statut: ", "budget", "contexte ", "réponse ", " tok.", "Limite de modèle gratuit", "Limite", "Solde", "taux ", " · indisponible", "Utilisation pour la période : ", " · jetons : ", " · jour: ", " · semaine: ", " · sessions : ", " · étapes : ", "Usage:", "Jour ", "Semaine ", "Modèle actif", "Changer de modèle", "Données OpenCode en direct · cliquez pour actualiser", "Actualiser les données OpenCode", "Modèle changé : ", "Échec du changement de modèle : ", "Échec de l'ouverture de la galerie : ", "Aucune tâche pour aujourd'hui", "* Utilisez le calendrier pour ajouter des tâches", "Tâches pour aujourd'hui :", "Défaut", "Soie", "Aucun", "Lin", "Points", "Lignes", "Grille", "À partir du fichier", "Système", "Apparence: ", "Texture", "Fichier", "Couleur de fond", "Police", "(px) Taille de la police", "défaut", "Couleur du texte", "Effacé", "Réinitialiser", "Choisissez le fichier de texture", "Paramètres", "Sujets", "Chat", "Haut", "Bas", "Connexion", "Paramètres de la fenêtre Sujets", "Paramètres de discussion", "Paramètres de la fenêtre d'activité", "Paramètres de la barre supérieure", "Paramètres du panneau inférieur", "Paramètres de connexion IA", "Afficher la fenêtre des sujets", "fenêtre des sujets", "Taille de la police du chat (px)", "Marqueur AI WorkStation Mobile", "Votre marqueur de message", "Cercle", "Carré", "Triangle", "Étoile", "Barre oblique", "Dièse", "Afficher la fenêtre d'activité", "fenêtre d'activité", "Afficher la barre supérieure", "barre supérieure", "Afficher le panneau inférieur", "panneau inférieur", "Ville météo", "Moscou", "Paire de cryptomonnaies", "Intervalle du graphique", "Type de connexion", "OpenCode (service local)", "API compatible OpenAI", "Autre HTTP API", "Agent OpenCode", "Répertoire de travail", "Modèle OpenCode actuel", "non déterminé", "URL du service/API", "pour OpenCode : auto (état du service opencode)", "Clé/jeton API (pour API)", "non requis pour OpenCode", "Modèle d'API (ID)", "par ex. gpt-4o-mini (pour OpenAI/HTTP API)", "Adresse actuelle", "pas trouvé", "Fichier d'autorisation OpenCode", "OpenCode exécutable", "Test", "Tester la connexion au service", "Tester la connexion", "Entrée russe", "Ouvrez l'application dans le navigateur Android avec le clavier système", "Ouvrir dans le navigateur du téléphone", "OpenCode fonctionne pleinement (sessions, outils, SSE). Les modes compatibles OpenAI et autres HTTP API sont supprimés ; seul OpenCode est pris en charge.", "Version:", "(version mobile)", "Auteur:", "Objectif : ", "client mobile pour l'agent IA OpenCode (Build et autres agents OpenCode, répertoire de travail /root).", "Connexion:", "OpenCode fournit un chat complet, des sujets, des outils et le flux d'événements.", "Données:", "les paramètres de l'interface sont stockés localement dans le navigateur (localStorage) ; les sujets et les messages restent dans OpenCode sur l'appareil.", "Interface:", "sujets numérotés avec renommer/supprimer, chat, activité, tableau de bord (horloge, météo, calendrier des tâches, graphique), panneaux latéraux et inférieurs, style de fenêtre.", "Soutenez le projet :", "Ouvrez DonationAlerts", "DonationAlerts Code QR", "À propos", "À propos de l'application", "Réinitialiser les paramètres de l'interface", "Réinitialiser les paramètres de l'interface utilisateur", "Paramètres enregistrés", "Texture chargée : ", "Test de connexion...", "Connexion OK : ", " / réponse: ", "Erreur de connexion : ", "inconnu", "Erreur de test : ", "Ouverture dans le navigateur du téléphone", "Échec de l'ouverture du navigateur : ", "Réinitialiser les paramètres de l'interface (ville, paire, graphique, police, panneaux) ?", "Réinitialisation des paramètres de l'interface", "Aucune tâche pour cette journée", "Nouvelle tâche...", "Ajouter une tâche", "Ajouter", "Tâches pour ", "Mois en cours", "Ouvrir les tâches pour ", "Effacer", "Partiellement nuageux", "Couvert", "Brouillard", "Bruine", "Pluie", "Neige", "Averses", "Chute de neige", "Orage", "Aucune donnée", "on a l'impression ", "humidité ", "vent ", " km/h", "Météo indisponible", "aucune donnée", "indisponible", "Supprimer le fichier", "Le fichier est trop volumineux (max 20 Mo) : ", "Échec de la lecture du fichier : ", "Smileys", "Gestes", "Cœurs", "Nature", "Nourriture", "Symboles", "Exemple : quelle option choisir ?", "Option 1 – vert", "Option 2 – bleu", "Option 3 — conserver tel quel", "Choisir une option", "Sélection de photos annulée", "Aucune photo sélectionnée", "URL du service OpenCode introuvable", "L'API OpenCode répond", "Réponse OpenCode invalide : ", "L'URL de l'API n'est pas définie", "Non autorisé", "Langue", "Choisir la langue", "Langue de l'interface", "Calculatrice", "Notifications PR", "Rafraîchir", "Aucune notification PR", "Jeton GitHub introuvable", "Jeton GitHub rejeté", "GitHub API limite de débit", "Échec du chargement des notifications", "Ouvrir sur GitHub", "Relecture demandée", "Mention", "Commentaire", "Auteur", "Mention d'équipe", "Attribué", "Statut modifié", "Activité CI", "Retour arrière", "Autoriser", "OpenCode est le seul mode de connexion : sessions, outils et flux d'événements passent par le service local OpenCode. Le bouton « Tester la connexion » vérifie que le service répond.", ". Désactivé — l'échange s'arrête, les fichiers locaux restent. Vous pouvez indiquer un dossier cloud (chemin rclone, ex.", "(comme pour les structures), récupère les fichiers sur la mémoire d'autres appareils (ex. AIW) et apprend du résumé", ". Désactivé — l'échange des fichiers mémoire s'arrête, les fichiers locaux restent.", ", récupère les structures d'autres appareils (ex. AIW) et apprend du résumé", "Ouvrir l'application dans le navigateur système de l'appareil avec le clavier système", "OpenCode — fonctionnement complet du chat, des sujets, des outils et du flux d'événements.", "jetons", "agent ", "Mode d'apprentissage partagé de la mémoire", "Mode d'apprentissage partagé de la structure", "Activé — cet appareil dépose son fichier", "Enregistrer la clé API DeepSeek dans OpenCode", "Apprentissage partagé de la gestion de mémoire", "Apprentissage partagé de la structure de travail", "Stockage cloud (facultatif)", "par défaut — à côté d'AI Memory", "Ver 0.1.1d (version mobile)", ") : un dossier y sera créé", "Appliquer la clé AIWM1-...", "Enregistrer la clé DeepSeek", "Réinitialiser la couleur du texte", "Clé de configuration AIWM", "Réinitialiser la couleur de fond", "Clé API DeepSeek", "vers le dossier cloud", "Appliquer la clé", "Désactivé", "Activé", "(erreur)", "Clé API DeepSeek enregistrée", "Collez la clé API DeepSeek", "Collez la clé AIWM1-...", "Clé AIWM appliquée", "Clé appliquée : ", "GÉNÉRAL", "Ouverture dans le navigateur système de l'appareil", "Erreur d'envoi : ", "Impossible d'appliquer la clé : ", "Impossible d'enregistrer la clé : ", "Application de la clé...", "Russe", "Enregistrement de la clé dans OpenCode...", "fenêtre de chat", "écrit", "Apprentissage", "Apprentissage partagé", "Thèmes d'interface", "Classique urbain", "Tag néon", "Brique", "Toxique", "Spray rose", "Chrome", "Hardcore", "Cobalt", "Craie", "Spray coucher de soleil", "Thème standard", "Style du champ d’icônes", "Standard", "Transparent"]};
  const AIWS_FLAG_SVG = {"ru": "<svg viewBox=\"0 0 60 40\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"60\" height=\"40\" fill=\"#fff\"/><rect y=\"13.33\" width=\"60\" height=\"13.34\" fill=\"#0039a6\"/><rect y=\"26.67\" width=\"60\" height=\"13.33\" fill=\"#d52b1e\"/></svg>", "en": "<svg viewBox=\"0 0 60 40\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"60\" height=\"40\" fill=\"#012169\"/><path d=\"M0 0L60 40M60 0L0 40\" stroke=\"#fff\" stroke-width=\"8\"/><path d=\"M0 0L60 40M60 0L0 40\" stroke=\"#c8102e\" stroke-width=\"4\"/><path d=\"M30 0V40M0 20H60\" stroke=\"#fff\" stroke-width=\"13\"/><path d=\"M30 0V40M0 20H60\" stroke=\"#c8102e\" stroke-width=\"7.5\"/></svg>", "de": "<svg viewBox=\"0 0 60 40\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"60\" height=\"13.34\" fill=\"#000\"/><rect y=\"13.33\" width=\"60\" height=\"13.34\" fill=\"#dd0000\"/><rect y=\"26.67\" width=\"60\" height=\"13.33\" fill=\"#ffce00\"/></svg>", "ja": "<svg viewBox=\"0 0 60 40\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"60\" height=\"40\" fill=\"#fff\"/><circle cx=\"30\" cy=\"20\" r=\"11\" fill=\"#bc002d\"/></svg>", "zh": "<svg viewBox=\"0 0 60 40\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"60\" height=\"40\" fill=\"#de2910\"/><polygon points=\"10.00,2.00 11.57,6.84 16.66,6.84 12.54,9.83 14.11,14.66 10.00,11.67 5.89,14.66 7.46,9.83 3.34,6.84 8.43,6.84\" fill=\"#ffde00\"/><polygon points=\"20.00,1.60 20.54,3.26 22.28,3.26 20.87,4.28 21.41,5.94 20.00,4.92 18.59,5.94 19.13,4.28 17.72,3.26 19.46,3.26\" fill=\"#ffde00\"/><polygon points=\"24.00,7.60 24.54,9.26 26.28,9.26 24.87,10.28 25.41,11.94 24.00,10.92 22.59,11.94 23.13,10.28 21.72,9.26 23.46,9.26\" fill=\"#ffde00\"/><polygon points=\"24.00,15.60 24.54,17.26 26.28,17.26 24.87,18.28 25.41,19.94 24.00,18.92 22.59,19.94 23.13,18.28 21.72,17.26 23.46,17.26\" fill=\"#ffde00\"/><polygon points=\"20.00,21.60 20.54,23.26 22.28,23.26 20.87,24.28 21.41,25.94 20.00,24.92 18.59,25.94 19.13,24.28 17.72,23.26 19.46,23.26\" fill=\"#ffde00\"/></svg>", "fr": "<svg viewBox=\"0 0 60 40\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"20\" height=\"40\" fill=\"#002395\"/><rect x=\"20\" width=\"20\" height=\"40\" fill=\"#fff\"/><rect x=\"40\" width=\"20\" height=\"40\" fill=\"#ed2939\"/></svg>"};
  const AIWS_LANG_META = {
    ru: { name: 'Русский', short: 'RU' },
    en: { name: 'English', short: 'EN' },
    de: { name: 'Deutsch', short: 'DE' },
    ja: { name: '日本語', short: 'JA' },
    zh: { name: '中文', short: 'ZH' },
    fr: { name: 'Français', short: 'FR' }
  };
  const AIWS_LANG_CURRENCY = { ru: 'RUB', en: 'USD', de: 'EUR', ja: 'JPY', zh: 'CNY', fr: 'EUR' };
  const AIWS_CURRENCY_SYMBOL = { RUB: '₽', USD: '$', EUR: '€', CNY: '¥', JPY: '¥' };
  function limitCurrencyRates(data) {
    const rates = { RUB: 1 };
    const src = data && data.rates && typeof data.rates === 'object' ? data.rates : {};
    Object.keys(src).forEach((key) => {
      const value = Number(src[key]);
      if (Number.isFinite(value) && value > 0) rates[String(key).toUpperCase()] = value;
    });
    return rates;
  }
  function convertCurrency(amount, from, to, rates) {
    const value = Number(amount);
    if (!Number.isFinite(value)) return null;
    const f = String(from || '').toUpperCase();
    const t = String(to || '').toUpperCase();
    if (!f || !t) return null;
    if (f === t) return value;
    const rf = f === 'RUB' ? 1 : rates[f];
    const rt = t === 'RUB' ? 1 : rates[t];
    if (!rf || !rt) return null;
    return value * rf / rt;
  }
  function currencySymbol(code) {
    return AIWS_CURRENCY_SYMBOL[String(code || '').toUpperCase()] || '';
  }
  const I18N_REPLACEMENTS = {};
  const I18N_ATTR_APPLIED = new WeakMap();
  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  function buildReplacements(lang) {
    if (I18N_REPLACEMENTS[lang]) return I18N_REPLACEMENTS[lang];
    const map = new Map();
    const add = (from, to) => {
      if (!from || !to || from === to) return;
      if (!map.has(from)) map.set(from, to);
    };
    if (lang === 'en') {
      for (const [ru, en] of I18N_PAIRS) add(ru, en);
    } else if (lang === 'ru') {
      for (const [ru, en] of I18N_PAIRS) add(en, ru);
    } else {
      const arr = I18N_LANGS[lang] || [];
      I18N_PAIRS.forEach(([ru, en], i) => {
        const tr = arr[i] || en;
        add(ru, tr);
        add(en, tr);
      });
    }
    const entries = Array.from(map.entries()).sort((a, b) => b[0].length - a[0].length);
    const lookup = new Map(entries);
    const wordChar = '[A-Za-zА-Яа-яЁё]';
    const sources = entries.map(([from]) => {
      let src = escapeRegExp(from);
      // Do not translate a key inside another word (e.g. "Mo" inside "Mobile").
      if (/^[A-Za-zА-Яа-яЁё]/.test(from)) src = `(?<!${wordChar})` + src;
      if (/[A-Za-zА-Яа-яЁё]$/.test(from)) src = src + `(?!${wordChar})`;
      return src;
    });
    const pack = {
      regex: sources.length ? new RegExp(sources.join('|'), 'g') : null,
      lookup
    };
    I18N_REPLACEMENTS[lang] = pack;
    return pack;
  }
  function t(text) {
    if (!text) return text;
    const { regex, lookup } = buildReplacements(AIWS_LANG);
    if (!regex) return String(text);
    return String(text).replace(regex, (match) => lookup.get(match) ?? match);
  }
  const NO_TRANSLATE_SELECTOR = '.bubble, .md, .insp-content, .q-desc, textarea, input, script, style, [data-no-i18n]';
  function isNoTranslate(node) {
    const parent = node && node.parentElement;
    if (!parent || !parent.closest) return false;
    if (parent.closest('[data-i18n]')) return false;
    return !!parent.closest(NO_TRANSLATE_SELECTOR);
  }
  function translateElementAttrs(el) {
    if (!el || !el.getAttribute) return;
    let applied = I18N_ATTR_APPLIED.get(el);
    if (!applied) {
      applied = {};
      I18N_ATTR_APPLIED.set(el, applied);
    }
    for (const attr of ['title', 'placeholder', 'aria-label', 'alt']) {
      const val = el.getAttribute(attr);
      if (!val) continue;
      if (applied[attr] === val) continue;
      const tr = t(val);
      applied[attr] = tr;
      if (tr !== val) el.setAttribute(attr, tr);
    }
  }
  function translateTextNode(node) {
    if (!node) return;
    if (isNoTranslate(node)) return;
    const val = node.nodeValue;
    if (!val) return;
    if (node.__aiwsApplied === val) return;
    const tr = t(val);
    node.__aiwsApplied = tr;
    if (tr !== val) node.nodeValue = tr;
  }
  function translateDom(root) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) {
      translateTextNode(root);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
    if (root.nodeType === Node.ELEMENT_NODE) translateElementAttrs(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      translateTextNode(node);
    }
    if (root.querySelectorAll) {
      root.querySelectorAll('[title], [placeholder], [aria-label], [alt]').forEach(translateElementAttrs);
    }
  }
  function startI18nObserver() {
    if (!document.body) return;
    translateDom(document.body);
    const observer = new MutationObserver((mutations) => {
      for (const mut of mutations) {
        if (mut.type === 'childList') {
          for (const node of mut.addedNodes) translateDom(node);
        } else if (mut.type === 'characterData') {
          translateDom(mut.target);
        } else if (mut.type === 'attributes') {
          translateElementAttrs(mut.target);
        }
      }
    });
    observer.observe(document.body, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ['title', 'placeholder', 'aria-label', 'alt']
    });
  }

  const $ = (id) => document.getElementById(id);
  const els = {
    app: $('app'),
    sidebar: $('sidebar'), sideList: $('sideList'), sideSearch: $('sideSearch'),
    sideNew: $('sideNew'), sideNewBtn: $('sideNewBtn'),
    sideToggle: $('sideToggle'), sideReopen: $('sideReopen'), leftEdgeTab: $('leftEdgeTab'), leftEdgeNum: $('leftEdgeNum'),
    sideTodayDate: $('sideTodayDate'), sideTodayTasks: $('sideTodayTasks'),
    modalBackdrop: $('modalBackdrop'), modalTitle: $('modalTitle'),
    modalBody: $('modalBody'), modalOk: $('modalOk'), modalCancel: $('modalCancel'),
    limitBar: $('limitBar'), limitBadges: $('limitBadges'), limitOverall: $('limitOverall'),
    chatScroll: $('chatScroll'), chatContainer: $('chatContainer'),
    chatZoneAssistant: $('chatZoneAssistant'), chatZoneUser: $('chatZoneUser'),
    input: $('messageInput'), sendBtn: $('sendBtn'), agentProgress: $('agentProgress'),
    choiceBox: $('choiceBox'),
    stopBtn: $('stopBtn'),
    stopLabel: $('stopLabel'),
    emojiBtn: $('emojiBtn'), emojiPopover: $('emojiPopover'),
    attachBtn: $('attachBtn'), fileInput: $('fileInput'), photoInput: $('photoInput'), attachList: $('attachList'),
    attachMenu: $('attachMenu'), attachPhotoBtn: $('attachPhotoBtn'), attachFileBtn: $('attachFileBtn'),
    toast: $('toast'),
    typingIndicator: $('typingIndicator'),
    bottomTopic: $('bottomTopic'),
    bottomTopics: $('bottomTopics'), bottomInspector: $('bottomInspector'),
    bottomTop: $('bottomTop'), bottomDash: $('bottomDash'),
    limitBar: $('limitBar'), dashboardPanel: $('dashboardPanel'),
    dashClock: $('dashClock'), dashDate: $('dashDate'), dashTz: $('dashTz'),
    dashCity: $('dashCity'), dashWeather: $('dashWeather'),
    dashWeatherNow: $('dashWeatherNow'), dashWeatherRefresh: $('dashWeatherRefresh'),
    dashPairBase: $('dashPairBase'), dashPairQuote: $('dashPairQuote'), dashInterval: $('dashInterval'), dashRefresh: $('dashRefresh'),
    calPrev: $('calPrev'), calNext: $('calNext'), calTitle: $('calTitle'), calDays: $('calDays'),
    luncPrice: $('luncPrice'), luncCanvas: $('luncCanvas'),
    inspDot: $('inspDot'), inspStatus: $('inspStatus'), inspClock: $('inspClock'),
    inspDetails: $('inspDetails'), inspFilters: $('inspFilters'),
    inspScroll: $('inspScroll'), inspBody: $('inspBody'),
    inspClear: $('inspClear'), inspToggle: $('inspToggle'), inspReopen: $('inspReopen'), rightEdgeTab: $('rightEdgeTab'), rightEdgeStatus: $('rightEdgeStatus')
  };

  const state = {
    limit: null,
    activeId: null,
    generalId: null,
    agent: 'build',
    agents: [],
    newTopicPending: false,
    topics: [],
    topicsLoading: false,
    topicsRefreshTimer: null,
    modal: null,
    emojiCategory: 0,
    attachments: [],
    dash: {
      calMonth: new Date(),
      weatherCity: DEFAULT_CITY,
      pair: 'LUNCUSDT',
      interval: '1h',
      refreshMs: 120000,
      luncTimer: null,
      candles: [],
      tasks: {}
    },
    settings: {
      chatFontSize: 15,
      evaMarker: '●',
      evaMarkerColor: '#3dff8a',
      userMarker: '■',
      userMarkerColor: '#4d8dff',
      windows: {
        topics: { texture: 'default', textureData: '', bgColor: '', textColor: '', fontFamily: '', fontSize: '' },
        chat:   { texture: 'default', textureData: '', bgColor: '', textColor: '', fontFamily: '', fontSize: '' },
        insp:   { texture: 'default', textureData: '', bgColor: '', textColor: '', fontFamily: '', fontSize: '' },
        top:    { texture: 'default', textureData: '', bgColor: '', textColor: '', fontFamily: '', fontSize: '' },
        bottom: { texture: 'default', textureData: '', bgColor: '', textColor: '', fontFamily: '', fontSize: '' }
      }
    },
    busy: false,
    sending: false,
    forms: new Map(),         // formID -> pending form object
    perms: new Map(),         // requestID -> pending permission request
    freeModels: [],
    activeModel: null,
    limits: null,
    lastError: null,
    streamNodes: new Map(),   // assistantMessageID -> {root, md, text}
    pendingNode: null,
    eventSource: null,
    messages: [],
    insp: {
      filter: 'all',
      list: [],
      byKey: new Map(),
      toolNames: new Map(),     // tool id -> name
      meta: {
        statusText: 'Ожидание', statusKind: 'idle',
        startedAt: null, finishedAt: null,
        model: '', agent: '', cost: null, tokens: null
      }
    }
  };

  function loadAgentPrefs() {
    try { state.agent = localStorage.getItem('oc-chat-agent') || 'build'; } catch (_) { state.agent = 'build'; }
  }
  async function loadAgents() {
    try {
      const res = await api('/agent');
      const list = Array.isArray(res?.data) ? res.data : [];
      const prim = list.filter(a => a && a.mode === 'primary' && !a.hidden).map(a => ({ id: a.id, name: a.name || a.id, description: a.description || '' }));
      if (prim.length) state.agents = prim;
      if (!state.agents.some(a => a.id === state.agent)) state.agent = state.agents[0]?.id || 'build';
    } catch (_) {}
  }

  /* ---------------- API ---------------- */
  async function api(path, options = {}) {
    const opts = { ...options };
    if (opts.body && typeof opts.body !== 'string') {
      opts.body = JSON.stringify(opts.body);
      opts.headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    }
    const res = await fetch('/api' + path, opts);
    if (!res.ok) {
      let detail = '';
      try {
        const j = await res.json();
        detail = j?.message || j?.error?.message || (typeof j?.error === 'string' ? j.error : '') ||
          (j?.data?.message || '');
      } catch (_) {}
      throw new Error(detail || `HTTP ${res.status}`);
    }
    if (res.status === 204) return null;
    return res.json();
  }

  function toast(text) {
    els.toast.textContent = text;
    els.toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => els.toast.classList.remove('show'), 3200);
  }

  function escapeHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function safeUrl(u) {
    return /^(https?:|mailto:)/i.test(u.trim()) ? u.trim() : '#';
  }

  function short(s, n = 120) {
    s = String(s ?? '').replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n) + '…' : s;
  }

  function pretty(v, limit = 6000) {
    let s;
    if (v == null || v === '') return '';
    if (typeof v === 'string') s = v;
    else {
      try { s = JSON.stringify(v, null, 2); } catch (_) { s = String(v); }
    }
    return s.length > limit ? s.slice(0, limit) + '\n… (обрезано)' : s;
  }

  function toolContentText(content) {
    if (!content) return '';
    if (Array.isArray(content)) {
      return content.map((c) => (typeof c === 'string' ? c : c.text || pretty(c))).join('\n');
    }
    return typeof content === 'string' ? content : pretty(content);
  }

  function formatTokens(t) {
    if (!t) return '';
    const parts = [];
    if (Number.isFinite(t.input)) parts.push('вх ' + t.input);
    if (Number.isFinite(t.output)) parts.push('вых ' + t.output);
    if (t.cache && Number.isFinite(t.cache.read)) parts.push('кэш ' + t.cache.read);
    return parts.join(' · ');
  }

  function formatDuration(ms) {
    const total = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  }

  function clockTime() {
    return new Date().toLocaleTimeString(LOCALE, { hour12: false });
  }

  /* ---------------- Left sidebar: conversation topics ---------------- */
  function topicTime(ts) {
    if (!Number.isFinite(ts) || ts <= 0) return '';
    const d = new Date(ts);
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const hm = pad(d.getHours()) + ':' + pad(d.getMinutes());
    if (d.toDateString() === now.toDateString()) return 'сегодня ' + hm;
    const yest = new Date(now);
    yest.setDate(now.getDate() - 1);
    if (d.toDateString() === yest.toDateString()) return 'вчера ' + hm;
    return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + ' ' + hm;
  }

  function orderedTopics() {
    const pinned = state.topics.find((t) => t.id === state.generalId);
    const rest = state.topics.filter((t) => t.id !== state.generalId);
    return pinned ? [pinned, ...rest] : rest;
  }

  function topicNumberMap() {
    const map = new Map();
    orderedTopics().forEach((t, i) => map.set(t.id, i + 1));
    return map;
  }

  function updateLeftEdgeNum() {
    if (!els.leftEdgeNum) return;
    const num = topicNumberMap().get(state.activeId);
    els.leftEdgeNum.textContent = num ? String(num) : '–';
    els.leftEdgeTab?.setAttribute('title', num ? `Показать/скрыть панель тем · тема №${num}` : 'Показать/скрыть панель тем');
  }

  function topicRowHtml(t, pinned = false, num = 0) {
    const title = short(t.title || 'Без названия', 80);
    let time = topicTime(t.time?.updated || t.time?.created);
    if (pinned) {
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      time = 'сегодня ' + pad(now.getHours()) + ':' + pad(now.getMinutes());
    }
    const active = t.id === state.activeId;
    const id = escapeHtml(t.id);
    const actions = pinned ? '' :
      `<div class="topic-actions">` +
      `<button class="topic-act" type="button" data-act="rename" data-topic-id="${id}" title="Переименовать тему" aria-label="Переименовать тему">✎</button>` +
      `<button class="topic-act danger" type="button" data-act="delete" data-topic-id="${id}" title="Удалить тему" aria-label="Удалить тему">✕</button>` +
      `</div>`;
    const body = pinned
      ? `<span class="topic-body topic-body-inline"><span class="topic-title">${escapeHtml(title)}</span><span class="topic-meta">${escapeHtml(time)}</span></span>`
      : `<span class="topic-body"><span class="topic-title">${escapeHtml(title)}</span><span class="topic-meta">${escapeHtml(time)}</span></span>`;
    return `<div class="side-item${active ? ' active' : ''}${pinned ? ' pinned' : ''}">` +
      `<button class="side-topic" type="button" data-topic-id="${id}" title="${escapeHtml(title)}">` +
      `${pinned ? '<span class="topic-pin" title="Закреплённая тема">📌</span>' : ''}` +
      `<span class="topic-num" title="Тема №${num}">${num}</span>` +
      body + `</button>` +
      actions + `</div>`;
  }

  function renderTopics() {
    const q = ((els.sideSearch && els.sideSearch.value) || '').trim().toLowerCase();
    const matches = (t) => !q || String(t.title || '').toLowerCase().includes(q);
    const numbers = topicNumberMap();
    const pinned = state.topics.find((t) => t.id === state.generalId);
    const rest = state.topics.filter((t) => t.id !== state.generalId && matches(t));
    const parts = [];
    if (pinned && matches(pinned)) parts.push(topicRowHtml(pinned, true, numbers.get(pinned.id) || 1));
    parts.push(...rest.map((t) => topicRowHtml(t, false, numbers.get(t.id) || 0)));
    updateLeftEdgeNum();
    if (!parts.length) {
      const emptyHtml = `<div class="side-empty">${state.topics.length
        ? 'Темы не найдены' : 'Пока нет тем — создайте новую'}</div>`;
      if (els.sideList._lastHtml !== emptyHtml) {
        els.sideList.innerHTML = emptyHtml;
        els.sideList._lastHtml = emptyHtml;
      }
      updateBottomPanel();
      return;
    }
    const html = parts.join('');
    if (els.sideList._lastHtml !== html) {
      els.sideList.innerHTML = html;
      els.sideList._lastHtml = html;
    }
    updateBottomPanel();
  }

  function updateBottomPanel() {
    const active = state.topics.find((t) => t.id === state.activeId);
    if (els.bottomTopic) els.bottomTopic.textContent = active ? 'Тема: ' + (active.title || 'Без названия') : 'Тема: новая';
    updateLeftEdgeNum();
  }

  async function ensureGeneralTopic(silent = false) {
    let id = '';
    try { id = localStorage.getItem('oc-chat-general-topic') || ''; } catch (_) {}
    let topic = state.topics.find((t) => t.id === id);
    if (!topic) {
      topic = state.topics.find((t) => String(t.title || '').trim().toUpperCase() === 'ОБЩАЯ');
    }
    if (!topic) {
      try {
        const res = await api('/session', { method: 'POST', body: { title: 'ОБЩАЯ' } });
        if (res?.data?.id) {
          topic = res.data;
          state.topics.unshift(topic);
        }
      } catch (err) {
        if (!silent) toast('Не удалось создать тему «ОБЩАЯ»: ' + err.message);
        return null;
      }
    }
    if (topic) {
      state.generalId = topic.id;
      try { localStorage.setItem('oc-chat-general-topic', topic.id); } catch (_) {}
      return state.generalId;
    }
    return null;
  }

  function openDialog({ title, body, okText = 'Сохранить', danger = false, onOk, dialogClass = '' }) {
    closeDialog();
    state.modal = { onOk };
    const modalEl = els.modalBackdrop.querySelector('.modal');
    if (modalEl) modalEl.className = 'modal' + (dialogClass ? ' ' + dialogClass : '');
    els.modalTitle.textContent = title;
    els.modalBody.innerHTML = body;
    els.modalOk.textContent = okText;
    els.modalOk.classList.toggle('danger', danger);
    els.modalOk.hidden = false;
    els.modalCancel.hidden = false;
    els.modalBackdrop.hidden = false;
    const input = els.modalBody.querySelector('input');
    if (input) { input.focus(); input.select(); }
    else els.modalOk.focus();
  }

  function closeDialog() {
    state.modal = null;
    els.modalBackdrop.hidden = true;
    els.modalBody.innerHTML = '';
  }

  function languageOptionsHtml() {
    return AIWS_SUPPORTED_LANGS.map((code) => {
      const item = AIWS_LANG_META[code] || { name: code, short: code.toUpperCase() };
      const active = code === AIWS_LANG;
      return `<button type="button" class="lang-option${active ? ' active' : ''}" data-lang="${code}">
        <span class="lang-flag">${AIWS_FLAG_SVG[code] || ''}</span>
        <span class="lang-option-name">${escapeHtml(item.name)}</span>
        <span class="lang-option-code">${item.short}</span>
        <span class="lang-option-check" aria-hidden="true">✓</span>
      </button>`;
    }).join('');
  }

  function openLanguageDialog() {
    openDialog({
      title: t('Language'),
      body: `<div class="lang-list lang-list-modal" id="langList" data-no-i18n>${languageOptionsHtml()}</div>`,
      okText: t('Close'),
      dialogClass: 'modal-language',
      onOk: async () => true
    });
    els.modalCancel.hidden = true;
    document.querySelectorAll('#langList [data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.lang === AIWS_LANG) { closeDialog(); return; }
        setLanguage(btn.dataset.lang);
      });
    });
  }

  function renderLanguageUi() {
    const quickFlag = $('quickLangFlag');
    if (quickFlag) quickFlag.innerHTML = AIWS_FLAG_SVG[AIWS_LANG] || AIWS_FLAG_SVG.en;
    const quickBtn = $('quickLangBtn');
    if (quickBtn) {
      const label = t('Language');
      quickBtn.title = label;
      quickBtn.setAttribute('aria-label', label);
    }
    renderThemeUi();
  }

  /* ---------------- Graffiti themes (10) ---------------- */
  const GRAFFITI_THEME_VARS = ['--bg', '--bg-elev', '--denim-base', '--denim-sidebar', '--denim-limit', '--panel-border', '--assistant-bg', '--bg-hover', '--bg-input', '--bg-user', '--bg-chip', '--border', '--text', '--text-muted', '--text-soft', '--accent', '--accent-hover', '--accent-soft', '--code-bg', '--shadow', '--danger'];
  const GRAFFITI_THEMES = [
    { id: 'g1', name: 'Стрит-классика', accent: '#38f6ff', accent2: '#ff3ec8', base: '#101a24' },
    { id: 'g2', name: 'Неон-тег', accent: '#b6ff3b', accent2: '#ff2ed1', base: '#120a1c' },
    { id: 'g3', name: 'Кирпич', accent: '#ffd166', accent2: '#c8553d', base: '#2a140f' },
    { id: 'g4', name: 'Токсик', accent: '#d4ff00', accent2: '#9dff00', base: '#101400' },
    { id: 'g5', name: 'Розовый спрей', accent: '#ff8ad8', accent2: '#8fffe9', base: '#2a1030' },
    { id: 'g6', name: 'Хром', accent: '#dbeafe', accent2: '#ff9e3d', base: '#1a2430' },
    { id: 'g7', name: 'Хардкор', accent: '#ff4d4d', accent2: '#ffffff', base: '#0f0f0f' },
    { id: 'g8', name: 'Кобальт', accent: '#4da3ff', accent2: '#a5d8ff', base: '#0a1a33' },
    { id: 'g9', name: 'Мел', accent: '#f5f3e7', accent2: '#ffe066', base: '#14301e' },
    { id: 'g10', name: 'Спрей-закат', accent: '#ffb347', accent2: '#c084fc', base: '#2a1040' }
  ];
  function graffitiRgb(hex) {
    const value = String(hex || '').replace('#', '');
    return [parseInt(value.slice(0, 2), 16) || 0, parseInt(value.slice(2, 4), 16) || 0, parseInt(value.slice(4, 6), 16) || 0];
  }
  function graffitiMix(from, to, ratio) {
    const a = graffitiRgb(from), b = graffitiRgb(to);
    return '#' + a.map((c, i) => Math.round(c + (b[i] - c) * ratio).toString(16).padStart(2, '0')).join('');
  }
  function graffitiRgba(hex, alpha) {
    const c = graffitiRgb(hex);
    return 'rgba(' + c[0] + ', ' + c[1] + ', ' + c[2] + ', ' + alpha + ')';
  }
  function savedGraffitiId() {
    try { return localStorage.getItem('oc-chat-graffiti') || ''; } catch (_) { return ''; }
  }
  function activeGraffitiTheme() {
    const id = savedGraffitiId();
    return GRAFFITI_THEMES.find((item) => item.id === id) || null;
  }
  function applyGraffitiTheme(id) {
    const root = document.documentElement;
    const theme = GRAFFITI_THEMES.find((item) => item.id === id) || null;
    if (!theme) {
      GRAFFITI_THEME_VARS.forEach((name) => root.style.removeProperty(name));
      delete root.dataset.graffiti;
      return;
    }
    root.dataset.graffiti = theme.id;
    const set = (name, value) => root.style.setProperty(name, value);
    const base = theme.base, accent = theme.accent, accent2 = theme.accent2;
    set('--bg', base);
    set('--bg-elev', graffitiMix(base, '#ffffff', 0.06));
    set('--denim-base', graffitiMix(base, accent, 0.12));
    set('--denim-sidebar', graffitiMix(base, accent, 0.06));
    set('--denim-limit', graffitiMix(base, accent, 0.04));
    set('--panel-border', accent);
    set('--assistant-bg', graffitiMix(base, '#ffffff', 0.05));
    set('--bg-hover', graffitiMix(base, accent, 0.22));
    set('--bg-input', graffitiMix(base, '#ffffff', 0.04));
    set('--bg-user', graffitiMix(base, accent, 0.16));
    set('--bg-chip', graffitiMix(base, '#ffffff', 0.08));
    set('--border', graffitiRgba(accent, 0.3));
    set('--text', graffitiMix(base, '#ffffff', 0.94));
    set('--text-muted', graffitiMix(base, '#ffffff', 0.66));
    set('--text-soft', graffitiMix(base, '#ffffff', 0.48));
    set('--accent', accent);
    set('--accent-hover', accent2);
    set('--accent-soft', graffitiMix(base, accent, 0.22));
    set('--code-bg', graffitiMix(base, '#000000', 0.4));
    set('--shadow', '0 8px 28px rgba(0, 0, 0, 0.45)');
    set('--danger', '#ff5d6c');
  }
  function setGraffitiTheme(id) {
    try { localStorage.setItem('oc-chat-graffiti', id || ''); } catch (_) {}
    applyGraffitiTheme(id);
    renderThemeUi();
  }
  /* ---------------- Icon field (bottom widget tabs) style ---------------- */
  const TAB_STYLE_KEY = 'aiws-tab-style';
  const TAB_STYLES = [
    { id: 'normal', name: 'Обычный' },
    { id: 'transparent', name: 'Прозрачный' }
  ];
  function savedTabStyle() {
    try { return localStorage.getItem(TAB_STYLE_KEY) === 'transparent' ? 'transparent' : 'normal'; } catch (_) { return 'normal'; }
  }
  function applyTabStyle(id) {
    const style = id === 'transparent' ? 'transparent' : 'normal';
    document.body.classList.toggle('widget-tabs-transparent', style === 'transparent');
    return style;
  }
  function setTabStyle(id) {
    const style = id === 'transparent' ? 'transparent' : 'normal';
    try { localStorage.setItem(TAB_STYLE_KEY, style); } catch (_) {}
    applyTabStyle(style);
    renderTabStyleUi();
  }
  function renderTabStyleUi() {
    const list = $('tabStyleList');
    if (!list) return;
    const current = savedTabStyle();
    const cur = TAB_STYLES.find((item) => item.id === current) || TAB_STYLES[0];
    const label = $('tabStyleCurrentLabel');
    if (label) label.textContent = t(cur.name);
    list.innerHTML = TAB_STYLES.map((item) => {
      const active = item.id === current;
      return '<button type="button" class="theme-option' + (active ? ' active' : '') + '" data-tab-style="' + item.id + '" title="' + escapeHtml(t(item.name)) + '">' +
        '<span class="tab-style-preview ' + item.id + '" aria-hidden="true">' + (item.id === 'normal' ? '▦' : '◇') + '</span>' +
        '<span class="theme-option-name">' + escapeHtml(t(item.name)) + '</span>' +
        '<span class="theme-option-check" aria-hidden="true">✓</span>' +
        '</button>';
    }).join('');
    list.querySelectorAll('[data-tab-style]').forEach((btn) => {
      btn.addEventListener('click', () => setTabStyle(btn.dataset.tabStyle || 'normal'));
    });
  }

  function renderThemeUi() {
    const list = $('themeList');
    if (!list) return;
    const current = activeGraffitiTheme();
    const label = $('themeCurrentLabel');
    if (label) label.textContent = current ? t(current.name) : t('По умолчанию');
    const items = [{ id: '', name: 'Обычная тема', accent: '#4d6bfe', accent2: '#3dff8a', base: '#1c2333' }].concat(GRAFFITI_THEMES);
    list.innerHTML = items.map((item) => {
      const active = current ? current.id === item.id : item.id === '';
      return '<button type="button" class="theme-option' + (active ? ' active' : '') + '" data-theme="' + item.id + '" title="' + escapeHtml(t(item.name)) + '">' +
        '<span class="theme-swatch" style="--sw1:' + item.accent + ';--sw2:' + item.accent2 + ';--sw3:' + item.base + '" aria-hidden="true"></span>' +
        '<span class="theme-option-name">' + escapeHtml(t(item.name)) + '</span>' +
        '<span class="theme-option-check" aria-hidden="true">✓</span>' +
        '</button>';
    }).join('');
    list.querySelectorAll('[data-theme]').forEach((btn) => {
      btn.addEventListener('click', () => setGraffitiTheme(btn.dataset.theme || ''));
    });
    renderTabStyleUi();
  }

  function setLanguage(code) {
    if (!AIWS_SUPPORTED_LANGS.includes(code)) return;
    try { localStorage.setItem('aiws-lang', code); } catch (_) {}
    const url = new URL(location.href);
    url.searchParams.set('lang', code);
    location.replace(url.toString());
  }

  function dialogInput() {
    return els.modalBody.querySelector('input');
  }

  function renameTopic(id) {
    if (id === state.generalId) { toast('Закреплённую тему «ОБЩАЯ» нельзя переименовать'); return; }
    const topic = state.topics.find((t) => t.id === id);
    if (!topic) return;
    openDialog({
      title: 'Переименовать тему',
      body: `<input class="modal-input" id="modalTopicTitle" type="text" maxlength="120" value="${escapeHtml(topic.title || 'Без названия')}">`,
      okText: 'Сохранить',
      onOk: async () => {
        const title = dialogInput().value.trim();
        if (!title) { toast('Название не может быть пустым'); return false; }
        await api('/session/' + encodeURIComponent(id), { method: 'PATCH', body: { title } });
        topic.title = title;
        renderTopics();
        scheduleTopicsRefresh();
        toast('Тема переименована');
        return true;
      }
    });
  }

  function deleteTopic(id) {
    if (id === state.generalId) { toast('Закреплённую тему «ОБЩАЯ» нельзя удалить'); return; }
    const topic = state.topics.find((t) => t.id === id);
    if (!topic) return;
    if (state.busy && state.activeId === id) {
      toast('Дождитесь завершения текущего ответа');
      return;
    }
    openDialog({
      title: 'Удалить тему?',
      body: `<p class="modal-text">«${escapeHtml(short(topic.title || 'Без названия', 100))}» и все сообщения в ней будут удалены без возможности восстановления.</p>`,
      okText: 'Удалить',
      danger: true,
      dialogClass: 'modal-topic-delete',
      onOk: async () => {
        await api('/session/' + encodeURIComponent(id), { method: 'DELETE' });
        state.topics = state.topics.filter((t) => t.id !== id);
        if (state.activeId === id) {
          state.activeId = null;
          try { localStorage.setItem('oc-chat-active-topic', ''); } catch (_) {}
          renderWelcome();
          insClear({ keepPermissions: true });
          insSetStatus('Ожидание', 'idle');
          insRenderMeta();
        }
        renderTopics();
        toast('Тема удалена');
        return true;
      }
    });
  }

  async function loadTopics() {
    if (state.topicsLoading) return false;
    state.topicsLoading = true;
    try {
      const res = await api('/session?limit=100');
      const items = res?.data || [];
      items.sort((a, b) => (b.time?.updated || 0) - (a.time?.updated || 0));
      state.topics = items;
      if (!state.generalId) {
        const g = items.find((t) => String(t.title || '').trim().toUpperCase() === 'ОБЩАЯ');
        if (g) state.generalId = g.id;
      }
      if (state.activeId && !items.some((t) => t.id === state.activeId)) {
        const fallback = state.generalId || (items[0]?.id || '');
        if (fallback) {
          state.activeId = fallback;
          try { localStorage.setItem('oc-chat-active-topic', fallback); } catch (_) {}
          resetSessionViewState();
          renderTopics();
          state._lastMsgSig = '';
          loadMessages(fallback, true).catch(() => {});
          syncSessionState(fallback).catch(() => {});
          return true;
        }
        state.activeId = null;
        try { localStorage.setItem('oc-chat-active-topic', ''); } catch (_) {}
      }
      renderTopics();
      return true;
    } catch (_) {
      if (!state.topics.length) {
        els.sideList.innerHTML = '<div class="side-empty">Не удалось загрузить темы</div>';
      }
      return false;
    } finally {
      state.topicsLoading = false;
    }
  }

  function scheduleTopicsRefresh() {
    clearTimeout(state.topicsRefreshTimer);
    state.topicsRefreshTimer = setTimeout(loadTopics, 400);
  }

  function resetSessionViewState() {
    state.forms.clear();
    state.perms.clear();
    state.lastError = null;
    setBusy(false);
  }

  function selectTopic(id) {
    if (id === state.activeId && !state.newTopicPending) return;
    state.newTopicPending = false;
    state.activeId = id;
    resetSessionViewState();
    try { localStorage.setItem('oc-chat-active-topic', id); } catch (_) {}
    renderTopics();
    state._lastMsgSig = '';
    loadMessages(id, true);
    syncSessionState(id);
  }

  function newTopic() {
    state.newTopicPending = true;
    state.activeId = null;
    resetSessionViewState();
    try { localStorage.setItem('oc-chat-active-topic', ''); } catch (_) {}
    renderWelcome();
    insClear({ keepPermissions: true });
    insSetStatus('Ожидание', 'idle');
    insRenderMeta();
    renderTopics();
    els.input.focus();
  }

  function updateComposerLift() {
    const openPanel = document.querySelector('.widget-panel.open');
    const hidden = !els.dashboardPanel || els.dashboardPanel.classList.contains('widgets-off');
    if (!openPanel || hidden) {
      document.documentElement.style.setProperty('--composer-extra', '0px');
      return;
    }
    const tab = openPanel.querySelector('.widget-tab');
    const tabH = tab ? tab.offsetHeight : 0;
    const panelH = openPanel.offsetHeight;
    const lift = parseFloat(getComputedStyle(openPanel).getPropertyValue('--widget-lift')) || 0;
    const kb = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kb-offset')) || 0;
    const base = 84;
    const gap = 8;
    const extra = Math.max(0, Math.ceil(lift + kb + panelH + tabH + gap - base));
    document.documentElement.style.setProperty('--composer-extra', extra + 'px');
    requestAnimationFrame(positionEdgeTabs);
  }

  let lastWindowHeight = window.innerHeight;
  function updateKeyboardOffset() {
    const vv = window.visualViewport;
    const ae = document.activeElement;
    const editing = !!ae && (ae.tagName === 'TEXTAREA' || ae.tagName === 'INPUT' || ae.isContentEditable);
    let kb = 0;
    if (editing && vv) {
      kb = Math.max(0, window.innerHeight - vv.height - (vv.offsetTop || 0));
      if (kb < 60) kb = 0;
    }
    if (!editing) lastWindowHeight = window.innerHeight;
    const shrunk = editing && window.innerHeight < lastWindowHeight - 120;
    document.documentElement.style.setProperty('--kb-offset', Math.round(kb) + 'px');
    document.documentElement.classList.toggle('kb-open', kb > 0 || shrunk);
    updateComposerLift();
  }

  function positionEdgeTabs() {
    const composer = document.querySelector('.composer-row') || document.querySelector('.composer-wrap');
    const insp = document.querySelector('.inspector');
    if (!composer) return;
    const cr = composer.getBoundingClientRect();
    const centerY = cr.top + cr.height / 2;
    const pairs = [[els.leftEdgeTab, els.sidebar], [els.rightEdgeTab, insp]];
    for (const [tab, panel] of pairs) {
      if (!tab || !panel) continue;
      const pr = panel.getBoundingClientRect();
      const h = tab.offsetHeight || 64;
      const pad = 8;
      let top = centerY - pr.top - h / 2;
      if (Number.isFinite(pr.height) && pr.height > 0) {
        const maxTop = Math.max(pad, pr.height - h - pad);
        top = Math.max(pad, Math.min(maxTop, top));
      }
      tab.style.top = Math.round(top) + 'px';
    }
  }

  function closeWidgetPanels() {
    document.querySelectorAll('.widget-panel.open').forEach((p) => p.classList.remove('open'));
    updateComposerLift();
  }

  function hideRuKeyboardForPanel() {
    if (els.ruKeyboard && !els.ruKeyboard.hidden) {
      ruAutoDismissed = true;
      toggleRuKeyboard(false);
    }
  }

  function sideSetHidden(hidden, opts = {}) {
    if (!hidden) {
      if (opts.exclusive !== false && !els.app.classList.contains('inspector-hidden')) insSetHidden(true);
      closeWidgetPanels();
      hideRuKeyboardForPanel();
    }
    els.app.classList.toggle('sidebar-hidden', hidden);
    els.bottomTopics?.classList.toggle('on', !hidden);
    els.bottomTopics?.classList.toggle('off', hidden);
    try { localStorage.setItem('oc-chat-sidebar-hidden', hidden ? '1' : '0'); } catch (_) {}
    requestAnimationFrame(positionEdgeTabs);
  }

  /* ---------------- Right inspector ---------------- */
  function insSetStatus(text, kind = 'idle') {
    const m = state.insp.meta;
    m.statusText = text;
    m.statusKind = kind;
    if (kind === 'running' && !m.startedAt) m.startedAt = Date.now();
    if (kind !== 'running') m.finishedAt = Date.now();
    insRenderMeta();
    if (els.agentProgress) {
      els.agentProgress.hidden = kind !== 'running';
      if (kind === 'running') els.agentProgress.textContent = 'Агент работает: ' + text + '…';
    }
  }

  function insSetMeta(patch) {
    Object.assign(state.insp.meta, patch);
    insRenderMeta();
  }

  function setTextIfChanged(el, text) {
    if (el && el.textContent !== text) el.textContent = text;
  }
  function setClassIfChanged(el, cls) {
    if (el && el.className !== cls) el.className = cls;
  }
  function insRenderMeta() {
    const m = state.insp.meta;
    setTextIfChanged(els.inspStatus, m.statusText);
    setClassIfChanged(els.inspStatus, 'insp-status' + (m.statusKind === 'running' ? ' running' : m.statusKind === 'error' ? ' error' : ''));
    setClassIfChanged(els.inspDot, 'insp-dot' + (m.statusKind === 'running' ? ' running' : m.statusKind === 'error' ? ' error' : ''));
    if (els.rightEdgeStatus) {
      setClassIfChanged(els.rightEdgeStatus, 'edge-work-status' + (m.statusKind === 'running' ? ' running' : m.statusKind === 'error' ? ' error' : ''));
    }
    if (els.rightEdgeTab) {
      const label = m.statusKind === 'running' ? 'выполняется' : m.statusKind === 'error' ? 'ошибка' : 'ожидание';
      const title = `Показать/скрыть панель хода работы · ${label}`;
      if (els.rightEdgeTab.title !== title) els.rightEdgeTab.title = title;
    }

    if (m.startedAt) {
      const end = m.statusKind === 'running' ? Date.now() : (m.finishedAt || Date.now());
      setTextIfChanged(els.inspClock, formatDuration(end - m.startedAt));
    } else {
      setTextIfChanged(els.inspClock, '');
    }

    const bits = [];
    if (m.model) bits.push(m.model);
    if (m.agent) bits.push('агент ' + m.agent);
    const tok = formatTokens(m.tokens);
    if (tok) bits.push(tok);
    if (Number.isFinite(m.cost)) bits.push('$' + m.cost.toFixed(4));
    setTextIfChanged(els.inspDetails, bits.length ? bits.join(' · ') : 'Мысли, инструменты и события появятся здесь');
  }

  function insIsNearBottom() {
    return els.inspScroll.scrollHeight - els.inspScroll.scrollTop - els.inspScroll.clientHeight < 120;
  }

  function insScrollBottom(force = false) {
    if (force || insIsNearBottom()) els.inspScroll.scrollTop = els.inspScroll.scrollHeight;
  }

  function insSummaryHtml(e) {
    return `<span class="insp-ico">${escapeHtml(e.icon)}</span>` +
      `<span class="insp-sum"><span class="insp-title">${escapeHtml(e.title)}</span>` +
      `<span class="insp-preview">${escapeHtml(short(e.preview, 110))}</span></span>` +
      (e.tag ? `<span class="insp-tag ${escapeHtml(e.tagClass || '')}">${escapeHtml(e.tag)}</span>` : '') +
      `<span class="insp-time">${escapeHtml(e.time)}</span>`;
  }

  function insContentHtml(e) {
    if (e.html) return e.content;
    return e.content ? `<pre class="insp-pre">${escapeHtml(e.content)}</pre>` : '';
  }

  function insEnsureVisible(e) {
    const visible = state.insp.filter === 'all' || state.insp.filter === e.category;
    e.el.dataset.hidden = visible ? '0' : '1';
  }

  function insAdd(o) {
    const key = o.key || ('evt-' + Date.now() + '-' + Math.random());
    const existing = state.insp.byKey.get(key);
    const entry = existing || {
      key, category: o.category || 'service', time: clockTime(), el: null, summary: null, body: null
    };
    entry.icon = o.icon ?? (entry.icon || '•');
    entry.title = o.title ?? (entry.title || 'Событие');
    entry.tag = o.tag !== undefined ? o.tag : (entry.tag || '');
    entry.tagClass = o.tagClass !== undefined ? o.tagClass : (entry.tagClass || '');
    entry.preview = o.preview !== undefined ? o.preview : (entry.preview || '');
    entry.content = o.content !== undefined ? o.content : (entry.content || '');
    entry.html = o.html !== undefined ? o.html : (entry.html || false);
    if (o.open !== undefined) entry.open = o.open;

    const nearBottom = insIsNearBottom();
    if (!existing) {
      const details = document.createElement('details');
      details.className = 'insp-entry insp-' + entry.category;
      details.dataset.key = key;
      if (entry.open) details.open = true;
      const summary = document.createElement('summary');
      const body = document.createElement('div');
      body.className = 'insp-content';
      details.append(summary, body);
      entry.el = details;
      entry.summary = summary;
      entry.body = body;
      els.inspBody.querySelector('.insp-empty')?.remove();
      els.inspBody.appendChild(details);
      state.insp.list.push(entry);
      state.insp.byKey.set(key, entry);
      insEnsureVisible(entry);
    }
    entry.summary.innerHTML = insSummaryHtml(entry);
    entry.body.innerHTML = insContentHtml(entry);
    if (entry.open) entry.el.open = true;

    // Bound journal size, never evict pending permission entries
    if (state.insp.list.length > 260) {
      const idx = state.insp.list.findIndex((x) => !x.el.dataset.permId);
      if (idx !== -1) {
        const drop = state.insp.list.splice(idx, 1)[0];
        drop.el.remove();
        state.insp.byKey.delete(drop.key);
      }
    }
    insScrollBottom(nearBottom);
    if (state.busy && els.agentProgress && o.title) {
      els.agentProgress.hidden = false;
      els.agentProgress.textContent = 'Агент: ' + o.title + (o.preview ? ' — ' + short(o.preview, 90) : '');
    }
    return entry;
  }

  function insClear(opts = {}) {
    const keep = opts.keepPermissions !== false;
    const only = opts.only ? new Set(opts.only) : null;
    state.insp.list = state.insp.list.filter((e) => {
      if (only && !only.has(e.category)) return true;
      if (keep && e.el.dataset.permId) return true;
      e.el.remove();
      state.insp.byKey.delete(e.key);
      return false;
    });
    if (!state.insp.list.length) {
      els.inspBody.innerHTML = '<div class="insp-empty">Здесь появятся размышления, вызовы инструментов и служебные события</div>';
    }
  }

  function insApplyFilter(filter) {
    state.insp.filter = filter;
    for (const chip of els.inspFilters.querySelectorAll('.insp-chip')) {
      chip.classList.toggle('active', chip.dataset.filter === filter);
    }
    for (const entry of state.insp.list) insEnsureVisible(entry);
    try { localStorage.setItem('oc-chat-insp-filter', filter); } catch (_) {}
  }

  function insSetHidden(hidden, opts = {}) {
    if (!hidden) {
      if (opts.exclusive !== false && !els.app.classList.contains('sidebar-hidden')) sideSetHidden(true);
      closeWidgetPanels();
      hideRuKeyboardForPanel();
    }
    els.app.classList.toggle('inspector-hidden', hidden);
    els.bottomInspector?.classList.toggle('on', !hidden);
    els.bottomInspector?.classList.toggle('off', hidden);
    try { localStorage.setItem('oc-chat-insp-hidden', hidden ? '1' : '0'); } catch (_) {}
    requestAnimationFrame(positionEdgeTabs);
  }

  function dashSetHidden(hidden) {
    if (els.dashboardPanel) els.dashboardPanel.classList.toggle('widgets-off', hidden);
    if (hidden) closeWidgetPanels();
    els.bottomDash?.classList.toggle('on', !hidden);
    els.bottomDash?.classList.toggle('off', hidden);
    try { localStorage.setItem('oc-chat-widgets-hidden', hidden ? '1' : '0'); } catch (_) {}
    if (!hidden) setTimeout(drawLuncChart, 0);
    requestAnimationFrame(positionEdgeTabs);
    setTimeout(positionEdgeTabs, 260);
  }

  function topSetHidden(hidden) {
    els.limitBar.classList.toggle('hidden', hidden);
    els.bottomTop?.classList.toggle('on', !hidden);
    els.bottomTop?.classList.toggle('off', hidden);
    try { localStorage.setItem('oc-chat-top-hidden', hidden ? '1' : '0'); } catch (_) {}
    requestAnimationFrame(positionEdgeTabs);
  }

  function insService(o) {
    return insAdd({ category: 'service', icon: '⚙', ...o });
  }

  function insReasoning(mid, ordinal, text, done) {
    const key = `reason-${mid || '?'}-${ordinal ?? 0}`;
    const body = pretty(text, 12000);
    insAdd({
      key, category: 'reasoning', icon: '💭', title: 'Размышление',
      tag: done ? 'готово' : 'печатает', tagClass: done ? '' : 'running',
      preview: short(body, 110), content: body,
      open: false
    });
  }

  function insToolEvent(type, d) {
    const id = d.id || '?';
    const key = 'tool-' + id;
    const mid = d.assistantMessageID;
    if (type === 'session.tool.input.started') {
      state.insp.toolNames.set(id, d.name || 'инструмент');
      insAdd({
        key, category: 'tool', icon: '🔧', title: d.name || 'инструмент',
        tag: 'вызов', tagClass: 'running', preview: '', content: '',
        contentKey: 'input-' + (mid || '') + '-' + id
      });
      return;
    }
    const name = state.insp.toolNames.get(id) || 'инструмент';
    if (type === 'session.tool.input.delta') {
      const e = state.insp.byKey.get(key);
      if (e) {
        e.content = short(e.content + (d.delta || ''), 6000);
        insAdd({ key, preview: short(e.content, 110), content: short(e.content, 6000), tag: 'вызов', tagClass: 'running' });
      }
      return;
    }
    if (type === 'session.tool.input.ended') {
      insAdd({ key, title: name, preview: short(d.text, 110), content: short(d.text, 6000), tag: 'вызов', tagClass: 'running' });
      return;
    }
    if (type === 'session.tool.called') {
      const input = pretty(d.input, 4000);
      insAdd({
        key, title: name, tag: d.executed === false ? 'готово' : 'выполняется',
        tagClass: d.executed === false ? '' : 'running',
        preview: short(input, 110), content: input
      });
      return;
    }
    if (type === 'session.tool.progress') {
      const meta = pretty(d.metadata, 1500);
      insAdd({ key, title: name, tag: 'выполняется', tagClass: 'running', preview: short(meta, 110), content: meta });
      return;
    }
    if (type === 'session.tool.success') {
      const out = toolContentText(d.content);
      const meta = d.metadata ? '\n\nМетаданные:\n' + pretty(d.metadata, 1500) : '';
      insAdd({ key, title: name, tag: 'готово', tagClass: 'ok', preview: short(out, 110), content: short(out + meta, 8000) });
      return;
    }
    if (type === 'session.tool.failed') {
      const err = pretty(d.error, 2000);
      const out = toolContentText(d.content);
      const text = 'Ошибка: ' + err + (out ? '\n\n' + out : '');
      insAdd({ key, title: name, tag: 'ошибка', tagClass: 'error', preview: short(text, 110), content: short(text, 8000) });
    }
  }

  function insPermission(data, active) {
    const key = 'perm-' + data.id;
    const resText = (data.resources || []).join('\n') || data.message || '';
    const buttons = active ? `<div class="insp-perm-actions" data-i18n>
        <button class="insp-perm-btn primary" type="button" title="Разрешить один раз" data-perm-decision="once" data-perm-id="${escapeHtml(data.id)}" data-session-id="${escapeHtml(data.sessionID)}">Разрешить</button>
        <button class="insp-perm-btn" type="button" title="Разрешить всегда" data-perm-decision="always" data-perm-id="${escapeHtml(data.id)}" data-session-id="${escapeHtml(data.sessionID)}">Всегда</button>
        <button class="insp-perm-btn danger" type="button" title="Отклонить запрос" data-perm-decision="reject" data-perm-id="${escapeHtml(data.id)}" data-session-id="${escapeHtml(data.sessionID)}">Отклонить</button>
      </div>` : '';
    const entry = insAdd({
      key, category: 'service', icon: '🔐',
      title: 'Разрешение: ' + (data.action || 'запрос'),
      tag: active ? 'ожидание' : 'ответ', tagClass: active ? 'running' : '',
      preview: short(resText, 110),
      content: `<div class="insp-perm-res">${escapeHtml(short(resText, 1200))}</div>${buttons}`,
      html: true, open: active
    });
    entry.el.dataset.permId = data.id;
  }

  /* ---------------- Markdown ---------------- */
  function renderMarkdown(src) {
    if (!src) return '';
    const placeholders = [];
    const stash = (html) => {
      placeholders.push(html);
      return `\u0000P${placeholders.length - 1}\u0000`;
    };

    let text = String(src).replace(/\r\n/g, '\n');
    // Fenced code blocks
    text = text.replace(/```([a-zA-Z0-9_+#.-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      return stash(
        `<div class="code-block"><div class="code-head"><span>${escapeHtml(lang || 'code')}</span>` +
        `<button class="copy-code" type="button" title="Скопировать код">Копировать</button></div>` +
        `<pre><code>${escapeHtml(code.replace(/\n$/, ''))}</code></pre></div>`
      );
    });
    // Inline code
    text = text.replace(/`([^`\n]+)`/g, (_, code) =>
      stash(`<code>${escapeHtml(code)}</code>`));

    text = escapeHtml(text);

    // Inline formatting
    text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) =>
      `<a href="${escapeHtml(safeUrl(url))}" target="_blank" rel="noopener">${label}</a>`);
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');

    const lines = text.split('\n');
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) { i++; continue; }
      if (/^\u0000P\d+\u0000$/.test(line.trim())) { out.push(line.trim()); i++; continue; }
      if (/^---+$/.test(line.trim())) { out.push('<hr>'); i++; continue; }
      const h = line.match(/^(#{1,3})\s+(.*)$/);
      if (h) { out.push(`<h${h[1].length}>${h[2]}</h${h[1].length}>`); i++; continue; }
      if (/^&gt;\s?/.test(line)) {
        const buf = [];
        while (i < lines.length && /^&gt;\s?/.test(lines[i])) {
          buf.push(lines[i].replace(/^&gt;\s?/, '')); i++;
        }
        out.push(`<blockquote>${buf.join('<br>')}</blockquote>`);
        continue;
      }
      if (/^\s*[-*+]\s+/.test(line)) {
        const buf = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          buf.push(`<li>${lines[i].replace(/^\s*[-*+]\s+/, '')}</li>`); i++;
        }
        out.push(`<ul>${buf.join('')}</ul>`);
        continue;
      }
      if (/^\s*\d+[.)]\s+/.test(line)) {
        const buf = [];
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
          buf.push(`<li>${lines[i].replace(/^\s*\d+[.)]\s+/, '')}</li>`); i++;
        }
        out.push(`<ol>${buf.join('')}</ol>`);
        continue;
      }
      const para = [];
      while (i < lines.length && lines[i].trim() &&
             !/^#{1,3}\s/.test(lines[i]) && !/^\s*[-*+]\s+/.test(lines[i]) &&
             !/^\s*\d+[.)]\s+/.test(lines[i]) && !/^&gt;\s?/.test(lines[i]) &&
             !/^\u0000P\d+\u0000$/.test(lines[i].trim())) {
        para.push(lines[i]); i++;
      }
      if (para.length) out.push(`<p>${para.join('<br>')}</p>`);
      else i++;
    }

    let html = out.join('');
    html = html.replace(/\u0000P(\d+)\u0000/g, (_, n) => placeholders[Number(n)]);
    return html;
  }

  /* ---------------- Messages rendering (chat = text only) ---------------- */
  function isNearBottom() {
    const el = els.chatZoneAssistant;
    return el.scrollHeight - el.scrollTop - el.clientHeight < 140;
  }
  function scrollBottom(force = false) {
    if (force || isNearBottom()) {
      for (const z of [els.chatZoneAssistant, els.chatZoneUser]) z.scrollTop = z.scrollHeight;
    }
  }

  function welcomeHtml() {
    return `<div class="welcome">
      <div class="welcome-brand"><span class="brand-emblem" aria-hidden="true"><span></span><span></span></span>AI WorkStation Mobile</div>
      <h1>Привет, я <span>твой ИИ-агент</span></h1>
      <p>Работаю через OpenCode · агент ${escapeHtml(state.agent || 'build')}${state.activeModel ? ' · ' + escapeHtml(state.activeModel.modelID || '') : ''}</p>
    </div>`;
  }

  function renderWelcome() {
    els.chatZoneAssistant.innerHTML = welcomeHtml();
    els.chatZoneUser.innerHTML = '';
  }

  function clearPending() {
    if (state.pendingNode && state.pendingNode !== els.typingIndicator) state.pendingNode.remove();
    state.pendingNode = null;
    if (els.typingIndicator) els.typingIndicator.hidden = true;
  }

  function createAssistantNode(mid) {
    clearPending();
    const root = document.createElement('div');
    root.className = 'msg assistant';
    root.dataset.mid = mid || '';
    root.innerHTML = `<div class="avatar-sm assistant"><img src="/icon.svg" alt="AI WorkStation Mobile"></div>
      <div class="msg-body"><div class="md"></div></div>`;
    els.chatZoneAssistant.appendChild(root);
    const node = {
      root,
      md: root.querySelector('.md'),
      text: ''
    };
    if (mid) state.streamNodes.set(mid, node);
    scrollBottom();
    return node;
  }

  function showTyping() {
    if (state.pendingNode || state.streamNodes.size) return;
    clearPending();
    els.typingIndicator.hidden = false;
    state.pendingNode = els.typingIndicator;
  }

  function addUserBubble(text, attachments = []) {
    const att = attachments.length
      ? `<div class="bubble-att">${attachments.map((a) => `<span>📎 ${escapeHtml(a.name)}</span>`).join('')}</div>`
      : '';
    const root = document.createElement('div');
    root.className = 'msg user';
    root.innerHTML = `<div class="avatar-sm user"><img src="/icon-user.svg" alt="Вы"></div>` +
      `<div class="msg-body"><div class="bubble">${escapeHtml(text)}${att}</div></div>`;
    els.chatZoneUser.appendChild(root);
    scrollBottom(true);
  }

  function appendDelta(mid, delta) {
    let node = state.streamNodes.get(mid);
    if (!node && !String(delta || '').trim()) return;
    if (!node) node = createAssistantNode(mid);
    node.text += delta;
    state._busySince = Date.now();
    // Repaint at most once per animation frame so streaming doesn't flicker the chat.
    if (!node._renderRaf) {
      node._renderRaf = requestAnimationFrame(() => {
        node._renderRaf = 0;
        node.md.innerHTML = renderMarkdown(node.text);
        scrollBottom();
      });
    }
  }

  function populateInspectorFromParts(m) {
    const parts = m.content || [];
    let reasoningIdx = 0;
    for (const p of parts) {
      if (p.type === 'reasoning') {
        insReasoning(m.id, reasoningIdx++, p.text || '', true);
      } else if (p.type === 'tool') {
        const st = p.state || {};
        const name = p.name || p.tool || 'инструмент';
        const input = pretty(st.input ?? p.input, 4000);
        const out = toolContentText(st.content || st.output);
        const err = st.error ? pretty(st.error, 2000) : '';
        const status = st.status || 'completed';
        const failed = status === 'error' || !!err;
        const content = [input && 'Вход:\n' + input, out && 'Выход:\n' + out, err && 'Ошибка: ' + err]
          .filter(Boolean).join('\n\n');
        insAdd({
          key: 'tool-' + (p.id || `${m.id}-${name}`),
          category: 'tool', icon: '🔧', title: name,
          tag: failed ? 'ошибка' : 'готово', tagClass: failed ? 'error' : 'ok',
          preview: short(input || out, 110), content: short(content, 8000)
        });
      }
    }
  }

  function renderMessages(items) {
    state.streamNodes.clear();
    clearPending();
    insClear({ keepPermissions: true, only: ['reasoning', 'tool'] });
    if (!items.length && !state.lastError && !state.forms.size && !state.perms.size) {
      renderWelcome();
      return;
    }
    els.chatZoneAssistant.innerHTML = '';
    els.chatZoneUser.innerHTML = '';
    let rendered = 0;
    for (const m of items) {
      if (m.type === 'user') {
        const text = m.text || '';
        if (!text.trim()) continue;
        addUserBubble(text);
        rendered++;
      } else if (m.type === 'assistant') {
        const text = (m.content || []).filter((p) => p.type === 'text').map((p) => p.text).join('\n\n');
        populateInspectorFromParts(m);
        if (!text.trim()) continue;
        const root = document.createElement('div');
        root.className = 'msg assistant';
        root.innerHTML = `<div class="avatar-sm assistant"><img src="/icon.svg" alt="AI WorkStation Mobile"></div>
          <div class="msg-body"><div class="md">${renderMarkdown(text)}</div></div>`;
        els.chatZoneAssistant.appendChild(root);
        rendered++;
      }
    }
    if (!rendered && !state.lastError && !state.forms.size && !state.perms.size) {
      els.chatZoneAssistant.innerHTML = '<div class="chat-empty-note">Текстовых сообщений пока нет — подробности в панели «Ход работы» справа</div>';
    }
    renderPendingInteractions();
    scrollBottom(true);
  }

  async function loadMessages(sessionId, force = false) {
    try {
      // Забираем последние сообщения (desc), затем разворачиваем в хронологический порядок:
      // при order=asc&limit=100 после 100-го сообщения новые ответы перестают попадать в выборку.
      const res = await api(`/session/${encodeURIComponent(sessionId)}/message?limit=100&order=desc`);
      const items = (res.data || []).slice().reverse();
      if (state.activeId !== sessionId) return;
      // While the assistant is streaming text, deltas are already appended to the DOM;
      // a full poll re-render here would make the chat blink every few seconds.
      if (!force && state.busy && state.streamNodes.size > 0) return;
      const sig = sessionId + '|' + items.map((m) => {
        const c = Array.isArray(m.content) ? m.content : [];
        const text = m.type === 'user' ? (m.text || '') : c.filter((x) => x.type === 'text').map((x) => x.text || '').join('\n');
        return (m.id || '') + ':' + (m.type || '') + ':' + text.length + ':' + text.slice(-40);
      }).join('|');
      if (!force && state._lastMsgSig === sig) return;
      state._lastMsgSig = sig;
      renderMessages(items);
    } catch (err) {
      toast('Не удалось загрузить сообщения: ' + err.message);
    }
  }

  function syncSendButton() {
    const hasText = !!els.input.value.trim() || state.attachments.length > 0;
    els.sendBtn.classList.toggle('has-text', hasText);
    els.sendBtn.disabled = state.sending || !hasText;
    if (els.stopBtn) els.stopBtn.hidden = !state.busy;
    if (els.stopLabel) els.stopLabel.hidden = !state.busy;
  }

  function setBusy(busy) {
    state.busy = busy;
    state._busySince = busy ? (state._busySince || Date.now()) : 0;
    syncSendButton();
    if (!busy) clearPending();
  }

  function capitalizeInput() {
    const el = els.input;
    const v = el.value;
    const m = v.match(/^(\s*)(\S)/);
    if (!m) return;
    const idx = m[1].length;
    const up = m[2].toUpperCase();
    if (up === m[2]) return;
    const start = el.selectionStart, end = el.selectionEnd;
    el.value = v.slice(0, idx) + up + v.slice(idx + 1);
    if (start != null) {
      el.setSelectionRange(start >= idx ? Math.max(start, idx + 1) : start,
                           end >= idx ? Math.max(end, idx + 1) : end);
    }
  }

  /* ---------------- Send ---------------- */
  async function sendMessage() {
    capitalizeInput();
    const text = els.input.value.trim();
    const files = state.attachments.slice();
    if ((!text && !files.length) || state.sending) return;
    const wasBusy = state.busy;
    els.input.value = '';
    els.input.style.height = 'auto';
    state.attachments = [];
    renderAttachments();
    clearLastError();
    document.querySelectorAll('[data-error-card]').forEach((n) => n.remove());
    if (!els.choiceBox.hidden) {
      els.choiceBox.hidden = true;
      try { localStorage.setItem('oc-chat-pending-choice', 'done'); localStorage.setItem('oc-chat-demo-choice', 'done4'); } catch (_) {}
    }
    addUserBubble(text, files);
    if (!wasBusy) showTyping();
    setBusy(true);
    insSetStatus('Работает', 'running');
    state.sending = true;
    syncSendButton();

    try {
      if (!state.activeId && !state.newTopicPending) {
        await ensureGeneralTopic();
        if (state.generalId) {
          state.activeId = state.generalId;
          try { localStorage.setItem('oc-chat-active-topic', state.activeId); } catch (_) {}
          renderTopics();
          insService({ title: 'Тема «ОБЩАЯ»', preview: 'Общение продолжено в закреплённой теме', tag: 'общая' });
        }
      }
      if (!state.activeId) {
        state.newTopicPending = false;
        const title = short(text ? text.split('\n')[0] : ('Файл: ' + (files[0]?.name || '')), 46);
        const res = await api('/session', { method: 'POST', body: { title } });
        state.activeId = res.data.id;
        try { localStorage.setItem('oc-chat-active-topic', state.activeId); } catch (_) {}
        if (res.data) state.topics.unshift(res.data);
        renderTopics();
        scheduleTopicsRefresh();
        insService({ title: 'Сессия создана', preview: title, tag: 'новая' });
      }
      const promptBody = files.length
        ? { text, files: files.map((f) => ({ uri: f.dataUrl, name: f.name })), agent: state.agent || 'build' }
        : { text, agent: state.agent || 'build' };
      await api(`/session/${encodeURIComponent(state.activeId)}/prompt`, {
        method: 'POST',
        body: promptBody
      });
    } catch (err) {
      clearPending();
      if (!wasBusy) setBusy(false);
      insSetStatus('Ошибка', 'error');
      insService({ title: 'Ошибка отправки', preview: err.message, tag: 'ошибка', tagClass: 'error', content: err.message });
      showErrorCard({ title: 'Ошибка отправки', text: err.message, quota: /limit|quota|429/i.test(err.message) }, true);
      toast('Ошибка отправки: ' + err.message);
    } finally {
      state.sending = false;
      syncSendButton();
    }
  }

  /* ---------------- Forms, permissions & errors in chat ---------------- */
  function formatError(err) {
    let msg = '';
    let type = '';
    if (typeof err === 'string') msg = err;
    else if (err && typeof err === 'object') {
      type = String(err.type || err.name || '');
      msg = err.message || err.data?.message || '';
      if (!msg && err.response?.body) {
        try { msg = JSON.parse(err.response.body)?.message || err.response.body; } catch (_) { msg = String(err.response.body); }
      }
      if (!msg) msg = pretty(err, 1500);
    } else {
      msg = String(err || 'Неизвестная ошибка');
    }
    if (type === 'aborted' || /Step interrupted|The user dismissed this question/i.test(msg)) {
      return { aborted: true, quota: false, title: 'Выполнение остановлено', text: '' };
    }
    const quota = /QuotaExceeded|Free usage limit reached|usage limit/i.test(type + ' ' + msg);
    if (quota) {
      return {
        quota: true,
        title: 'Бесплатный лимит модели временно исчерпан',
        text: 'OpenCode сообщает: «Free usage limit reached».\n\nЧто можно сделать:\n' +
          '1. Переключиться на другую бесплатную модель (кнопки ниже) и повторить запрос.\n' +
          '2. Подождать восстановления лимита.\n' +
          '3. Оформить подписку OpenCode Go на https://opencode.ai/go'
      };
    }
    return { quota: false, title: 'Ошибка выполнения', text: msg };
  }

  function saveErrorForSession(sessionId, errInfo) {
    try {
      if (errInfo) sessionStorage.setItem('oc-chat-err-' + sessionId, JSON.stringify(errInfo));
      else sessionStorage.removeItem('oc-chat-err-' + sessionId);
    } catch (_) {}
    if (sessionId === state.activeId) state.lastError = errInfo;
  }

  function clearLastError() {
    if (state.activeId) saveErrorForSession(state.activeId, null);
    state.lastError = null;
  }

  function showErrorCard(errInfo, persist) {
    if (!errInfo) return;
    if (persist && state.activeId) saveErrorForSession(state.activeId, errInfo);
    document.querySelectorAll('[data-error-card]').forEach((n) => n.remove());
    const modelBtns = errInfo.quota && state.freeModels.length
      ? `<div class="model-switch-row">` + state.freeModels.slice(0, 6).map((m) =>
          `<button type="button" class="model-switch-btn" data-model-switch="${escapeHtml(m.id)}" title="Переключить модель">Модель: ${escapeHtml(m.id)}</button>`
        ).join('') + `</div>` +
        `<div class="q-settled">После смены модели отправьте сообщение ещё раз.</div>`
      : '';
    const root = document.createElement('div');
    root.className = 'msg assistant';
    root.dataset.errorCard = '1';
    root.innerHTML = `<div class="avatar-sm assistant"><img src="/icon.svg" alt="AI WorkStation Mobile"></div>
      <div class="msg-body"><div class="chat-error-card">
        <div class="chat-error-title">${escapeHtml(errInfo.title)}</div>
        <div class="chat-error-text">${escapeHtml(errInfo.text)}</div>
        ${modelBtns}
      </div></div>`;
    const firstInteractive = els.chatZoneAssistant.querySelector('.form-card-row, .perm-card-row');
    if (firstInteractive) els.chatZoneAssistant.insertBefore(root, firstInteractive);
    else els.chatZoneAssistant.appendChild(root);
    scrollBottom(true);
  }

  async function loadFreeModels() {
    try {
      const res = await api('/model');
      const items = res?.data || [];
      const free = items.filter((m) => {
        if (m.providerID !== 'opencode') return false;
        const costs = Array.isArray(m.cost) ? m.cost : [];
        return costs.some((c) => c.input === 0 && c.output === 0);
      });
      const pref = ['deepseek-v4.1-flash-free', 'mimo-v2.6-flash-free', 'nemotron-3.5-lightning-free',
        'hy4-flash-free', 'flint-v1.1-free', 'iceman-free', 'muse-ember-1.1-free', 'nemotron-3.5-super-vl-free'];
      free.sort((a, b) => {
        const ia = pref.indexOf(a.id), ib = pref.indexOf(b.id);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
      state.freeModels = free.map((m) => ({
        id: m.id, providerID: m.providerID, name: m.name || m.id,
        context: m.limit?.context, output: m.limit?.output
      }));
      renderLimit();
    } catch (_) {}
  }

  function renderFormFieldHtml(formId, f) {
    const key = escapeHtml(f.key);
    const title = f.title ? `<div class="q-title">${escapeHtml(f.title)}</div>` : '';
    const desc = f.description && f.description !== f.title
      ? `<div class="q-desc">${escapeHtml(f.description)}</div>` : '';
    let control = '';
    const opts = Array.isArray(f.options) ? f.options : [];
    if (f.type === 'string' && opts.length) {
      const defVal = typeof f.default === 'string' ? f.default : opts[0].value;
      const group = `fq-${formId}-${f.key}`;
      control = `<div class="q-opts">` + opts.map((o, i) => {
        const checked = (o.value === defVal || (!defVal && i === 0)) ? ' checked' : '';
        return `<label class="q-opt"><input type="radio" name="${escapeHtml(group)}" data-fkey="${key}" value="${escapeHtml(o.value)}"${checked}>` +
          `<span>${escapeHtml(o.label || o.value)}${o.description ? `<small>${escapeHtml(o.description)}</small>` : ''}</span></label>`;
      }).join('') + `</div>`;
      if (f.custom) {
        control += `<input type="text" class="q-input q-custom" data-fkey="${key}" data-custom="1" placeholder="Свой вариант (необязательно)">`;
      }
    } else if (f.type === 'multiselect') {
      const defs = Array.isArray(f.default) ? f.default : [];
      control = `<div class="q-opts">` + opts.map((o) => {
        const checked = defs.includes(o.value) ? ' checked' : '';
        return `<label class="q-opt"><input type="checkbox" data-fkey="${key}" value="${escapeHtml(o.value)}"${checked}>` +
          `<span>${escapeHtml(o.label || o.value)}</span></label>`;
      }).join('') + `</div>`;
      if (f.custom) {
        control += `<input type="text" class="q-input q-custom" data-fkey="${key}" data-custom="1" placeholder="Дополнительные варианты через запятую">`;
      }
    } else if (f.type === 'boolean') {
      control = `<select class="q-input" data-fkey="${key}">` +
        `<option value="true"${f.default === true ? ' selected' : ''}>Да</option>` +
        `<option value="false"${f.default === false ? ' selected' : ''}>Нет</option></select>`;
    } else if (f.type === 'number' || f.type === 'integer') {
      const def = f.default !== undefined && f.default !== null ? ` value="${escapeHtml(String(f.default))}"` : '';
      control = `<input type="number" class="q-input" data-fkey="${key}"${def} placeholder="${escapeHtml(f.placeholder || '')}">`;
    } else if (f.type === 'external' && f.url) {
      control = `<div class="q-desc"><a href="${escapeHtml(safeUrl(f.url))}" target="_blank" rel="noopener">${escapeHtml(f.url)}</a></div>`;
    } else {
      const def = f.default !== undefined && f.default !== null ? escapeHtml(String(f.default)) : '';
      control = `<input type="text" class="q-input" data-fkey="${key}" value="${def}" placeholder="${escapeHtml(f.placeholder || '')}">`;
    }
    return `<div class="q-field">${title}${desc}${control}</div>`;
  }

  function upsertFormCard(form) {
    if (!form || !form.id || !form.sessionID) return;
    if (form.state && form.state.status && form.state.status !== 'pending') return;
    state.forms.set(form.id, form);
    if (document.getElementById('form-card-' + form.id)) return;
    els.chatZoneAssistant.querySelector('.chat-empty-note')?.remove();
    const fields = (form.fields || []).filter((f) => !f.hidden);
    const html = fields.map((f) => renderFormFieldHtml(form.id, f)).join('');
    const root = document.createElement('div');
    root.className = 'msg assistant form-card-row';
    root.id = 'form-card-' + form.id;
    root.innerHTML = `<div class="avatar-sm assistant"><img src="/icon.svg" alt="AI WorkStation Mobile"></div>
      <div class="msg-body"><div class="form-card" data-form-id="${escapeHtml(form.id)}" data-session-id="${escapeHtml(form.sessionID)}">
        <div class="form-card-title">❓ ${escapeHtml(form.title && form.title !== 'Questions' ? form.title : 'AI WorkStation Mobile задаёт вопрос — выберите ответ')}</div>
        ${html}
        <div class="q-actions">
          <button class="q-btn primary" type="button" title="Отправить ответ" data-form-submit="${escapeHtml(form.id)}" data-session-id="${escapeHtml(form.sessionID)}">Отправить ответ</button>
          <button class="q-btn danger" type="button" title="Отменить вопрос" data-form-cancel="${escapeHtml(form.id)}" data-session-id="${escapeHtml(form.sessionID)}">Отменить вопрос</button>
        </div>
      </div></div>`;
    els.chatZoneAssistant.appendChild(root);
    clearPending();
    scrollBottom(true);
  }

  function removeFormCard(formId) {
    if (!formId) return;
    state.forms.delete(formId);
    const el = document.getElementById('form-card-' + formId);
    if (el) el.remove();
  }

  function upsertPermCard(p) {
    if (!p || !p.id || !p.sessionID) return;
    state.perms.set(p.id, p);
    if (document.getElementById('perm-card-' + p.id)) return;
    const resText = (p.resources || []).join('\n') || p.message || '';
    const root = document.createElement('div');
    root.className = 'msg assistant perm-card-row';
    root.id = 'perm-card-' + p.id;
    root.innerHTML = `<div class="avatar-sm assistant"><img src="/icon.svg" alt="AI WorkStation Mobile"></div>
      <div class="msg-body"><div class="form-card" data-perm-id-card="${escapeHtml(p.id)}">
        <div class="perm-card-title">🔐 Еве нужно разрешение: ${escapeHtml(p.action || 'действие')}</div>
        <div class="q-desc" style="white-space:pre-wrap">${escapeHtml(short(resText, 600))}</div>
        <div class="q-actions">
          <button class="q-btn primary" type="button" title="Разрешить один раз" data-perm-decision="once" data-perm-id="${escapeHtml(p.id)}" data-session-id="${escapeHtml(p.sessionID)}">Разрешить</button>
          <button class="q-btn" type="button" title="Разрешить всегда" data-perm-decision="always" data-perm-id="${escapeHtml(p.id)}" data-session-id="${escapeHtml(p.sessionID)}">Всегда</button>
          <button class="q-btn danger" type="button" title="Отклонить запрос" data-perm-decision="reject" data-perm-id="${escapeHtml(p.id)}" data-session-id="${escapeHtml(p.sessionID)}">Отклонить</button>
        </div>
      </div></div>`;
    els.chatZoneAssistant.appendChild(root);
    clearPending();
    scrollBottom(true);
  }

  function removePermCard(requestId) {
    if (!requestId) return;
    state.perms.delete(requestId);
    const el = document.getElementById('perm-card-' + requestId);
    if (el) el.remove();
  }

  function renderPendingInteractions() {
    if (state.lastError) showErrorCard(state.lastError, false);
    for (const f of state.forms.values()) upsertFormCard(f);
    for (const p of state.perms.values()) upsertPermCard(p);
    if (state.forms.size || state.perms.size) clearPending();
  }

  async function submitFormAnswer(formId, sessionId, btn) {
    const form = state.forms.get(formId);
    const card = document.getElementById('form-card-' + formId);
    if (!card) return;
    const allInputs = Array.from(card.querySelectorAll('[data-fkey]'));
    const answer = {};
    if (form && Array.isArray(form.fields)) {
      for (const f of form.fields) {
        if (f.hidden || f.type === 'external') continue;
        const elsForKey = allInputs.filter((el) => el.dataset.fkey === f.key);
        const customEl = elsForKey.find((el) => el.dataset.custom === '1');
        const customVal = customEl ? customEl.value.trim() : '';
        let val;
        if (f.type === 'multiselect') {
          val = elsForKey.filter((el) => el.type === 'checkbox' && el.checked).map((el) => el.value);
          if (customVal) val = val.concat(customVal.split(',').map((s) => s.trim()).filter(Boolean));
        } else if (f.type === 'boolean') {
          const sel = elsForKey[0];
          val = sel ? sel.value === 'true' : false;
        } else if (f.type === 'number' || f.type === 'integer') {
          const raw = customVal || (elsForKey[0] ? elsForKey[0].value.trim() : '');
          if (raw === '') continue;
          val = Number(raw);
        } else if (f.type === 'string' && Array.isArray(f.options) && f.options.length) {
          const checked = elsForKey.find((el) => el.type === 'radio' && el.checked);
          val = customVal || (checked ? checked.value : '');
        } else {
          val = customVal || (elsForKey[0] ? elsForKey[0].value.trim() : '');
        }
        const empty = val === '' || (Array.isArray(val) && !val.length);
        if (empty) {
          if (f.required !== false && f.type !== 'external') {
            toast('Заполните поле: ' + (f.title || f.key));
            return;
          }
          continue;
        }
        answer[f.key] = val;
      }
    }
    const box = card.querySelector('.form-card') || card;
    box.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    try {
      await api(`/session/${encodeURIComponent(sessionId)}/form/${encodeURIComponent(formId)}/reply`, {
        method: 'POST', body: { answer }
      });
      removeFormCard(formId);
      setBusy(true);
      insSetStatus('Работает', 'running');
      insService({ title: 'Ответ на вопрос отправлен', preview: short(pretty(answer, 200), 110), tag: 'ответ', tagClass: 'ok' });
      showTyping();
    } catch (err) {
      if (/404|409|not found|already/i.test(err.message)) {
        removeFormCard(formId);
        setTimeout(() => syncSessionState(sessionId), 500);
      } else {
        toast('Не удалось отправить ответ: ' + err.message);
        box.querySelectorAll('button').forEach((b) => { b.disabled = false; });
      }
    }
  }

  async function cancelFormAnswer(formId, sessionId) {
    try {
      await api(`/session/${encodeURIComponent(sessionId)}/form/${encodeURIComponent(formId)}`, { method: 'DELETE' });
      removeFormCard(formId);
      toast('Вопрос отменён');
      insService({ title: 'Форма отменена пользователем', preview: formId, tag: 'отмена' });
      setTimeout(() => syncSessionState(sessionId), 800);
    } catch (err) {
      if (/404|409/i.test(err.message)) {
        removeFormCard(formId);
        setTimeout(() => syncSessionState(sessionId), 500);
      } else {
        toast('Не удалось отменить вопрос: ' + err.message);
      }
    }
  }

  async function replyPermission(sessionId, permId, decision) {
    await api(`/session/${encodeURIComponent(sessionId)}/permission/${encodeURIComponent(permId)}/reply`,
      { method: 'POST', body: { decision } });
    removePermCard(permId);
    insService({ title: 'Разрешение: ' + decision, preview: permId, tag: 'ответ', tagClass: decision === 'reject' ? 'error' : 'ok' });
  }

  async function switchSessionModel(modelId) {
    if (!state.activeId) { toast('Сначала откройте тему'); return; }
    await api(`/session/${encodeURIComponent(state.activeId)}/model`, {
      method: 'POST', body: { model: { id: modelId, providerID: 'opencode' } }
    });
    toast('Модель переключена на ' + modelId + '. Отправьте сообщение ещё раз.');
    insService({ title: 'Модель изменена', preview: 'opencode/' + modelId, tag: 'модель', tagClass: 'ok' });
    clearLastError();
    document.querySelectorAll('[data-error-card]').forEach((n) => n.remove());
  }

  async function interruptActive() {
    if (!state.activeId) return;
    try {
      await api(`/session/${encodeURIComponent(state.activeId)}/interrupt`, { method: 'POST' });
      setBusy(false);
      insSetStatus('Прервано', 'idle');
      insService({ title: 'Остановлено пользователем', tag: 'стоп' });
      setTimeout(() => loadMessages(state.activeId), 300);
    } catch (err) {
      toast('Не удалось остановить: ' + err.message);
    }
  }

  let syncingState = false;
  async function syncSessionState(sessionId) {
    if (!sessionId || syncingState) return;
    syncingState = true;
    try {
      const [activeRes, formsRes, permsRes] = await Promise.allSettled([
        api('/session/active'),
        api('/session/' + encodeURIComponent(sessionId) + '/form'),
        api('/session/' + encodeURIComponent(sessionId) + '/permission')
      ]);
      if (state.activeId !== sessionId) return;

      if (activeRes.status === 'fulfilled') {
        const st = activeRes.value?.data?.[sessionId];
        setBusy(!!st && (st.type || st) !== 'idle');
      }
      if (formsRes.status === 'fulfilled') {
        const openIds = new Set();
        for (const f of (formsRes.value?.data || [])) {
          if (f.state && f.state.status && f.state.status !== 'pending') continue;
          openIds.add(f.id);
          state.forms.set(f.id, f);
          upsertFormCard(f);
        }
        for (const id of Array.from(state.forms.keys())) {
          if (!openIds.has(id)) removeFormCard(id);
        }
      }
      if (permsRes.status === 'fulfilled') {
        const openPermIds = new Set((permsRes.value?.data || []).map((p) => p.id));
        for (const p of (permsRes.value?.data || [])) {
          state.perms.set(p.id, p);
          upsertPermCard(p);
        }
        for (const id of Array.from(state.perms.keys())) {
          if (!openPermIds.has(id)) removePermCard(id);
        }
      }

      try {
        const raw = sessionStorage.getItem('oc-chat-err-' + sessionId);
        state.lastError = raw ? JSON.parse(raw) : null;
      } catch (_) { state.lastError = null; }
      if (state.lastError) {
        if (!document.querySelector('[data-error-card]')) showErrorCard(state.lastError, false);
      } else {
        document.querySelectorAll('[data-error-card]').forEach((n) => n.remove());
      }

      if (state.forms.size) {
        clearPending();
        insSetStatus('Ждёт вашего ответа', 'running');
      } else if (state.perms.size) {
        clearPending();
        insSetStatus('Требуется разрешение', 'running');
      } else if (state.busy) {
        insSetStatus('Работает', 'running');
        showTyping();
      } else {
        clearPending();
        insSetStatus('Готово', 'ok');
      }
      syncSendButton();
    } finally {
      syncingState = false;
    }
  }

  /* ---------------- SSE ---------------- */
  function insHandleEvent(type, d) {
    const sid = d.sessionID || d.form?.sessionID;
    const relevant = !sid || sid === state.activeId;
    if (!relevant) return;

    // Reasoning — live thoughts
    if (type === 'session.reasoning.started') {
      insReasoning(d.assistantMessageID, d.ordinal, '', false);
    } else if (type === 'session.reasoning.delta') {
      const key = `reason-${d.assistantMessageID}-${d.ordinal}`;
      const e = state.insp.byKey.get(key);
      const text = (e ? e.content : '') + (d.delta || '');
      insReasoning(d.assistantMessageID, d.ordinal, text, false);
    } else if (type === 'session.reasoning.ended') {
      insReasoning(d.assistantMessageID, d.ordinal, d.text || '', true);
      return;
    }
    // Tools — calls, input, progress, result
    else if (type.startsWith('session.tool.')) {
      insToolEvent(type, d);
      return;
    }
    // Permissions
    else if (type === 'permission.asked') {
      insPermission(d, true);
      insSetStatus('Требуется разрешение', 'running');
      return;
    } else if (type === 'permission.replied') {
      const e = state.insp.byKey.get('perm-' + d.requestID);
      if (e) {
        insAdd({
          key: e.key, tag: d.reply || 'ответ', tagClass: d.reply === 'reject' ? 'error' : 'ok',
          content: `<div class="insp-perm-res"><span data-i18n>Ответ: </span>${escapeHtml(d.reply || '')}</div>`,
          html: true
        });
        e.el.dataset.permId = '';
      }
      return;
    }
    // Service / lifecycle
    else if (type === 'session.execution.started') {
      insSetStatus('Работает', 'running');
      insService({ title: 'Выполнение начато', preview: d.sessionID, tag: 'старт', tagClass: 'running' });
    } else if (type === 'session.execution.succeeded') {
      insSetStatus('Готово', 'ok');
      insService({ title: 'Выполнение завершено', tag: 'готово', tagClass: 'ok' });
    } else if (type === 'session.execution.failed') {
      const err = pretty(d.error, 3000);
      insSetStatus('Ошибка', 'error');
      insService({ title: 'Выполнение прервано ошибкой', preview: err, tag: 'ошибка', tagClass: 'error', content: err });
    } else if (type === 'session.execution.interrupted') {
      insSetStatus('Прервано', 'idle');
      insService({ title: 'Выполнение прервано', preview: d.reason, tag: d.reason || 'прервано' });
    } else if (type === 'session.step.started') {
      const model = d.model ? `${d.model.providerID}/${d.model.id}` : '';
      insSetMeta({ model, agent: d.agent || '' });
      insService({
        title: 'Шаг модели', preview: model, tag: 'шаг', tagClass: 'running',
        content: pretty({ agent: d.agent, model: d.model, started: d.started }, 2000)
      });
    } else if (type === 'session.step.ended') {
      insSetMeta({ cost: d.cost, tokens: d.tokens });
      insService({
        title: 'Шаг завершён', preview: `${d.finish} · ${formatTokens(d.tokens)}`, tag: d.finish,
        content: pretty({ finish: d.finish, cost: d.cost, tokens: d.tokens, files: d.files }, 3000)
      });
    } else if (type === 'session.step.failed') {
      insSetMeta({ cost: d.cost, tokens: d.tokens });
      insService({
        title: 'Сбой шага', preview: pretty(d.error, 140), tag: 'ошибка', tagClass: 'error',
        content: pretty({ error: d.error, cost: d.cost, tokens: d.tokens }, 3000)
      });
    } else if (type === 'session.usage.updated') {
      insSetMeta({ cost: d.cost, tokens: d.tokens });
      insService({
        title: 'Расход токенов', preview: `${formatTokens(d.tokens)} · $${Number(d.cost || 0).toFixed(4)}`,
        tag: 'учёт', content: pretty({ cost: d.cost, tokens: d.tokens }, 1500)
      });
    } else if (type === 'session.compaction.started' || type === 'session.compaction.ended' || type === 'session.compaction.failed') {
      insService({
        title: 'Сжатие контекста' + (type.endsWith('failed') ? ' (ошибка)' : ''),
        preview: d.reason || '', tag: type.endsWith('failed') ? 'ошибка' : 'служба',
        tagClass: type.endsWith('failed') ? 'error' : '',
        content: pretty(d, 3000)
      });
    } else if (type === 'session.retry.scheduled') {
      insService({
        title: 'Повторная попытка ' + d.attempt, preview: pretty(d.error, 140),
        tag: 'повтор', tagClass: 'running', content: pretty(d, 2500)
      });
    } else if (type === 'session.shell.started' || type === 'session.shell.ended') {
      insService({
        title: type.endsWith('started') ? 'Команда запущена' : 'Команда завершена',
        preview: short(d.shell?.command || '', 110), tag: 'shell',
        content: pretty(d.output || d.shell, 3000)
      });
    } else if (type === 'session.model.selected') {
      const model = d.model ? `${d.model.providerID}/${d.model.id}` : '';
      insSetMeta({ model });
      insService({ title: 'Модель выбрана', preview: model, tag: 'модель', content: pretty(d, 1000) });
    } else if (type === 'session.agent.selected') {
      insSetMeta({ agent: d.agent || '' });
      insService({ title: 'Агент выбран', preview: d.agent, tag: 'агент', content: pretty(d, 1000) });
    } else if (type === 'session.status' || type === 'SessionStatusUpdated') {
      const st = d.status?.type || '';
      if (st === 'busy') insSetStatus('Работает', 'running');
      else if (st === 'idle') insSetStatus('Готово', 'ok');
      else if (st === 'retry') insSetStatus('Повтор', 'running');
      insService({ title: 'Статус сессии', preview: st, tag: st, content: pretty(d.status, 1500) });
    } else if (type === 'form.created' || type === 'form.replied' || type === 'form.cancelled') {
      const f = d.form || d;
      insService({
        title: 'Форма: ' + type.split('.')[1],
        preview: short(f.title || f.id || pretty(d, 120), 110),
        tag: 'форма', content: pretty(d, 2500)
      });
    }
  }

  function connectEvents() {
    if (state.eventSource) state.eventSource.close();
    const es = new EventSource('/api/event' + (AIWS_TOKEN ? '?token=' + encodeURIComponent(AIWS_TOKEN) : ''));
    state.eventSource = es;
    es.onmessage = (ev) => {
      let evt;
      try { evt = JSON.parse(ev.data); } catch (_) { return; }
      const d = evt.data || {};
      const type = evt.type;
      const relevant = !d.sessionID || d.sessionID === state.activeId;

      // Chat: text, lifecycle, forms and permissions
      if (type === 'session.execution.started') {
        if (relevant) {
          clearLastError();
          document.querySelectorAll('[data-error-card]').forEach((n) => n.remove());
          setBusy(true);
          insSetStatus('Работает', 'running');
          if (!state.forms.size) showTyping();
        }
      } else if (type === 'session.text.delta') {
        if (d.sessionID === state.activeId && d.delta) {
          if (state.lastError) {
            clearLastError();
            document.querySelectorAll('[data-error-card]').forEach((n) => n.remove());
          }
          setBusy(true);
          appendDelta(d.assistantMessageID, d.delta);
        }
      } else if (type === 'session.execution.failed') {
        const errInfo = formatError(d.error);
        if (errInfo.aborted) {
          if (d.sessionID) saveErrorForSession(d.sessionID, null);
          if (d.sessionID === state.activeId) {
            setBusy(false);
            insSetStatus('Остановлено', 'idle');
            setTimeout(() => loadMessages(state.activeId), 250);
          }
        } else {
          if (d.sessionID) saveErrorForSession(d.sessionID, errInfo);
          if (d.sessionID === state.activeId) {
            setBusy(false);
            insSetStatus('Ошибка', 'error');
            showErrorCard(errInfo, true);
            setTimeout(() => loadMessages(state.activeId), 250);
          }
        }
      } else if (type === 'session.execution.succeeded' || type === 'session.execution.interrupted') {
        if (d.sessionID === state.activeId) {
          if (type === 'session.execution.succeeded') {
            clearLastError();
            document.querySelectorAll('[data-error-card]').forEach((n) => n.remove());
          }
          setBusy(false);
          setTimeout(() => {
            loadMessages(state.activeId);
            setTimeout(() => syncSessionState(state.activeId), 350);
          }, 250);
        }
      } else if (type === 'form.created') {
        const f = d.form;
        if (f && f.sessionID === state.activeId) {
          upsertFormCard(f);
          insSetStatus('Ждёт вашего ответа', 'running');
        }
      } else if (type === 'form.replied' || type === 'form.cancelled') {
        removeFormCard(d.id);
        if (relevant) {
          insSetStatus('Работает', 'running');
          setTimeout(() => syncSessionState(d.sessionID || state.activeId), 700);
        }
      } else if (type === 'permission.asked') {
        if (d.sessionID === state.activeId) upsertPermCard(d);
      } else if (type === 'permission.replied') {
        removePermCard(d.requestID);
      }
      if (type === 'session.execution.succeeded' || type === 'session.execution.failed' ||
          type === 'session.usage.recorded' || type === 'session.usage.updated') {
        loadLimits();
      }
      if ((type.startsWith('session.') || type.startsWith('permission.')) &&
          type !== 'session.text.delta' &&
          type !== 'session.usage.recorded' &&
          type !== 'session.usage.updated') {
        scheduleTopicsRefresh();
      }
      insHandleEvent(type, d);
    };
    es.onopen = () => {
      insService({ title: 'Связь с OpenCode восстановлена', tag: 'служба' });
      if (state.activeId) {
        syncSessionState(state.activeId);
        loadMessages(state.activeId).catch(() => {});
      }
      loadLimits().catch(() => {});
    };
    es.onerror = () => {
      insSetStatus('Связь потеряна, переподключение…', 'error');
      // EventSource reconnects automatically; also nudge UI state after a while
      setTimeout(() => { if (state.activeId) syncSessionState(state.activeId); }, 4000);
    };
  }

  /* ---------------- Usage limit ---------------- */
  function pickLimit(data) {
    if (!data) return null;
    const meters = [
      ['rolling', data.go?.rolling],
      ['weekly', data.go?.weekly],
      ['monthly', data.go?.monthly]
    ].filter(([, m]) => m && Number.isFinite(m.resetsAt));
    if (meters.length) {
      const [label, m] = meters[0];
      return { percent: clamp(m.percent || 0), resetsAt: m.resetsAt, limited: !!m.limited, label };
    }
    const budgets = (data.budgets || []).filter((b) => b.limit > 0 && Number.isFinite(b.resetsAt));
    if (budgets.length) {
      const b = budgets.find((x) => x.picked) || budgets[0];
      return {
        percent: clamp((b.spent || 0) / b.limit * 100),
        resetsAt: b.resetsAt,
        limited: (b.spent || 0) >= b.limit,
        label: 'бюджет'
      };
    }
    return null;
  }

  function clamp(n) { return Math.max(0, Math.min(100, n)); }

  function formatCompactNum(n) {
    const x = Number(n) || 0;
    if (Math.abs(x) >= 1e9) return (x / 1e9).toFixed(1) + 'B';
    if (Math.abs(x) >= 1e6) return (x / 1e6).toFixed(1) + 'M';
    if (Math.abs(x) >= 1e3) return (x / 1e3).toFixed(1) + 'K';
    return String(Math.round(x));
  }

  function renderLimit() {
    const data = state.limits;
    const active = data && data.activeModel;
    const models = (data && Array.isArray(data.models)) ? data.models : [];
    const balances = (data && Array.isArray(data.balances)) ? data.balances : [];
    const stats = data && data.stats;
    const providerID = active ? (active.providerID || '') : '';
    const providerName = active ? (active.provider || providerID) : '';
    const modelName = active ? (active.name || active.modelID || '') : '';
    const letter = (providerName || providerID || modelName || '?').trim().charAt(0).toUpperCase();
    const targetCurrency = AIWS_LANG_CURRENCY[AIWS_LANG] || 'RUB';
    const rates = limitCurrencyRates(data);
    const fmtAmount = (value, cur) => Number(value).toLocaleString(LOCALE, {
      maximumFractionDigits: String(cur || '').toUpperCase() === 'JPY' ? 0 : 2
    });

    let primaryHtml = '';
    if (active && active.free) {
      const lim = active.limit || {};
      const ctx = Number(lim.context);
      const out = Number(lim.output);
      const hasCtx = Number.isFinite(ctx) && ctx > 0;
      const hasOut = Number.isFinite(out) && out > 0;
      const value = hasCtx ? formatCompactNum(ctx) : '—';
      const detail = [
        hasCtx ? 'контекст ' + formatCompactNum(ctx) + ' ток.' : '',
        hasOut ? 'ответ ' + formatCompactNum(out) + ' ток.' : ''
      ].filter(Boolean).join(' · ');
      const title = `Лимит бесплатной модели${detail ? ': ' + detail : ''}`;
      primaryHtml = `<span class="model-badge limit-limit-badge" title="${escapeHtml(title)}">` +
        `<span class="limit-badge-label">Лимит</span><b>${escapeHtml(value)}</b></span>`;
    } else {
      primaryHtml = balances.map((b) => {
        const legacyOriginal = (b.currency === 'RUB' && b.total_original != null && b.rate) ? 'CNY' : '';
        const originalCur = String(b.original_currency || legacyOriginal || b.currency || '').toUpperCase();
        let originalAmount = (b.original_total != null)
          ? Number(b.original_total)
          : (b.total_original != null ? Number(b.total_original) : Number(b.total));
        if (!Number.isFinite(originalAmount)) originalAmount = Number(b.total);
        let shownCur = originalCur;
        let shownAmount = originalAmount;
        const converted = convertCurrency(originalAmount, originalCur, targetCurrency, rates);
        if (converted != null) {
          shownAmount = converted;
          shownCur = targetCurrency;
        } else {
          const fallbackAmount = Number(b.total);
          if (Number.isFinite(fallbackAmount)) {
            shownAmount = fallbackAmount;
            shownCur = String(b.currency || originalCur || targetCurrency).toUpperCase();
          }
        }
        const sym = currencySymbol(shownCur);
        const value = Number.isFinite(shownAmount) ? fmtAmount(shownAmount, shownCur) : (b.total ?? '—');
        const money = sym ? `${value} ${sym}` : `${value}`;
        const cls = b.available === false ? ' danger' : '';
        const origSym = currencySymbol(originalCur);
        const origText = Number.isFinite(originalAmount) ? fmtAmount(originalAmount, originalCur) : '';
        const orig = (originalCur && shownCur && originalCur !== shownCur && origText)
          ? ` (${origSym}${origText})`
          : '';
        const title = `Баланс ${b.label || b.provider || ''}: ${money}${orig}${b.available === false ? ' · недоступен' : ''}`;
        return `<span class="model-badge limit-balance-badge${cls}" title="${escapeHtml(title)}">` +
          `<span class="limit-badge-label">Баланс</span><b>${escapeHtml(money)}</b></span>`;
      }).join('');
    }

    let statsHtml = '';
    if (stats && Number.isFinite(Number(stats.cost))) {
      const tok = stats.tokens || {};
      const totalTok = (Number(tok.input) || 0) + (Number(tok.output) || 0) +
        (Number(tok.reasoning) || 0) + (Number(tok.cache_read) || 0);
      const sourceCostCur = String(stats.cost_original_currency || 'USD').toUpperCase();
      const sourceCost = stats.cost_original != null ? Number(stats.cost_original) : Number(stats.cost);
      const convertedCost = convertCurrency(sourceCost, sourceCostCur, targetCurrency, rates);
      const isConverted = convertedCost != null;
      const cost = isConverted ? convertedCost : Number(stats.cost);
      const statCur = isConverted ? targetCurrency : String(stats.currency || 'RUB').toUpperCase();
      const curSym = currencySymbol(statCur) || (statCur === 'RUB' ? '₽' : '$');
      const fmtMoney = (v) => `${Number(v).toLocaleString(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: statCur === 'JPY' ? 0 : 2 })} ${curSym}`;
      const costStr = fmtMoney(cost);
      const fmtK = (v) => (Number(v) / 1000).toFixed(1) + 'к';
      const convertPart = (origValue, fallbackValue) => {
        if (origValue != null) {
          const v = convertCurrency(origValue, sourceCostCur, targetCurrency, rates);
          if (v != null) return v;
        }
        return fallbackValue != null ? Number(fallbackValue) : null;
      };
      const dayVal = convertPart(stats.cost_day_original, stats.cost_day);
      const weekVal = convertPart(stats.cost_week_original, stats.cost_week);
      const dayK = fmtK(dayVal ?? 0);
      const weekK = fmtK(weekVal ?? 0);
      const dayStr = dayVal != null ? fmtMoney(dayVal) : '—';
      const weekStr = weekVal != null ? fmtMoney(weekVal) : '—';
      const orig = (isConverted && stats.cost_original != null && sourceCostCur !== statCur)
        ? ` (${currencySymbol(sourceCostCur)}${Number(stats.cost_original).toFixed(4)})`
        : '';
      const title = `Расход за период: ${costStr}${orig} · токенов: ${formatCompactNum(totalTok)}` +
        ` · день: ${dayStr} · неделя: ${weekStr}` +
        ` · сессий: ${stats.sessions ?? '—'} · шагов: ${stats.steps ?? '—'}`;
      statsHtml = `<span class="model-badge limit-stats-badge" title="${escapeHtml(title)}">` +
        `<span class="limit-badge-label">Расход:</span>` +
        `<span class="limit-stats-sub limit-stats-period">День <b>${escapeHtml(dayK)}</b> <span class="limit-stats-slash">/</span> Неделя <b>${escapeHtml(weekK)}</b></span>` +
        `</span>`;
    }

    const optionsHtml = models.map((m) => {
      const selected = active && m.modelID === active.modelID && m.providerID === active.providerID;
      const label = (m.provider || m.providerID) + ' · ' + (m.name || m.modelID) + (m.free ? ' · free' : '');
      return `<option value="${escapeHtml(m.providerID + '/' + m.modelID)}" data-provider="${escapeHtml(m.providerID)}" data-model="${escapeHtml(m.modelID)}"${selected ? ' selected' : ''}>${escapeHtml(label)}</option>`;
    }).join('');
    const modelLetter = (modelName || providerName || providerID || '?').trim().charAt(0).toUpperCase();
    const letterHtml = active
      ? `<span class="limit-model-letter" title="Активная модель">${escapeHtml(modelLetter)}</span>`
      : '';
    const selectHtml = models.length
      ? letterHtml + `<select class="limit-model-select" title="Сменить модель" aria-label="Сменить модель">${optionsHtml}</select>`
      : '';

    const overallHtml = primaryHtml + statsHtml;
    if (els.limitOverall._lastHtml !== overallHtml) {
      els.limitOverall.innerHTML = overallHtml;
      els.limitOverall._lastHtml = overallHtml;
    }
    els.limitOverall.hidden = !overallHtml;
    if (els.limitBadges._lastHtml !== selectHtml) {
      els.limitBadges.innerHTML = selectHtml;
      els.limitBadges._lastHtml = selectHtml;
    }
    els.limitBar.classList.toggle('danger', balances.some((b) => b.available === false));
    els.limitBar.title = data ? 'Актуальные данные OpenCode · нажмите для обновления' : 'Обновить данные OpenCode';
  }

  function drawLimitTimer() {
    /* usage limits are refreshed by loadLimits polling */
  }

  let limitsLoading = false;
  async function loadLimits(force = false) {
    if (limitsLoading) return;
    limitsLoading = true;
    try {
      const res = await fetch('/widget/limits' + (force ? '?t=' + Date.now() : ''));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (data && data.ok) {
        const prev = state.limits || {};
        if (!data.stats && prev.stats) data.stats = prev.stats;
        if ((!Array.isArray(data.balances) || !data.balances.length) && prev.balances?.length) data.balances = prev.balances;
        if (!data.activeModel && prev.activeModel) data.activeModel = prev.activeModel;
        if ((!Array.isArray(data.models) || !data.models.length) && prev.models?.length) data.models = prev.models;
        state.limits = data;
        if (data.activeModel) {
          state.activeModel = {
            providerID: data.activeModel.providerID,
            modelID: data.activeModel.modelID,
          };
        }
        if (Array.isArray(data.models)) {
          state.freeModels = data.models
            .filter((m) => m.providerID === 'opencode' && m.free)
            .map((m) => ({ id: m.modelID, providerID: m.providerID, name: m.name }));
        }
      }
    } catch (_) {
      /* keep last known values */
    } finally {
      limitsLoading = false;
      renderLimit();
    }
  }

  /* ---------------- Events ---------------- */
  async function submitDialog() {
    const m = state.modal;
    if (!m || !m.onOk) return;
    els.modalOk.disabled = true;
    try {
      const done = await m.onOk();
      if (done !== false) closeDialog();
    } catch (err) {
      toast('Ошибка: ' + err.message);
    } finally {
      els.modalOk.disabled = false;
    }
  }

  els.stopBtn?.addEventListener('click', interruptActive);
  els.sideList.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]');
    if (act) {
      if (act.dataset.act === 'rename') renameTopic(act.dataset.topicId);
      else if (act.dataset.act === 'delete') deleteTopic(act.dataset.topicId);
      return;
    }
    const btn = e.target.closest('.side-topic[data-topic-id]');
    if (btn) selectTopic(btn.dataset.topicId);
  });
  els.modalOk.addEventListener('click', submitDialog);
  els.modalCancel.addEventListener('click', closeDialog);
  els.modalBackdrop.addEventListener('click', (e) => {
    if (e.target === els.modalBackdrop) closeDialog();
  });
  els.modalBody.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
      e.preventDefault(); submitDialog();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.modal) closeDialog();
  });
  els.sideSearch?.addEventListener('input', renderTopics);
  const sideSearchBtn = $('sideSearchBtn');
  const sideSearchNote = $('sideSearchNote');
  sideSearchBtn?.addEventListener('click', () => {
    if (!sideSearchNote) return;
    sideSearchNote.hidden = !sideSearchNote.hidden;
    if (!sideSearchNote.hidden) els.sideSearch?.focus();
    else { if (els.sideSearch) { els.sideSearch.value=''; renderTopics(); } }
  });
  els.sideNew?.addEventListener('click', newTopic);
  els.sideNewBtn.addEventListener('click', newTopic);
  els.sideToggle.addEventListener('click', () => sideSetHidden(true));
  els.sideReopen.addEventListener('click', () => sideSetHidden(false));
  els.leftEdgeTab.addEventListener('click', () => sideSetHidden(!els.app.classList.contains('sidebar-hidden')));
  els.bottomTopics?.addEventListener('click', () => sideSetHidden(!els.app.classList.contains('sidebar-hidden')));
  els.bottomInspector?.addEventListener('click', () => insSetHidden(!els.app.classList.contains('inspector-hidden')));
  els.bottomTop?.addEventListener('click', () => topSetHidden(!els.limitBar.classList.contains('hidden')));
  els.bottomDash?.addEventListener('click', () => dashSetHidden(!els.dashboardPanel.classList.contains('widgets-off')));
  let suppressTabClick = false;
  const quickLangBtn = $('quickLangBtn');
  if (quickLangBtn) quickLangBtn.addEventListener('click', openLanguageDialog);
  document.querySelectorAll('.widget-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (suppressTabClick) return;
      if (!els.dashboardPanel || els.dashboardPanel.classList.contains('widgets-off')) return;
      const name = btn.dataset.widgetTab;
      const panel = btn.closest('.widget-panel');
      const willOpen = !!panel && !panel.classList.contains('open');
      if (willOpen) {
        sideSetHidden(true);
        insSetHidden(true);
      }
      document.querySelectorAll('.widget-panel').forEach((p) => {
        p.classList.toggle('open', p === panel && willOpen);
      });
      updateComposerLift();
      if (willOpen && name === 'chart') setTimeout(drawLuncChart, 270);
      if (willOpen && name === 'pr') loadPrNotifications(false);
    });
  });
  els.calPrev.addEventListener('click', () => {
    const m = state.dash.calMonth;
    state.dash.calMonth = new Date(m.getFullYear(), m.getMonth() - 1, 1);
    renderCalendar();
  });
  els.calNext.addEventListener('click', () => {
    const m = state.dash.calMonth;
    state.dash.calMonth = new Date(m.getFullYear(), m.getMonth() + 1, 1);
    renderCalendar();
  });
  els.calTitle?.addEventListener('click', () => {
    state.dash.calMonth = new Date();
    renderCalendar();
  });
  els.dashCity.addEventListener('change', () => {
    const city = els.dashCity.value.trim() || DEFAULT_CITY;
    state.dash.weatherCity = city;
    try { localStorage.setItem('oc-chat-weather-city', city); } catch (_) {}
    loadWeather();
  });
  els.dashCity.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); els.dashCity.blur(); }
  });
  els.dashWeatherRefresh?.addEventListener('click', () => loadWeather());
  function applyPair() {
    const base = (els.dashPairBase?.value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || 'LUNC';
    const quote = (els.dashPairQuote?.value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || 'USDT';
    const pair = base + quote;
    state.dash.pair = pair;
    if (els.dashPairBase) els.dashPairBase.value = base;
    if (els.dashPairQuote) els.dashPairQuote.value = quote;
    fitPairInput(els.dashPairBase);
    fitPairInput(els.dashPairQuote);
    try { localStorage.setItem('oc-chat-pair', pair); } catch (_) {}
    loadLunc();
  }
  [els.dashPairBase, els.dashPairQuote].forEach((el) => {
    el?.addEventListener('input', () => fitPairInput(el));
    el?.addEventListener('change', applyPair);
    el?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applyPair(); } });
  });
  els.dashInterval?.addEventListener('change', () => {
    const v = els.dashInterval.value || '1h';
    state.dash.interval = v;
    try { localStorage.setItem('oc-chat-interval', v); } catch (_) {}
    loadLunc();
  });
  els.dashRefresh?.addEventListener('change', () => {
    const ms = Math.min(600000, Math.max(10000, Number(els.dashRefresh.value) || 120000));
    state.dash.refreshMs = ms;
    try { localStorage.setItem('oc-chat-refresh-ms', String(ms)); } catch (_) {}
    scheduleLuncRefresh();
    loadLunc();
  });
  els.limitBar.addEventListener('change', async (e) => {
    const sel = e.target.closest('.limit-model-select');
    if (!sel) return;
    const opt = sel.selectedOptions && sel.selectedOptions[0];
    const providerID = opt ? opt.dataset.provider : '';
    const modelID = opt ? opt.dataset.model : '';
    if (!providerID || !modelID) return;
    try {
      sel.disabled = true;
      const r = await fetch('/config/model', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerID, modelID })
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || data.error) throw new Error(data.error || ('HTTP ' + r.status));
      state.activeModel = { providerID, modelID };
      toast(`Модель переключена: ${providerID}/${modelID}`);
    } catch (err) {
      toast('Не удалось переключить модель: ' + err.message);
    } finally {
      sel.disabled = false;
      loadLimits(true);
    }
  });
  els.limitBar.addEventListener('click', (e) => {
    if (e.target.closest('.limit-model-select')) return;
    loadLimits(true);
  });
  els.sendBtn.addEventListener('click', sendMessage);
  function toggleAttachMenu(show) {
    if (!els.attachMenu) return;
    const open = show === undefined ? els.attachMenu.hidden : show;
    els.attachMenu.hidden = !open;
    els.attachBtn.setAttribute('aria-expanded', String(open));
  }
  els.attachBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleAttachMenu();
  });
  async function pickPhotoFromGallery() {
    try {
      const r = await fetch('/pick-photo', { method: 'POST' });
      const data = await r.json().catch(() => ({}));
      if (!data.ok) {
        if (data.error) toast(data.error);
        return;
      }
      for (const f of (data.files || [])) {
        state.attachments.push({ name: f.name, type: f.type || '', size: f.size || 0, dataUrl: f.dataUrl });
      }
      renderAttachments();
      syncSendButton();
      els.input.focus();
    } catch (err) {
      toast('Не удалось открыть галерею: ' + err.message);
      els.photoInput.click();
    }
  }
  els.attachPhotoBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleAttachMenu(false);
    pickPhotoFromGallery();
  });
  els.attachFileBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleAttachMenu(false);
    els.fileInput.click();
  });
  els.photoInput?.addEventListener('change', () => {
    addFiles(els.photoInput.files);
    els.photoInput.value = '';
  });
  els.fileInput.addEventListener('change', () => {
    addFiles(els.fileInput.files);
    els.fileInput.value = '';
  });
  document.addEventListener('click', (e) => {
    if (els.attachMenu && !els.attachMenu.hidden && !e.target.closest('.attach-anchor')) toggleAttachMenu(false);
  });
  els.attachList.addEventListener('click', (e) => {
    const del = e.target.closest('.attach-del');
    if (!del) return;
    const idx = Number(del.closest('.attach-chip').dataset.idx);
    state.attachments.splice(idx, 1);
    renderAttachments();
    syncSendButton();
  });
  els.emojiBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleEmojiPicker();
  });
  els.emojiPopover.addEventListener('click', (e) => {
    e.stopPropagation();
    const tab = e.target.closest('.emoji-tab');
    if (tab) {
      state.emojiCategory = Number(tab.dataset.cat) || 0;
      renderEmojiPicker();
      return;
    }
    const item = e.target.closest('.emoji-item');
    if (item) insertEmoji(item.dataset.emoji);
  });
  document.addEventListener('click', (e) => {
    if (!els.emojiPopover.hidden && !e.target.closest('.emoji-anchor')) toggleEmojiPicker(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!els.emojiPopover.hidden) toggleEmojiPicker(false);
      toggleAttachMenu(false);
    }
  });

  function insertAtCursor(text) {
    const el = els.input;
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    el.value = el.value.slice(0, start) + text + el.value.slice(end);
    const pos = start + text.length;
    try { el.setSelectionRange(pos, pos); } catch (_) {}
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 180) + 'px';
    syncSendButton();
  }
  let inputComposing = false;
  ['click', 'touchend'].forEach((ev) => {
    document.getElementById('composer')?.addEventListener(ev, (e) => {
      if (e.target === els.input || e.target.closest('button, .emoji-anchor')) return;
      els.input.focus();
      const end = els.input.value.length;
      try { els.input.setSelectionRange(end, end); } catch (_) {}
    });
  });
  ['pointerdown', 'touchstart'].forEach((ev) => {
    els.input.addEventListener(ev, () => { els.input.focus(); }, { passive: true });
  });
  els.input.addEventListener('compositionstart', () => { inputComposing = true; });
  els.input.addEventListener('compositionend', () => { inputComposing = false; });
  els.input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !inputComposing) {
      e.preventDefault();
      sendMessage();
    }
  });
  els.input.addEventListener('input', () => {
    // Do not rewrite the value while typing: on Android IME/autocorrect this breaks composition.
    els.input.style.height = 'auto';
    els.input.style.height = Math.min(els.input.scrollHeight, 180) + 'px';
    syncSendButton();
  });

  els.choiceBox.addEventListener('click', (e) => {
    const btn = e.target.closest('.choice-plus');
    if (!btn || btn.disabled) return;
    const choice = btn.dataset.choice;
    const box = els.choiceBox;
    box.querySelectorAll('.choice-plus').forEach((b) => { b.disabled = true; });
    btn.closest('.choice-card').classList.add('selected');
    btn.innerHTML = '✓';
    btn.classList.add('picked');
    try { localStorage.setItem('oc-chat-pending-choice', 'done'); localStorage.setItem('oc-chat-demo-choice', 'done4'); } catch (_) {}
    els.input.value = choice;
    syncSendButton();
    sendMessage();
  });

  els.chatContainer.addEventListener('click', (e) => {
    const formSubmit = e.target.closest('[data-form-submit]');
    if (formSubmit) {
      submitFormAnswer(formSubmit.dataset.formSubmit, formSubmit.dataset.sessionId, formSubmit);
      return;
    }
    const formCancel = e.target.closest('[data-form-cancel]');
    if (formCancel) {
      formCancel.disabled = true;
      cancelFormAnswer(formCancel.dataset.formCancel, formCancel.dataset.sessionId);
      return;
    }
    const permBtn = e.target.closest('[data-perm-decision]');
    if (permBtn) {
      permBtn.disabled = true;
      replyPermission(permBtn.dataset.sessionId, permBtn.dataset.permId, permBtn.dataset.permDecision)
        .catch((err) => {
          permBtn.disabled = false;
          toast('Ошибка: ' + err.message);
        });
      return;
    }
    const modelBtn = e.target.closest('[data-model-switch]');
    if (modelBtn) {
      switchSessionModel(modelBtn.dataset.modelSwitch).catch((err) => toast('Ошибка: ' + err.message));
      return;
    }
    const copy = e.target.closest('.copy-code');
    if (copy) {
      const code = copy.closest('.code-block').querySelector('pre code').textContent;
      navigator.clipboard.writeText(code).then(() => {
        copy.textContent = 'Скопировано';
        setTimeout(() => { copy.textContent = 'Копировать'; }, 1400);
      });
    }
  });

  els.inspFilters.addEventListener('click', (e) => {
    const chip = e.target.closest('.insp-chip');
    if (chip) insApplyFilter(chip.dataset.filter);
  });
  els.inspClear.addEventListener('click', () => insClear({ keepPermissions: true }));
  els.inspToggle.addEventListener('click', () => insSetHidden(true));
  els.inspReopen.addEventListener('click', () => insSetHidden(false));
  els.rightEdgeTab.addEventListener('click', () => insSetHidden(!els.app.classList.contains('inspector-hidden')));
  els.inspBody.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-perm-decision]');
    if (!btn) return;
    btn.disabled = true;
    try {
      await api(`/session/${encodeURIComponent(btn.dataset.sessionId)}/permission/${encodeURIComponent(btn.dataset.permId)}/reply`,
        { method: 'POST', body: { decision: btn.dataset.permDecision } });
      const key = 'perm-' + btn.dataset.permId;
      const entry = state.insp.byKey.get(key);
      if (entry) {
        insAdd({
          key, tag: btn.dataset.permDecision, tagClass: btn.dataset.permDecision === 'reject' ? 'error' : 'ok',
          content: `<div class="insp-perm-res"><span data-i18n>Ответ: </span>${escapeHtml(btn.dataset.permDecision)}</div>`,
          html: true
        });
        entry.el.dataset.permId = '';
      }
    } catch (err) {
      btn.disabled = false;
      toast('Ошибка: ' + err.message);
    }
  });

  /* ---------------- Dashboard panel ---------------- */
  function drawClock() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    els.dashClock.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    const weekday = d.toLocaleDateString(LOCALE, { weekday: 'long' });
    const fullDate = d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });
    els.dashDate.innerHTML =
      `<div>${escapeHtml(weekday)}</div><div>${escapeHtml(fullDate)}</div>`;
  }

  function todayDate() { return new Date(); }
  function calDateKey(year, month, day) {
    return year + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
  }
  function loadCalTasks() {
    try {
      const raw = localStorage.getItem('oc-chat-cal-tasks');
      state.dash.tasks = raw ? JSON.parse(raw) || {} : {};
    } catch (_) { state.dash.tasks = {}; }
  }
  function saveCalTasks() {
    try { localStorage.setItem('oc-chat-cal-tasks', JSON.stringify(state.dash.tasks || {})); } catch (_) {}
    renderTodayTasks();
  }

  function renderTodayTasks() {
    if (!els.sideTodayDate || !els.sideTodayTasks) return;
    const now = new Date();
    const key = calDateKey(now.getFullYear(), now.getMonth(), now.getDate());
    els.sideTodayDate.textContent = '📅 ' + now.toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const list = (state.dash.tasks && state.dash.tasks[key]) || [];
    if (!list.length) {
      els.sideTodayTasks.innerHTML = '<div class="side-today-empty ok">На сегодня дел нет</div><div class="side-today-note">* Для добавления дел используйте календарь</div>';
      return;
    }
    els.sideTodayTasks.innerHTML = '<div class="side-today-empty busy">Есть дела на сегодня:</div>' + list.map((t, i) =>
      `<div class="side-today-task ${t.done ? 'done' : ''}" title="${escapeHtml(t.text)}">${i + 1}. ${escapeHtml(t.text)}</div>`
    ).join('');
  }

  function windowTargets(key) {
    if (key === 'topics') return [els.sidebar].filter(Boolean);
    if (key === 'chat') return [document.querySelector('.chat-zone-assistant'), document.querySelector('.chat-zone-user'), document.querySelector('.composer-wrap')].filter(Boolean);
    if (key === 'insp') return [document.querySelector('.inspector')].filter(Boolean);
    if (key === 'top') return [els.limitBar].filter(Boolean);
    if (key === 'bottom') return Array.from(document.querySelectorAll('.widget-panel'));
    return [];
  }

  function textureStyle(cfg) {
    const t = cfg.texture || 'default';
    if (t === 'default') return { backgroundImage: '', backgroundSize: '', backgroundRepeat: '', backgroundBlendMode: '' };
    if (t === 'none') return { backgroundImage: 'none', backgroundSize: '', backgroundRepeat: '', backgroundBlendMode: '' };
    if (t === 'silk') return { backgroundImage: "url('/silk.svg')", backgroundSize: '24px 24px', backgroundRepeat: 'repeat', backgroundBlendMode: 'overlay' };
    if (t === 'linen') return { backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,.04) 0, rgba(255,255,255,.04) 2px, transparent 2px, transparent 8px)', backgroundSize: 'auto', backgroundRepeat: 'repeat', backgroundBlendMode: 'normal' };
    if (t === 'dots') return { backgroundImage: 'radial-gradient(rgba(255,255,255,.10) 1px, transparent 1px)', backgroundSize: '10px 10px', backgroundRepeat: 'repeat', backgroundBlendMode: 'normal' };
    if (t === 'lines') return { backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,.05) 0, rgba(255,255,255,.05) 1px, transparent 1px, transparent 8px)', backgroundSize: 'auto', backgroundRepeat: 'repeat', backgroundBlendMode: 'normal' };
    if (t === 'grid') return { backgroundImage: 'linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)', backgroundSize: '12px 12px', backgroundRepeat: 'repeat', backgroundBlendMode: 'normal' };
    if (t === 'custom' && cfg.textureData) return { backgroundImage: `url("${cfg.textureData}")`, backgroundSize: '96px 96px', backgroundRepeat: 'repeat', backgroundBlendMode: 'overlay' };
    return { backgroundImage: '', backgroundSize: '', backgroundRepeat: '', backgroundBlendMode: '' };
  }

  function applyWindowSettings() {
    const wins = state.settings.windows || {};
    for (const key of ['topics','chat','insp','top','bottom']) {
      const cfg = wins[key] || {};
      const targets = windowTargets(key);
      const tex = textureStyle(cfg);
      for (const el of targets) {
        el.style.backgroundColor = cfg.bgColor || '';
        el.style.color = cfg.textColor || '';
        el.style.fontFamily = cfg.fontFamily || '';
        el.style.fontSize = cfg.fontSize ? (cfg.fontSize + 'px') : '';
        el.style.backgroundImage = tex.backgroundImage;
        el.style.backgroundSize = tex.backgroundSize;
        el.style.backgroundRepeat = tex.backgroundRepeat;
        el.style.backgroundBlendMode = tex.backgroundBlendMode;
      }
    }
  }

  function applySettings() {
    const size = Math.min(22, Math.max(12, Number(state.settings.chatFontSize) || 15));
    state.settings.chatFontSize = size;
    document.documentElement.style.setProperty('--chat-font-size', size + 'px');
    const safeMarker = (v, fallback) => {
      const allowed = ['●','■','▲','★','/','#'];
      return allowed.includes(v) ? v : fallback;
    };
    const safeColor = (v, fallback) => /^#[0-9a-fA-F]{6}$/.test(v || '') ? v : fallback;
    state.settings.evaMarker = safeMarker(state.settings.evaMarker, '●');
    state.settings.userMarker = safeMarker(state.settings.userMarker, '■');
    state.settings.evaMarkerColor = safeColor(state.settings.evaMarkerColor, '#3dff8a');
    state.settings.userMarkerColor = safeColor(state.settings.userMarkerColor, '#4d8dff');
    document.documentElement.style.setProperty('--eva-marker', '"' + state.settings.evaMarker + '"');
    document.documentElement.style.setProperty('--eva-marker-color', state.settings.evaMarkerColor);
    document.documentElement.style.setProperty('--user-marker', '"' + state.settings.userMarker + '"');
    document.documentElement.style.setProperty('--user-marker-color', state.settings.userMarkerColor);
    applyWindowSettings();
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem('oc-chat-settings');
      if (raw) {
        const s = JSON.parse(raw) || {};
        if (s.chatFontSize) state.settings.chatFontSize = Number(s.chatFontSize) || 15;
        if (s.evaMarker) state.settings.evaMarker = s.evaMarker;
        if (s.evaMarkerColor) state.settings.evaMarkerColor = s.evaMarkerColor;
        if (s.userMarker) state.settings.userMarker = s.userMarker;
        if (s.userMarkerColor) state.settings.userMarkerColor = s.userMarkerColor;
        if (s.windows && typeof s.windows === 'object') {
          for (const k of Object.keys(state.settings.windows)) {
            if (s.windows[k] && typeof s.windows[k] === 'object') Object.assign(state.settings.windows[k], s.windows[k]);
          }
        }
      }
    } catch (_) {}
    applySettings();
  }

  function saveSettings() {
    try { localStorage.setItem('oc-chat-settings', JSON.stringify(state.settings)); } catch (_) {}
    applySettings();
  }

  function winCfg(key) { return (state.settings.windows && state.settings.windows[key]) || {}; }
  function textureOptions(selected) {
    const opts = [['default','По умолчанию'],['silk','Шёлк'],['none','Нет'],['linen','Лён'],['dots','Точки'],['lines','Линии'],['grid','Сетка'],['custom','Из файла']];
    return opts.map(([v,l]) => `<option value="${v}" ${selected===v?'selected':''}>${l}</option>`).join('');
  }
  function fontOptions(selected) {
    const opts = [['','Системный'],['Ubuntu, sans-serif','Ubuntu'],['"Ubuntu Mono", monospace','Ubuntu Mono'],['Georgia, serif','Serif'],['Arial, sans-serif','Arial']];
    return opts.map(([v,l]) => `<option value="${escapeHtml(v)}" ${selected===v?'selected':''}>${l}</option>`).join('');
  }
  function windowSettingsFields(key, label) {
    const c = winCfg(key);
    const bgCleared = !c.bgColor;
    const tcCleared = !c.textColor;
    return `
      <div class="settings-subhead">Оформление: ${escapeHtml(label)}</div>
      <label class="settings-row"><span>Текстура</span>
        <div class="settings-marker-wrap">
          <select class="modal-input settings-input" id="setTex_${key}">${textureOptions(c.texture || 'default')}</select>
          <input type="file" id="setTexFile_${key}" accept="image/*" hidden>
          <button type="button" class="secondary settings-file-btn" data-tex-pick="${key}" title="Выбрать файл текстуры">Файл</button>
        </div>
      </label>
      <label class="settings-row"><span>Цвет фона</span><div class="settings-marker-wrap"><input class="settings-color" id="setBg_${key}" type="color" value="${escapeHtml(c.bgColor || '#627da3')}" data-cleared="${bgCleared?'1':''}" style="${bgCleared?'opacity:.35':''}"><button type="button" class="secondary settings-clear-btn" data-clear-color="setBg_${key}" title="Сбросить цвет фона">${bgCleared?'Сброшено':'Сброс'}</button></div></label>
      <label class="settings-row"><span>Шрифт</span><select class="modal-input settings-input" id="setFont_${key}">${fontOptions(c.fontFamily || '')}</select></label>
      <label class="settings-row"><span>Размер шрифта (px)</span><input class="modal-input settings-input" id="setFontSizeWin_${key}" type="number" min="10" max="28" placeholder="по умолч." value="${escapeHtml(c.fontSize ? String(c.fontSize) : '')}"></label>
      <label class="settings-row"><span>Цвет шрифта</span><div class="settings-marker-wrap"><input class="settings-color" id="setTextColor_${key}" type="color" value="${escapeHtml(c.textColor || '#e0e0e0')}" data-cleared="${tcCleared?'1':''}" style="${tcCleared?'opacity:.35':''}"><button type="button" class="secondary settings-clear-btn" data-clear-color="setTextColor_${key}" title="Сбросить цвет шрифта">${tcCleared?'Сброшено':'Сброс'}</button></div></label>`;
  }
  function readWindowSettings(key) {
    const cfg = state.settings.windows[key] || (state.settings.windows[key] = {});
    cfg.texture = document.getElementById('setTex_' + key)?.value || 'default';
    const bg = document.getElementById('setBg_' + key)?.value;
    const tc = document.getElementById('setTextColor_' + key)?.value;
    // only store colors if user didn't clear them (we track cleared via data attr)
    const bgEl = document.getElementById('setBg_' + key);
    const tcEl = document.getElementById('setTextColor_' + key);
    cfg.bgColor = bgEl?.dataset.cleared === '1' ? '' : (bg || '');
    cfg.textColor = tcEl?.dataset.cleared === '1' ? '' : (tc || '');
    cfg.fontFamily = document.getElementById('setFont_' + key)?.value || '';
    const fs = document.getElementById('setFontSizeWin_' + key)?.value;
    cfg.fontSize = fs ? Math.min(28, Math.max(10, Number(fs) || 0)) || '' : '';
    // textureData is set by file picker handler
  }

  async function openSettings() {
    let conn = { serviceUrl:'', effectiveUrl:'', serviceConfig:'', opencodeBin:'', port:'', workspace:'/root', agent:'build' };
    try { conn = await (await fetch('/config/connection')).json(); } catch (_) {}
    let team = { teamLearning: 'on', memoryLearning: 'on', teamCloudPath: '' };
    try { team = (await (await fetch('/config/team')).json()).settings || team; } catch (_) {}
    await loadAgents();
    let currentModel = null;
    try {
      const mres = await api('/model/default');
      currentModel = mres?.data || null;
    } catch (_) {}
    const currentModelLabel = currentModel
      ? `${currentModel.providerID || ''}/${currentModel.modelID || currentModel.id || ''}${currentModel.name ? ' · ' + currentModel.name : ''}`
      : (state.activeModel ? `${state.activeModel.providerID || ''}/${state.activeModel.modelID || ''}` : 'не определена');
    const agentOptions = (state.agents.length ? state.agents : [{id:'build', name:'Build'}, {id:'plan', name:'Plan'}])
      .map(a => `<option value="${escapeHtml(a.id)}" ${state.agent === a.id ? 'selected' : ''}>${escapeHtml(a.name || a.id)}</option>`).join('');
    const refreshOptions = [
      [10000,'10 сек'],[30000,'30 сек'],[60000,'1 мин'],[120000,'2 мин'],[300000,'5 мин'],[600000,'10 мин']
    ].map(([v,l]) => `<option value="${v}" ${Number(state.dash.refreshMs)===v?'selected':''}>${l}</option>`).join('');
    const intervalOptions = [['1m','1 мин'],['1h','1 час'],['1d','1 день'],['1M','1 месяц']]
      .map(([v,l]) => `<option value="${v}" ${state.dash.interval===v?'selected':''}>${l}</option>`).join('');
    const parts = splitPair(state.dash.pair || 'LUNCUSDT');
    const panels = {
      sidebar: !els.app.classList.contains('sidebar-hidden'),
      inspector: !els.app.classList.contains('inspector-hidden'),
      top: !els.limitBar.classList.contains('hidden'),
      dash: !els.dashboardPanel.classList.contains('widgets-off')
    };
    openDialog({
      title: 'Настройки',
      body: `
        <div class="settings-tabs" id="settingsTabs">
          <button type="button" class="settings-tab active" data-set-tab="topics" title="Настройки окна тем">Темы</button>
          <button type="button" class="settings-tab" data-set-tab="chat" title="Настройки чата">Чат</button>
          <button type="button" class="settings-tab" data-set-tab="insp" title="Настройки окна хода работы">Ход работы</button>
          <button type="button" class="settings-tab" data-set-tab="top" title="Настройки верхней панели">Верхнее</button>
          <button type="button" class="settings-tab" data-set-tab="bottom" title="Настройки нижней панели">Нижнее</button>
          <button type="button" class="settings-tab" data-set-tab="conn" title="Настройки подключения к ИИ">Подключение</button>
          <button type="button" class="settings-tab" data-set-tab="learn" title="Совместное обучение">Обучение</button>
        </div>
        <div class="settings-pane active" data-set-pane="topics">
          <label class="settings-row settings-check"><span>Показывать окно тем</span><input id="setShowSidebar" type="checkbox" ${panels.sidebar?'checked':''}></label>
          ${windowSettingsFields('topics', 'окно тем')}
        </div>
        <div class="settings-pane" data-set-pane="chat">
          <label class="settings-row"><span>Размер шрифта чата (px)</span><input class="modal-input settings-input" id="setFontSize" type="number" min="12" max="22" value="${escapeHtml(String(state.settings.chatFontSize || 15))}"></label>
          <label class="settings-row"><span>Маркер AI WorkStation Mobile</span>
            <div class="settings-marker-wrap">
              <select class="modal-input settings-input" id="setEvaMarker">
                ${[['●','Круг'],['■','Квадрат'],['▲','Треугольник'],['★','Звёздочка'],['/','Слеш'],['#','Решётка']].map(([v,l])=>`<option value="${v}" ${state.settings.evaMarker===v?'selected':''}>${l} (${v})</option>`).join('')}
              </select>
              <input class="settings-color" id="setEvaMarkerColor" type="color" value="${escapeHtml(state.settings.evaMarkerColor || '#3dff8a')}">
            </div>
          </label>
          <label class="settings-row"><span>Маркер ваших вопросов</span>
            <div class="settings-marker-wrap">
              <select class="modal-input settings-input" id="setUserMarker">
                ${[['●','Круг'],['■','Квадрат'],['▲','Треугольник'],['★','Звёздочка'],['/','Слеш'],['#','Решётка']].map(([v,l])=>`<option value="${v}" ${state.settings.userMarker===v?'selected':''}>${l} (${v})</option>`).join('')}
              </select>
              <input class="settings-color" id="setUserMarkerColor" type="color" value="${escapeHtml(state.settings.userMarkerColor || '#4d8dff')}">
            </div>
          </label>
          ${windowSettingsFields('chat', 'окно чата')}
        </div>
        <div class="settings-pane" data-set-pane="insp">
          <label class="settings-row settings-check"><span>Показывать окно хода работы</span><input id="setShowInspector" type="checkbox" ${panels.inspector?'checked':''}></label>
          ${windowSettingsFields('insp', 'окно хода работы')}
        </div>
        <div class="settings-pane" data-set-pane="top">
          <label class="settings-row settings-check"><span>Показывать верхнее окно</span><input id="setShowTop" type="checkbox" ${panels.top?'checked':''}></label>
          ${windowSettingsFields('top', 'верхнее окно')}
        </div>
        <div class="settings-pane" data-set-pane="bottom">
          <label class="settings-row settings-check"><span>Показывать нижнее окно</span><input id="setShowDash" type="checkbox" ${panels.dash?'checked':''}></label>
          <label class="settings-row"><span>Город погоды</span><input class="modal-input settings-input" id="setCity" type="text" value="${escapeHtml(state.dash.weatherCity || DEFAULT_CITY)}"></label>
          <label class="settings-row"><span>Крипто-пара</span>
            <div class="settings-pair">
              <input class="modal-input settings-input settings-pair-input" id="setPairBase" type="text" value="${escapeHtml(parts.base)}">
              <span class="settings-sep">/</span>
              <input class="modal-input settings-input settings-pair-input" id="setPairQuote" type="text" value="${escapeHtml(parts.quote)}">
            </div>
          </label>
          <label class="settings-row"><span>Свеча графика</span><select class="modal-input settings-input" id="setInterval">${intervalOptions}</select></label>
          <label class="settings-row"><span>Обновление графика</span><select class="modal-input settings-input" id="setRefresh">${refreshOptions}</select></label>
          ${windowSettingsFields('bottom', 'нижнее окно')}
        </div>
        <div class="settings-pane" data-set-pane="conn">
          <label class="settings-row"><span>Агент OpenCode</span>
            <select class="modal-input settings-input" id="setAgent">${agentOptions}</select>
          </label>
          <div class="settings-row"><span>Рабочая папка</span><div class="settings-static">${escapeHtml(conn.workspace || '/root')}</div></div>
          <div class="settings-row"><span>Текущая модель OpenCode</span><div class="settings-static">${escapeHtml(currentModelLabel)}</div></div>
          <div class="settings-row"><span>Текущий адрес</span><div class="settings-static" id="setConnEffective">${escapeHtml(conn.effectiveUrl || 'не найден')}</div></div>
          <div class="settings-row"><span>Файл авторизации OpenCode</span><div class="settings-static">${escapeHtml(conn.serviceConfig || '')}</div></div>
          <div class="settings-row"><span>Исполняемый файл OpenCode</span><div class="settings-static">${escapeHtml(conn.opencodeBin || '')}</div></div>
          <label class="settings-row"><span>Ключ настройки AIWM</span><input class="modal-input settings-input" id="setSetupKey" type="text" autocomplete="off" spellcheck="false" placeholder="AIWM1-..."></label>
          <div class="settings-row settings-row-actions"><span></span><button type="button" class="secondary settings-reset-btn" id="setApplySetupKey" title="Применить ключ AIWM1-...">Применить ключ</button></div>
          <div class="settings-hint" id="setSetupKeyStatus"></div>
          <label class="settings-row"><span>DeepSeek API-ключ</span><input class="modal-input settings-input" id="setDeepSeekKey" type="password" autocomplete="off" spellcheck="false" placeholder="sk-..."></label>
          <div class="settings-row settings-row-actions"><span></span><button type="button" class="secondary settings-reset-btn" id="setSaveDeepSeekKey" title="Сохранить DeepSeek API-ключ в OpenCode">Сохранить ключ DeepSeek</button></div>
          <div class="settings-hint" id="setDeepSeekKeyStatus"></div>
          <div class="settings-row settings-row-actions"><span>Проверка</span><button type="button" class="secondary settings-reset-btn" id="setTestConn" title="Проверить подключение к сервису">Проверить подключение</button></div>
          <div class="settings-row settings-row-actions"><span>Русский ввод</span><button type="button" class="secondary settings-reset-btn" id="setOpenBrowser" title="Открыть приложение в системном браузере устройства с системной клавиатурой">Открыть в браузере телефона</button></div>
          <div class="settings-hint" id="setConnStatus">OpenCode — единственный режим подключения: сессии, инструменты и поток событий работают через локальный сервис OpenCode. Кнопка «Проверить подключение» проверяет, что сервис отвечает.</div>
        </div>
        <div class="settings-pane" data-set-pane="learn">
          <div class="settings-subhead">Совместное обучение структуре работы</div>
          <label class="settings-row"><span>Режим совместного обучения структуре работы</span>
            <select class="modal-input settings-input" id="setTeamLearning">
              <option value="on" ${team.teamLearning === 'off' ? '' : 'selected'}>Включён</option>
              <option value="off" ${team.teamLearning === 'off' ? 'selected' : ''}>Выключен</option>
            </select>
          </label>
          <label class="settings-row"><span>Облачное хранилище (необязательно)</span><input class="modal-input settings-input" id="setTeamCloudPath" type="text" autocomplete="off" spellcheck="false" placeholder="по умолчанию — рядом с AI Memory" value="${escapeHtml(team.teamCloudPath || '')}"></label>
          <div class="settings-hint" id="setTeamStatus">Включён — это устройство кладёт свой файл <code>Aiwm_work_structure.md</code> в облачную папку <code>AI Team</code>, забирает оттуда структуры других устройств (например, AIW) и учится по сводке <code>TEAM.md</code>. Выключен — обмен остановится, локальные файлы останутся. В поле можно указать свою папку облачного хранилища (rclone-путь, например <code>AI WorkStation/AI WorkStation Cloud</code>): внутри неё будет папка <code>AI Team</code>.</div>
          <div class="settings-subhead">Совместное обучение работе с памятью</div>
          <label class="settings-row"><span>Режим совместного обучения работе с памятью</span>
            <select class="modal-input settings-input" id="setMemoryLearning">
              <option value="on" ${team.memoryLearning === 'off' ? '' : 'selected'}>Включён</option>
              <option value="off" ${team.memoryLearning === 'off' ? 'selected' : ''}>Выключен</option>
            </select>
          </label>
          <div class="settings-hint" id="setMemoryTeamStatus">Включён — это устройство кладёт свой файл <code>Aiwm_memory_structure.md</code> в облачную папку <code>AI Team</code> (ту же, что и для структур работы), забирает оттуда файлы о работе с памятью других устройств (например, AIW) и учится по сводке <code>MEMORY_TEAM.md</code>. Выключен — обмен файлами о работе с памятью остановится, локальные файлы останутся.</div>
        </div>
        <div class="settings-pane" data-set-pane="about">
          <div class="about-block">
            <div class="about-title"><span class="brand-emblem" aria-hidden="true"><span></span><span></span></span>AI WorkStation Mobile</div>
            <div class="about-line"><span>Версия:</span> Ver 0.1.1d (мобильная версия)</div>
            <div class="about-line"><span>Автор:</span> Adam Noue</div>
            <div class="about-line"><span>Назначение:</span> мобильный клиент для работы с ИИ-агентом OpenCode (агент Build и другие агенты OpenCode, рабочая папка /root).</div>
            <div class="about-line"><span>Подключение:</span> OpenCode — полная работа чата, тем, инструментов и потока событий.</div>
            <div class="about-line"><span>Данные:</span> настройки интерфейса хранятся локально в браузере (localStorage), темы и сообщения — в OpenCode на устройстве.</div>
            <div class="about-line"><span>Интерфейс:</span> нумерованные темы с переименованием и удалением, чат, ход работы, дашборд (часы, погода, календарь дел, график), боковые и нижние панели, оформление окон.</div>
          </div>
          <div class="about-donate">
            <div class="about-line"><span>Поддержать проект:</span> <a class="about-donate-link" href="https://www.donationalerts.com/r/adamnoue" target="_blank" rel="noopener">https://www.donationalerts.com/r/adamnoue</a></div>
            <a class="about-donate-qr" href="https://www.donationalerts.com/r/adamnoue" target="_blank" rel="noopener" title="Открыть DonationAlerts">
              <img src="/donationalerts-qr.svg" alt="QR-код DonationAlerts">
            </a>
          </div>
        </div>
        <div class="settings-common">
          <button type="button" class="settings-tab" data-set-tab="about" title="Информация о программе">О программе</button>
          <button type="button" class="secondary settings-reset-btn" id="setResetUi" title="Сбросить настройки интерфейса">Сбросить настройки UI</button>
        </div>`,
      okText: 'Сохранить',
      dialogClass: 'modal-settings',
      onOk: async () => {
        const narrow = matchMedia('(max-width: 820px)').matches;
        const showSidebar = document.getElementById('setShowSidebar')?.checked;
        const showInspector = document.getElementById('setShowInspector')?.checked;
        const showTop = document.getElementById('setShowTop')?.checked;
        const showDash = document.getElementById('setShowDash')?.checked;
        sideSetHidden(!showSidebar, { exclusive: narrow });
        insSetHidden(!showInspector, { exclusive: narrow });
        topSetHidden(!showTop);
        dashSetHidden(!showDash);

        const chatFontSize = Math.min(22, Math.max(12, Number(document.getElementById('setFontSize')?.value) || 15));
        state.settings.chatFontSize = chatFontSize;
        state.settings.evaMarker = document.getElementById('setEvaMarker')?.value || '●';
        state.settings.evaMarkerColor = document.getElementById('setEvaMarkerColor')?.value || '#3dff8a';
        state.settings.userMarker = document.getElementById('setUserMarker')?.value || '■';
        state.settings.userMarkerColor = document.getElementById('setUserMarkerColor')?.value || '#4d8dff';
        for (const k of ['topics','chat','insp','top','bottom']) readWindowSettings(k);
        saveSettings();

        const city = (document.getElementById('setCity')?.value || '').trim() || DEFAULT_CITY;
        const base = (document.getElementById('setPairBase')?.value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g,'') || 'LUNC';
        const quote = (document.getElementById('setPairQuote')?.value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g,'') || 'USDT';
        const interval = document.getElementById('setInterval')?.value || '1h';
        const refreshMs = Number(document.getElementById('setRefresh')?.value) || 120000;

        state.dash.weatherCity = city;
        try { localStorage.setItem('oc-chat-weather-city', city); } catch (_) {}
        if (els.dashCity) els.dashCity.value = city;

        state.dash.pair = base + quote;
        if (els.dashPairBase) els.dashPairBase.value = base;
        if (els.dashPairQuote) els.dashPairQuote.value = quote;
        fitPairInput(els.dashPairBase); fitPairInput(els.dashPairQuote);
        try { localStorage.setItem('oc-chat-pair', state.dash.pair); } catch (_) {}

        state.dash.interval = interval;
        if (els.dashInterval) els.dashInterval.value = interval;
        try { localStorage.setItem('oc-chat-interval', interval); } catch (_) {}

        state.dash.refreshMs = refreshMs;
        if (els.dashRefresh) els.dashRefresh.value = String(refreshMs);
        try { localStorage.setItem('oc-chat-refresh-ms', String(refreshMs)); } catch (_) {}

        const chosenAgent = (document.getElementById('setAgent')?.value || 'build').trim() || 'build';
        state.agent = chosenAgent;
        try { localStorage.setItem('oc-chat-agent', chosenAgent); } catch (_) {}

        // Режим совместного обучения структуре работы: хранится на сервере, его читает sync_memory.py.
        try {
          await fetch('/config/team', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
              teamLearning: document.getElementById('setTeamLearning')?.value === 'off' ? 'off' : 'on',
              memoryLearning: document.getElementById('setMemoryLearning')?.value === 'off' ? 'off' : 'on',
              teamCloudPath: (document.getElementById('setTeamCloudPath')?.value || '').trim()
            })
          });
        } catch (_) {}

        loadWeather();
        loadLunc();
        scheduleLuncRefresh();
        toast('Настройки сохранены');
        return true;
      }
    });

    els.modalBody.querySelectorAll('[data-set-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.setTab;
        els.modalBody.querySelectorAll('[data-set-tab]').forEach(b => b.classList.toggle('active', b.dataset.setTab === tab));
        els.modalBody.querySelectorAll('[data-set-pane]').forEach(p => p.classList.toggle('active', p.dataset.setPane === tab));
      });
    });
    if (matchMedia('(max-width: 820px)').matches) {
      const cbSide = document.getElementById('setShowSidebar');
      const cbInsp = document.getElementById('setShowInspector');
      cbSide?.addEventListener('change', () => { if (cbSide.checked && cbInsp) cbInsp.checked = false; });
      cbInsp?.addEventListener('change', () => { if (cbInsp.checked && cbSide) cbSide.checked = false; });
    }
    els.modalBody.querySelectorAll('[data-tex-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.texPick;
        const inp = document.getElementById('setTexFile_' + key);
        if (inp) inp.click();
      });
    });
    els.modalBody.querySelectorAll('input[type="file"][id^="setTexFile_"]').forEach(inp => {
      inp.addEventListener('change', () => {
        const key = inp.id.replace('setTexFile_', '');
        const file = inp.files && inp.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (!state.settings.windows[key]) state.settings.windows[key] = {};
          state.settings.windows[key].textureData = String(reader.result || '');
          const sel = document.getElementById('setTex_' + key);
          if (sel) sel.value = 'custom';
          toast('Текстура загружена: ' + file.name);
        };
        reader.readAsDataURL(file);
      });
    });
    els.modalBody.querySelectorAll('[data-clear-color]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.clearColor;
        const inp = document.getElementById(id);
        if (!inp) return;
        inp.dataset.cleared = inp.dataset.cleared === '1' ? '' : '1';
        inp.style.opacity = inp.dataset.cleared === '1' ? '0.35' : '';
        btn.textContent = inp.dataset.cleared === '1' ? 'Сброшено' : 'Сброс';
      });
    });
    els.modalBody.querySelectorAll('.settings-color').forEach(inp => {
      inp.addEventListener('input', () => {
        inp.dataset.cleared = '';
        inp.style.opacity = '';
        const btn = els.modalBody.querySelector(`[data-clear-color="${inp.id}"]`);
        if (btn) btn.textContent = 'Сброс';
      });
    });

    const testConnBtn = document.getElementById('setTestConn');
    testConnBtn?.addEventListener('click', async () => {
      const status = document.getElementById('setConnStatus');
      const eff = document.getElementById('setConnEffective');
      if (status) status.textContent = 'Проверка подключения...';
      try {
        const r = await fetch('/config/connection/test');
        const d = await r.json();
        if (eff) eff.textContent = d.url || 'не найден';
        if (status) status.textContent = d.ok ? ('Подключение OK: ' + (d.url || '') + (d.health ? ' / ответ: ' + d.health : '')) : ('Ошибка подключения: ' + (d.error || 'неизвестно'));
      } catch (e) {
        if (status) status.textContent = 'Ошибка проверки: ' + e.message;
      }
    });

    const applySetupKeyBtn = document.getElementById('setApplySetupKey');
    applySetupKeyBtn?.addEventListener('click', async () => {
      const status = document.getElementById('setSetupKeyStatus');
      const input = document.getElementById('setSetupKey');
      const key = (input?.value || '').trim();
      if (!key) {
        if (status) status.textContent = 'Вставь ключ AIWM1-...';
        return;
      }
      if (status) status.textContent = 'Применяю ключ...';
      try {
        const r = await fetch('/config/setup', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({key})
        });
        const d = await r.json();
        if (status) status.textContent = d.ok ? (d.message || ('Ключ применён: ' + (d.model || ''))) : ('Ошибка: ' + (d.error || 'неизвестно'));
        if (d.ok) {
          try { await loadModels(); } catch (_) {}
          toast('Ключ AIWM применён');
        }
      } catch (e) {
        if (status) status.textContent = 'Ошибка применения ключа: ' + e.message;
      }
    });

    const saveDeepSeekKeyBtn = document.getElementById('setSaveDeepSeekKey');
    saveDeepSeekKeyBtn?.addEventListener('click', async () => {
      const status = document.getElementById('setDeepSeekKeyStatus');
      const input = document.getElementById('setDeepSeekKey');
      const apiKey = (input?.value || '').trim();
      if (!apiKey) {
        if (status) status.textContent = 'Вставь DeepSeek API-ключ';
        return;
      }
      if (status) status.textContent = 'Сохраняю ключ в OpenCode...';
      try {
        const r = await fetch('/config/deepseek-key', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({apiKey})
        });
        const d = await r.json();
        if (status) status.textContent = d.ok ? (d.message || 'DeepSeek API-ключ сохранён') : ('Ошибка: ' + (d.error || 'неизвестно'));
        if (d.ok && input) input.value = '';
        if (d.ok) toast('DeepSeek API-ключ сохранён');
      } catch (e) {
        if (status) status.textContent = 'Ошибка сохранения ключа: ' + e.message;
      }
    });

    document.getElementById('setOpenBrowser')?.addEventListener('click', async () => {
      try { await fetch('/open-browser', { method: 'POST' }); toast('Открываю в системном браузере устройства'); }
      catch (e) { toast('Не удалось открыть браузер: ' + e.message); }
    });

    const resetBtn = document.getElementById('setResetUi');
    resetBtn?.addEventListener('click', () => {
      if (!confirm(t('Сбросить настройки интерфейса (город, пара, график, шрифт, панели)?'))) return;
      ['oc-chat-settings','oc-chat-weather-city','oc-chat-pair','oc-chat-interval','oc-chat-refresh-ms','oc-chat-ui-panels','oc-chat-sidebar-hidden','oc-chat-insp-hidden','oc-chat-dash-hidden','oc-chat-widgets-hidden','oc-chat-top-hidden'].forEach(k => { try { localStorage.removeItem(k); } catch (_) {} });
      state.settings.chatFontSize = 15;
      state.settings.evaMarker = '●';
      state.settings.evaMarkerColor = '#3dff8a';
      state.settings.userMarker = '■';
      state.settings.userMarkerColor = '#4d8dff';
      for (const k of Object.keys(state.settings.windows)) {
        state.settings.windows[k] = { texture:'default', textureData:'', bgColor:'', textColor:'', fontFamily:'', fontSize:'' };
      }
      state.dash.weatherCity = DEFAULT_CITY;
      state.dash.pair = 'LUNCUSDT';
      state.dash.interval = '1h';
      state.dash.refreshMs = 120000;
      applySettings();
      const narrow = matchMedia('(max-width: 820px)').matches;
      sideSetHidden(narrow, { exclusive: false }); insSetHidden(narrow, { exclusive: false }); topSetHidden(false); dashSetHidden(false);
      closeDialog();
      initDashboard();
      toast('Настройки интерфейса сброшены');
    });
  }
  function dayTaskStatus(key) {
    const list = (state.dash.tasks && state.dash.tasks[key]) || [];
    if (!list.length) return '';
    return list.every(t => t.done) ? 'done-all' : 'has-open';
  }

  function renderDayTasksHtml(key) {
    const list = (state.dash.tasks && state.dash.tasks[key]) || [];
    const items = list.map((t, i) => `
      <label class="cal-task-item ${t.done ? 'is-done' : ''}">
        <input type="checkbox" class="cal-task-check" data-task-key="${escapeHtml(key)}" data-task-id="${escapeHtml(t.id)}" ${t.done ? 'checked' : ''}>
        <span class="cal-task-num">${i + 1}.</span>
        <span class="cal-task-text">${escapeHtml(t.text)}</span>
      </label>`).join('');
    const empty = '<div class="cal-task-empty">Дел на этот день нет</div>';
    return `
      <div class="cal-task-list">${items || empty}</div>
      <div class="cal-task-add">
        <input class="modal-input cal-task-input" id="calTaskInput" type="text" maxlength="200" placeholder="Новое дело...">
        <button type="button" class="primary cal-task-add-btn" id="calTaskAdd" data-task-add="${escapeHtml(key)}" title="Добавить дело">Ввод</button>
      </div>`;
  }

  function openDayTasks(key, opts = {}) {
    const d = new Date(key + 'T12:00:00');
    const title = 'Дела на ' + d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });
    openDialog({
      title,
      body: renderDayTasksHtml(key),
      okText: 'Закрыть',
      dialogClass: 'modal-tasks',
      onOk: async () => true
    });
    const input = els.modalBody.querySelector('#calTaskInput');
    if (input && opts.focus !== false) input.focus();
  }

  function renderCalendar() {
    const m = state.dash.calMonth;
    const year = m.getFullYear(), month = m.getMonth();
    const todayMonth = year === todayDate().getFullYear() && month === todayDate().getMonth();
    els.calTitle.textContent = m.toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' });
    els.calTitle.classList.toggle('can-today', !todayMonth);
    els.calTitle.title = todayMonth ? 'Текущий месяц' : 'Нажмите, чтобы вернуться к текущему месяцу';
    const first = new Date(year, month, 1);
    const offset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    let html = '';
    for (let i = 0; i < offset; i++) html += '<span class="cal-cell empty"></span>';
    for (let day = 1; day <= daysInMonth; day++) {
      const key = calDateKey(year, month, day);
      const isToday = year === today.getFullYear() && month === today.getMonth() && day === today.getDate();
      const status = dayTaskStatus(key);
      const cls = ['cal-cell', 'cal-day', isToday ? 'today' : '', status].filter(Boolean).join(' ');
      const taskCount = ((state.dash.tasks && state.dash.tasks[key]) || []).length;
      const tip = taskCount ? `Открыть дела на ${key} (${taskCount})` : `Открыть дела на ${key}`;
      html += `<button type="button" class="${cls}" data-cal-date="${escapeHtml(key)}" title="${escapeHtml(tip)}">${day}</button>`;
    }
    els.calDays.innerHTML = html;
  }

  function weatherIcon(code) {
    const c = Number(code);
    if (c === 0) return '☀️';
    if (c <= 2) return '🌤️';
    if (c === 3) return '☁️';
    if (c <= 48) return '🌫️';
    if (c <= 57) return '🌦️';
    if (c <= 67) return '🌧️';
    if (c <= 77) return '❄️';
    if (c <= 82) return '🌧️';
    if (c <= 86) return '🌨️';
    return '⛈️';
  }

  function weatherDesc(code) {
    const c = Number(code);
    if (c === 0) return 'Ясно';
    if (c <= 2) return 'Малооблачно';
    if (c === 3) return 'Пасмурно';
    if (c <= 48) return 'Туман';
    if (c <= 57) return 'Морось';
    if (c <= 67) return 'Дождь';
    if (c <= 77) return 'Снег';
    if (c <= 82) return 'Ливни';
    if (c <= 86) return 'Снегопад';
    return 'Гроза';
  }

  function formatTemp(t) {
    const n = Math.round(Number(t));
    return (n > 0 ? '+' : '') + n + '°';
  }

  async function loadWeather() {
    const city = state.dash.weatherCity;
    try {
      const res = await fetch('/widget/weather?city=' + encodeURIComponent(city));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const d = data.daily || {};
      const times = d.time || [];
      if (!times.length) {
        if (els.dashWeatherNow) els.dashWeatherNow.innerHTML = '';
        els.dashWeather.innerHTML = '<div class="dash-muted">Нет данных</div>';
        return;
      }
      els.dashCity.value = data.city || city;
      if (els.dashWeatherNow) {
        const cur = data.current || {};
        if (cur.temperature_2m != null) {
          const feels = cur.apparent_temperature != null ? `ощущается ${formatTemp(cur.apparent_temperature)}` : '';
          const hum = cur.relative_humidity_2m != null ? `влажн. ${Math.round(cur.relative_humidity_2m)}%` : '';
          const wind = cur.wind_speed_10m != null ? `ветер ${Math.round(cur.wind_speed_10m)} км/ч` : '';
          const meta = [feels, hum, wind].filter(Boolean).join(' · ');
          els.dashWeatherNow.innerHTML =
            `<span class="w-now-icon">${weatherIcon(cur.weather_code)}</span>` +
            `<span class="w-now-main"><b>${formatTemp(cur.temperature_2m)}</b><span>${escapeHtml(weatherDesc(cur.weather_code))}</span></span>` +
            (meta ? `<span class="w-now-meta">${escapeHtml(meta)}</span>` : '');
        } else {
          els.dashWeatherNow.innerHTML = '';
        }
      }
      els.dashWeather.innerHTML = times.map((t, i) => {
        const dt = new Date(t + 'T12:00:00');
        const label = dt.toLocaleDateString(LOCALE, { day: '2-digit', month: '2-digit' });
        const wd = dt.toLocaleDateString(LOCALE, { weekday: 'short' });
        const hi = Math.round(d.temperature_2m_max?.[i] ?? 0);
        const lo = Math.round(d.temperature_2m_min?.[i] ?? 0);
        const code = d.weather_code?.[i];
        return `<div class="w-day" title="${escapeHtml(t)} · ${escapeHtml(weatherDesc(code))}">` +
          `<span class="w-date">${escapeHtml(wd)} ${escapeHtml(label)}</span>` +
          `<span class="w-icon">${weatherIcon(code)}</span>` +
          `<span class="w-temp"><b>${formatTemp(hi)}</b> <em>${formatTemp(lo)}</em></span></div>`;
      }).join('');
    } catch (_) {
      if (els.dashWeatherNow) els.dashWeatherNow.innerHTML = '';
      els.dashWeather.innerHTML = '<div class="dash-muted">Погода недоступна</div>';
    }
  }

  function formatPrice(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return '—';
    if (Math.abs(n) >= 1000) return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
    if (Math.abs(n) >= 1) return n.toFixed(4);
    if (Math.abs(n) >= 0.01) return n.toFixed(5);
    if (Math.abs(n) >= 0.0001) return n.toFixed(6);
    return n.toFixed(8);
  }

  function formatAxisPrice(v, span) {
    const n = Number(v);
    if (!Number.isFinite(n)) return '';
    const digits = Math.max(2, Math.min(8, Math.ceil(-Math.log10(Math.abs(span || n || 1))) + 2));
    if (Math.abs(n) >= 1000) return n.toLocaleString('en-US', { maximumFractionDigits: 1 });
    return n.toFixed(digits);
  }

  function drawLuncChart() {
    const canvas = els.luncCanvas;
    const candles = state.dash.candles;
    if (!candles.length) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(160, Math.floor(rect.width || 320));
    const h = Math.max(90, Math.floor(rect.height || 120));
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const shown = candles.slice(-48);
    let min = Infinity, max = -Infinity;
    for (const c of shown) {
      const hi = Number(c[2]), lo = Number(c[3]);
      if (hi > max) max = hi;
      if (lo < min) min = lo;
    }
    const rawSpan = (max - min) || Math.max(Math.abs(max) * 0.02, 1e-8);
    const padSpan = rawSpan * 0.12;
    min -= padSpan;
    max += padSpan;
    const span = (max - min) || 1;
    const padL = 3, padR = Math.min(58, Math.max(42, w * 0.22));
    const padTop = 8, padBottom = 6;
    const plotW = Math.max(20, w - padL - padR);
    const plotH = h - padTop - padBottom;
    const y = (p) => padTop + (1 - (p - min) / span) * plotH;
    ctx.lineWidth = 1;
    ctx.font = '9px "Ubuntu Mono", monospace';
    for (let i = 0; i <= 3; i++) {
      const gy = padTop + plotH * i / 3;
      const val = max - span * i / 3;
      ctx.strokeStyle = 'rgba(255,255,255,.09)';
      ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(padL + plotW, gy); ctx.stroke();
      ctx.fillStyle = 'rgba(224,224,224,.55)';
      ctx.fillText(formatAxisPrice(val, span), padL + plotW + 4, Math.max(9, Math.min(h - 2, gy + 3)));
    }
    const step = plotW / shown.length;
    const bodyW = Math.max(2, Math.min(9, step * 0.62));
    shown.forEach((c, i) => {
      const o = Number(c[1]), hi = Number(c[2]), lo = Number(c[3]), cl = Number(c[4]);
      const cx = padL + i * step + step / 2;
      const up = cl >= o;
      ctx.strokeStyle = ctx.fillStyle = up ? '#3dff8a' : '#e2555e';
      ctx.beginPath(); ctx.moveTo(cx, y(hi)); ctx.lineTo(cx, y(lo)); ctx.stroke();
      const top = y(Math.max(o, cl)), bot = y(Math.min(o, cl));
      ctx.fillRect(cx - bodyW / 2, top, bodyW, Math.max(1, bot - top));
    });
    const lastCandle = shown[shown.length - 1];
    const last = Number(lastCandle[4]);
    const prevClose = Number(shown[Math.max(0, shown.length - 2)][4]);
    const lastUp = last >= prevClose;
    const ly = y(last);
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = lastUp ? 'rgba(61,255,138,.65)' : 'rgba(226,85,94,.65)';
    ctx.beginPath(); ctx.moveTo(padL, ly); ctx.lineTo(padL + plotW, ly); ctx.stroke();
    ctx.restore();
    const label = formatPrice(last);
    ctx.font = '700 9px "Ubuntu Mono", monospace';
    const tw = ctx.measureText(label).width + 8;
    const lx = Math.max(padL + plotW + 2, w - tw - 2);
    const lyBox = Math.max(8, Math.min(h - 8, ly));
    ctx.fillStyle = lastUp ? 'rgba(20,90,58,.92)' : 'rgba(110,32,40,.92)';
    ctx.fillRect(lx, lyBox - 7, tw, 13);
    ctx.fillStyle = lastUp ? '#8dffbd' : '#ff9aa2';
    ctx.fillText(label, lx + 4, lyBox + 2);
  }

  async function loadLunc() {
    const symbol = (state.dash.pair || 'LUNCUSDT').toUpperCase();
    const interval = state.dash.interval || '1h';
    try {
      const res = await fetch('/widget/lunc?symbol=' + encodeURIComponent(symbol) + '&interval=' + encodeURIComponent(interval));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const candles = data.candles || [];
      state.dash.candles = candles;
      if (candles.length) {
        const last = Number(candles[candles.length - 1][4]);
        const barsBack = interval === '1h' ? 24 : (interval === '1d' ? 1 : (interval === '1M' ? 1 : Math.min(60, candles.length - 1)));
        const prev = Number(candles[Math.max(0, candles.length - 1 - barsBack)][4]);
        const diff = prev ? ((last - prev) / prev) * 100 : 0;
        els.luncPrice.textContent = '$' + formatPrice(last) + ' (' + (diff >= 0 ? '+' : '') + diff.toFixed(2) + '%)';
        els.luncPrice.className = 'dash-price ' + (diff >= 0 ? 'up' : 'down');
      } else {
        els.luncPrice.textContent = 'нет данных';
        els.luncPrice.className = 'dash-price';
      }
      drawLuncChart();
    } catch (_) {
      state.dash.candles = [];
      drawLuncChart();
      els.luncPrice.textContent = 'недоступно';
      els.luncPrice.className = 'dash-price';
    }
  }

  function scheduleLuncRefresh() {
    if (state.dash.luncTimer) clearInterval(state.dash.luncTimer);
    const ms = Math.min(600000, Math.max(10000, Number(state.dash.refreshMs) || 120000));
    state.dash.refreshMs = ms;
    state.dash.luncTimer = setInterval(loadLunc, ms);
  }

  function splitPair(pair) {
    const p = (pair || 'LUNCUSDT').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const quotes = ['USDT', 'USDC', 'USD', 'BTC', 'ETH', 'BNB', 'RUB'];
    for (const q of quotes) {
      if (p.endsWith(q) && p.length > q.length) return { base: p.slice(0, -q.length), quote: q };
    }
    if (p.length > 4) return { base: p.slice(0, -4), quote: p.slice(-4) };
    return { base: p || 'LUNC', quote: 'USDT' };
  }

  function fitPairInput(el) {
    if (!el) return;
    const len = Math.max(3, (el.value || '').trim().length || 0);
    el.style.width = (len + 1) + 'ch';
  }

  /* ---------------- Widget tab ordering & drag ---------------- */
  const WIDGET_TAB_ORDER_KEY = 'aiws-tab-order';
  function getWidgetTabNames() {
    return Array.from(document.querySelectorAll('.widget-panel'))
      .map((p) => p.dataset.widgetPanel)
      .filter(Boolean);
  }
  function getWidgetTabOrder() {
    const names = getWidgetTabNames();
    let saved = [];
    let migrated = false;
    try {
      const raw = JSON.parse(localStorage.getItem(WIDGET_TAB_ORDER_KEY) || '[]');
      if (Array.isArray(raw)) saved = raw.slice();
    } catch (_) {}
    // Old versions had one "language" tab that also held the themes.
    // Now that single tab is the themes tab; languages live on the top button.
    if (saved.includes('language') || saved.includes('lang')) {
      saved = saved.map((n) => n === 'language' ? 'themes' : n).filter((n) => n !== 'lang');
      migrated = true;
    }
    const order = saved.filter((n) => names.includes(n));
    for (const n of names) if (!order.includes(n)) order.push(n);
    if (migrated) saveWidgetTabOrder(order);
    return order;
  }
  function saveWidgetTabOrder(order) {
    try { localStorage.setItem(WIDGET_TAB_ORDER_KEY, JSON.stringify(order)); } catch (_) {}
  }
  function applyWidgetTabOrder(order) {
    const count = order.length || 1;
    const vw = window.innerWidth || document.documentElement.clientWidth || 360;
    const margin = 3 * 96 / 25.4; // 3 mm from each screen edge
    const gap = margin; // same 3 mm between tabs
    const available = Math.max(0, vw - margin * 2);
    const tabWidth = Math.max(26, (available - gap * (count - 1)) / count);
    const step = tabWidth + gap;
    const totalWidth = tabWidth * count + gap * (count - 1);
    const start = (vw - totalWidth) / 2;
    order.forEach((name, idx) => {
      const panel = document.querySelector(`.widget-panel[data-widget-panel="${name}"]`);
      const tab = panel?.querySelector('.widget-tab');
      if (!tab) return;
      tab.style.setProperty('--tab-index', String(idx));
      tab.style.left = `calc(50% - ${totalWidth / 2}px + ${idx * step}px)`;
      tab.style.width = `${tabWidth}px`;
      tab.classList.toggle('tab-first', idx === 0);
      tab.classList.toggle('tab-last', idx === count - 1);
      // keep outer tabs exactly 3 mm from the screen edges even on narrow screens
      tab.dataset.tabStart = String(start);
    });
  }
  function initWidgetTabDrag() {
    applyWidgetTabOrder(getWidgetTabOrder());
    window.addEventListener('resize', () => applyWidgetTabOrder(getWidgetTabOrder()));
    const tabs = Array.from(document.querySelectorAll('.widget-tab'));
    let drag = null;
    tabs.forEach((tab) => {
      const panel = tab.closest('.widget-panel');
      const name = panel?.dataset.widgetPanel;
      if (!name) return;
      tab.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        drag = { tab, name, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, dragging: false };
      });
      tab.addEventListener('pointermove', (e) => {
        if (!drag || drag.tab !== tab || e.pointerId !== drag.pointerId) return;
        const dx = e.clientX - drag.startX;
        const dy = e.clientY - drag.startY;
        if (!drag.dragging && Math.hypot(dx, dy) > 7) {
          drag.dragging = true;
          tab.classList.add('dragging');
          document.body.classList.add('widget-tab-reordering');
          try { tab.setPointerCapture(e.pointerId); } catch (_) {}
        }
        if (!drag.dragging) return;
        e.preventDefault();
        const current = getWidgetTabOrder();
        const from = current.indexOf(drag.name);
        let target = from;
        let best = Infinity;
        current.forEach((name, idx) => {
          const other = document.querySelector(`.widget-panel[data-widget-panel="${name}"] .widget-tab`);
          if (!other) return;
          const rect = other.getBoundingClientRect();
          const center = (rect.left + rect.right) / 2;
          const dist = Math.abs(e.clientX - center);
          if (dist < best) { best = dist; target = idx; }
        });
        if (from >= 0 && target !== from) {
          current.splice(from, 1);
          current.splice(target, 0, drag.name);
          applyWidgetTabOrder(current);
          saveWidgetTabOrder(current);
        }
      });
      const endDrag = (e) => {
        if (!drag || drag.tab !== tab || (e.pointerId !== undefined && e.pointerId !== drag.pointerId)) return;
        const wasDrag = drag.dragging;
        drag = null;
        tab.classList.remove('dragging');
        document.body.classList.remove('widget-tab-reordering');
        try {
          if (e.pointerId !== undefined && tab.hasPointerCapture?.(e.pointerId)) tab.releasePointerCapture(e.pointerId);
        } catch (_) {}
        if (wasDrag) {
          suppressTabClick = true;
          setTimeout(() => { suppressTabClick = false; }, 350);
        }
      };
      tab.addEventListener('pointerup', endDrag);
      tab.addEventListener('pointercancel', endDrag);
    });
  }

  /* ---------------- Calculator ---------------- */
  function initCalculator() {
    const display = document.getElementById('calcDisplay');
    const expr = document.getElementById('calcExpression');
    const keys = document.getElementById('calcKeys');
    if (!display || !keys) return;
    let current = '0';
    let previous = null;
    let operator = null;
    let overwrite = true;
    const opSymbol = { '+': '+', '-': '−', '*': '×', '/': '÷' };
    const format = (n) => {
      if (!Number.isFinite(n)) return 'Error';
      const v = parseFloat(Number(n).toPrecision(12));
      return String(v);
    };
    const render = () => {
      display.textContent = current;
      if (expr) {
        let text = '';
        if (previous !== null && operator) {
          text = format(previous) + ' ' + opSymbol[operator] + (overwrite ? '' : ' ' + current);
        }
        expr.textContent = text;
      }
      keys.querySelectorAll('.calc-key-op').forEach((b) => {
        b.classList.toggle('active', !!operator && overwrite && b.dataset.op === operator);
      });
    };
    const reset = () => {
      current = '0';
      previous = null;
      operator = null;
      overwrite = true;
    };
    const inputDigit = (d) => {
      if (current === 'Error') { current = '0'; overwrite = true; }
      if (overwrite) { current = d; overwrite = false; }
      else if (current === '0') current = d;
      else if (current === '-0') current = '-' + d;
      else if (current.replace(/[-.]/g, '').length < 14) current += d;
    };
    const inputDot = () => {
      if (current === 'Error') { current = '0'; overwrite = true; }
      if (overwrite) { current = '0.'; overwrite = false; }
      else if (!current.includes('.')) current += '.';
    };
    const compute = () => {
      if (operator === null || previous === null) return false;
      const a = Number(previous);
      const b = Number(current);
      let result = 0;
      if (operator === '+') result = a + b;
      else if (operator === '-') result = a - b;
      else if (operator === '*') result = a * b;
      else if (operator === '/') {
        if (b === 0) { current = 'Error'; previous = null; operator = null; overwrite = true; return true; }
        result = a / b;
      } else return false;
      current = format(result);
      return true;
    };
    const handle = (action, btn) => {
      if (action === 'clear') reset();
      else if (action === 'back') {
        if (overwrite || current === 'Error') { current = '0'; overwrite = true; }
        else {
          current = current.length > 1 ? current.slice(0, -1) : '0';
          if (current === '-' || current === '') current = '0';
          if (current === '0') overwrite = true;
        }
      } else if (action === 'percent') {
        if (current !== 'Error') { current = format(Number(current) / 100); overwrite = true; }
      } else if (action === 'sign') {
        if (current !== 'Error' && current !== '0') current = current.startsWith('-') ? current.slice(1) : '-' + current;
      } else if (action === 'dot') inputDot();
      else if (action === 'digit') inputDigit(btn.dataset.digit || '0');
      else if (action === 'op') {
        if (current === 'Error') reset();
        if (operator !== null && !overwrite) compute();
        if (current !== 'Error') {
          previous = current;
          operator = btn.dataset.op || '+';
          overwrite = true;
        }
      } else if (action === 'equals') {
        if (current === 'Error') reset();
        else if (operator !== null && previous !== null) {
          compute();
          previous = null;
          operator = null;
          overwrite = true;
        }
      }
      render();
    };
    keys.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-calc]');
      if (!btn) return;
      handle(btn.dataset.calc, btn);
    });
    document.addEventListener('keydown', (e) => {
      const panel = document.querySelector('.widget-panel-calculator.open');
      if (!panel) return;
      const tag = ((e.target && e.target.tagName) || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      let handled = true;
      if (/^[0-9]$/.test(k)) inputDigit(k);
      else if (k === '.') inputDot();
      else if (k === '+' || k === '-' || k === '*' || k === '/') {
        const opBtn = keys.querySelector('[data-op="' + k + '"]');
        if (opBtn) { handle('op', opBtn); handled = false; }
      } else if (k === 'Enter' || k === '=') handle('equals');
      else if (k === 'Escape' || k === 'c' || k === 'C') handle('clear');
      else if (k === 'Backspace') handle('back');
      else if (k === '%') handle('percent');
      else handled = false;
      if (handled) { e.preventDefault(); render(); }
    });
    render();
  }

  /* ---------------- PR notifications ---------------- */
  let prLoading = false;
  const PR_REASON_PAIRS = {
    review_requested: 'Review requested',
    mention: 'Mention',
    comment: 'Comment',
    author: 'Author',
    team_mention: 'Team mention',
    assign: 'Assigned',
    state_change: 'Status changed',
    ci_activity: 'CI activity'
  };
  function prFormatTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString(LOCALE, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }
  async function loadPrNotifications(force = false) {
    const list = document.getElementById('prList');
    const status = document.getElementById('prStatus');
    const badge = document.getElementById('prTabBadge');
    if (!list || prLoading) return;
    prLoading = true;
    const firstLoad = !list.querySelector('.pr-item') && !list.querySelector('.dash-muted');
    if (firstLoad) list.innerHTML = '<div class="dash-muted">Loading…</div>';
    try {
      const url = '/widget/pr' + (force ? '?force=1&t=' + Date.now() : '?t=' + Date.now());
      const res = await fetch(url);
      const data = await res.json();
      if (!data.ok) {
        list.innerHTML = `<div class="dash-muted">${escapeHtml(data.error || 'Failed to load notifications')}</div>`;
        if (status) status.textContent = '';
        if (badge) badge.hidden = true;
        return;
      }
      const items = Array.isArray(data.notifications) ? data.notifications : [];
      const unread = items.filter((item) => item.unread).length;
      if (badge) {
        badge.hidden = unread <= 0;
        badge.textContent = unread > 99 ? '99+' : String(unread);
      }
      if (status) status.textContent = items.length ? String(items.length) : '';
      if (!items.length) {
        list.innerHTML = '<div class="dash-muted">No PR notifications</div>';
        return;
      }
      list.innerHTML = items.map((item) => {
        const reason = PR_REASON_PAIRS[item.reason] || item.reason || '';
        const meta = [reason, prFormatTime(item.updated_at)].filter(Boolean).join(' · ');
        return `<button type="button" class="pr-item${item.unread ? ' unread' : ''}" data-url="${escapeHtml(item.url || '')}" title="Open on GitHub">` +
          `<span class="pr-item-repo">${escapeHtml((item.repo || '') + (item.number ? ' #' + item.number : ''))}</span>` +
          `<span class="pr-item-title">${escapeHtml(item.title || '')}</span>` +
          (meta ? `<span class="pr-item-meta">${escapeHtml(meta)}</span>` : '') +
          `</button>`;
      }).join('');
    } catch (_) {
      list.innerHTML = '<div class="dash-muted">Failed to load notifications</div>';
    } finally {
      prLoading = false;
    }
  }
  function initPrNotifications() {
    const list = document.getElementById('prList');
    const refresh = document.getElementById('prRefresh');
    if (!list) return;
    list.addEventListener('click', async (e) => {
      const item = e.target.closest('.pr-item');
      if (!item) return;
      const url = item.dataset.url || '';
      if (!url) return;
      try {
        await fetch('/open-link', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) });
        item.classList.remove('unread');
        const remaining = list.querySelectorAll('.pr-item.unread').length;
        const badge = document.getElementById('prTabBadge');
        if (badge) {
          badge.hidden = remaining <= 0;
          badge.textContent = String(remaining);
        }
      } catch (_) {}
    });
    refresh?.addEventListener('click', () => loadPrNotifications(true));
    setInterval(() => {
      if (document.querySelector('.widget-panel-pr.open')) loadPrNotifications(true);
    }, 60000);
  }

  function initDashboard() {
    try { state.dash.weatherCity = localStorage.getItem('oc-chat-weather-city') || DEFAULT_CITY; } catch (_) {}
    try { state.dash.pair = (localStorage.getItem('oc-chat-pair') || 'LUNCUSDT').toUpperCase(); } catch (_) {}
    try { state.dash.interval = localStorage.getItem('oc-chat-interval') || '1h'; } catch (_) {}
    try { state.dash.refreshMs = Number(localStorage.getItem('oc-chat-refresh-ms')) || 120000; } catch (_) {}
    loadCalTasks();
    els.dashCity.value = state.dash.weatherCity;
    const parts = splitPair(state.dash.pair);
    if (els.dashPairBase) els.dashPairBase.value = parts.base;
    if (els.dashPairQuote) els.dashPairQuote.value = parts.quote;
    fitPairInput(els.dashPairBase);
    fitPairInput(els.dashPairQuote);
    if (els.dashInterval) els.dashInterval.value = state.dash.interval || '1h';
    if (els.dashRefresh) els.dashRefresh.value = String(state.dash.refreshMs || 120000);
    try { els.dashTz.textContent = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) {}
    drawClock();
    renderCalendar();
    renderTodayTasks();
    loadWeather();
    loadLunc();
    if (!state.dash._timersStarted) {
      state.dash._timersStarted = true;
      setInterval(drawClock, 1000);
      setInterval(renderTodayTasks, 60000);
      setInterval(loadWeather, 30 * 60 * 1000);
      if (window.ResizeObserver && els.luncCanvas) new ResizeObserver(drawLuncChart).observe(els.luncCanvas);
    }
    scheduleLuncRefresh();
  }

  /* ---------------- Attachments ---------------- */
  function renderAttachments() {
    els.attachList.innerHTML = state.attachments.map((a, i) => {
      const icon = a.type.startsWith('image/')
        ? `<img src="${escapeHtml(a.dataUrl)}" alt="">`
        : '<span class="attach-doc">📎</span>';
      return `<span class="attach-chip" data-idx="${i}">${icon}` +
        `<span class="attach-name">${escapeHtml(a.name)}</span>` +
        `<button type="button" class="attach-del" title="Убрать файл">×</button></span>`;
    }).join('');
    els.attachList.hidden = !state.attachments.length;
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  async function addFiles(fileList) {
    for (const file of Array.from(fileList || [])) {
      if (file.size > 20 * 1024 * 1024) {
        toast('Файл слишком большой (максимум 20 МБ): ' + file.name);
        continue;
      }
      try {
        const dataUrl = await readFileAsDataUrl(file);
        state.attachments.push({ name: file.name, type: file.type || '', size: file.size, dataUrl });
      } catch (_) {
        toast('Не удалось прочитать файл: ' + file.name);
      }
    }
    renderAttachments();
    syncSendButton();
    els.input.focus();
  }

  /* ---------------- Emoji picker ---------------- */
  const EMOJI_GROUPS = [
    { name: 'Улыбки', items: ['😀','😃','😄','😁','😆','😅','🤣','😂','🙂','🙃','😉','😊','😇','🥰','😍','🤩','😘','😗','😋','😛','😜','🤪','🤨','🧐','🤓','😎','🥳','😏','😒','😞','😔','😟','😕','🙁','😣','😖','😫','😩','🥺','😢','😭','😤','😠','😡','🤬','🤯','😳','🥵','🥶','😱','😨','😰','😥','😓','🤗','🤔','🤭','🤫','😶','😐','😑','😬','🙄','😴'] },
    { name: 'Жесты', items: ['👍','👎','👌','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','👇','☝️','👏','🙌','👐','🤲','🤝','🙏','✍️','💪','🫡','🫶','👋','🤚','🖐️','✋','🖖'] },
    { name: 'Сердца', items: ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❣️','💕','💞','💓','💗','💖','💘','💝','✨','⭐','🌟','💫','🎉','🎊','🔥','💯'] },
    { name: 'Природа', items: ['☀️','🌤️','⛅','☁️','🌧️','🌨️','❄️','⛈️','🌈','🌙','🌊','🌳','🌲','🌸','🌼','🌻','🌹','🍀','🍁','🍂','🐶','🐱','🦊','🐻','🐼','🦉','🦋','🐝'] },
    { name: 'Еда', items: ['☕','🍵','🍺','🍷','🥂','🍽️','🍎','🍐','🍋','🍌','🍉','🍇','🍓','🫐','🍒','🍑','🥑','🥐','🍞','🧀','🍕','🍔','🌭','🍟','🍣','🍜','🍲','🍰','🎂','🍫','🍩'] },
    { name: 'Символы', items: ['✅','❌','❗','❓','⚠️','💡','🔔','🔕','🔒','🔑','🔧','⚙️','📌','📎','📅','📊','📈','📉','💬','💭','🚀','⚡','🛠️','🧠','🤖','💻','🖥️','⌨️','🖱️','📱'] }
  ];

  function renderEmojiPicker() {
    const tabs = EMOJI_GROUPS.map((g, i) =>
      `<button type="button" class="emoji-tab${i === state.emojiCategory ? ' active' : ''}" data-cat="${i}">${escapeHtml(g.name)}</button>`
    ).join('');
    const items = EMOJI_GROUPS[state.emojiCategory].items.map((e) =>
      `<button type="button" class="emoji-item" data-emoji="${e}" title="${e}">${e}</button>`
    ).join('');
    els.emojiPopover.innerHTML = `<div class="emoji-tabs">${tabs}</div><div class="emoji-grid">${items}</div>`;
  }

  function toggleEmojiPicker(show) {
    const open = show === undefined ? els.emojiPopover.hidden : show;
    if (open) renderEmojiPicker();
    els.emojiPopover.hidden = !open;
    els.emojiBtn.classList.toggle('active', open);
  }

  function insertEmoji(emoji) {
    const input = els.input;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    input.value = input.value.slice(0, start) + emoji + input.value.slice(end);
    input.selectionStart = input.selectionEnd = start + emoji.length;
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 180) + 'px';
    syncSendButton();
    input.focus();
  }

  /* ---------------- Choice cards ---------------- */
  const PLUS_ICON = '+';
  const PENDING_CHOICE = {
    q: 'Пример: какой вариант выбрать?',
    options: [
      'Вариант 1 — зелёный',
      'Вариант 2 — синий',
      'Вариант 3 — оставить как есть'
    ]
  };

  function showChoices(question, options) {
    els.choiceBox.innerHTML =
      `<div class="choice-head">${escapeHtml(question)}</div>` +
      `<div class="choice-list">` +
      options.map((o) =>
        `<div class="choice-card"><button type="button" class="choice-plus" data-choice="${escapeHtml(o)}" title="Выбрать вариант">${PLUS_ICON}</button>` +
        `<span class="choice-text">${escapeHtml(o)}</span></div>`
      ).join('') +
      `</div>`;
    els.choiceBox.hidden = false;
  }

  function initChoices() {
    let ask = false;
    try { ask = localStorage.getItem('oc-chat-demo-choice') === 'ask'; } catch (_) {}
    if (ask) showChoices(PENDING_CHOICE.q, PENDING_CHOICE.options);
  }

  /* ---------------- Init ---------------- */
  function init() {
    loadAgentPrefs();
    document.documentElement.dataset.theme = localStorage.getItem('oc-chat-theme') ||
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyGraffitiTheme(savedGraffitiId());
    applyTabStyle(savedTabStyle());
    const narrowScreen = matchMedia('(max-width: 820px)').matches;
    try {
      const savedSidebar = localStorage.getItem('oc-chat-sidebar-hidden');
      const savedInspector = localStorage.getItem('oc-chat-insp-hidden');
      const savedWidgets = localStorage.getItem('oc-chat-widgets-hidden');
      sideSetHidden(savedSidebar === null ? narrowScreen : savedSidebar === '1', { exclusive: false });
      insSetHidden(savedInspector === null ? narrowScreen : savedInspector === '1', { exclusive: false });
      dashSetHidden(savedWidgets === '1');
      topSetHidden(localStorage.getItem('oc-chat-top-hidden') === '1');
      insApplyFilter(localStorage.getItem('oc-chat-insp-filter') || 'all');
    } catch (_) {}
    insRenderMeta();
    renderWelcome();
    renderLimit();
    loadLimits();
    loadFreeModels();
    async function bootTopics(attempt = 0) {
      try {
        const loaded = await loadTopics();
        const gid = loaded ? await ensureGeneralTopic(true) : null;
        if (!loaded || !gid) {
          if (attempt < 120) setTimeout(() => bootTopics(attempt + 1), 1000);
          return;
        }
        renderTopics();
        let savedId = '';
        try { savedId = localStorage.getItem('oc-chat-active-topic') || ''; } catch (_) {}
        const target = (savedId && state.topics.some((t) => t.id === savedId)) ? savedId : gid;
        if (target) {
          state.activeId = target;
          try { localStorage.setItem('oc-chat-active-topic', target); } catch (_) {}
          renderTopics();
          loadMessages(target).catch(() => {});
          syncSessionState(target).catch(() => {});
        }
      } catch (e) {
        if (attempt < 120) setTimeout(() => bootTopics(attempt + 1), 1000);
      }
    }
    bootTopics();
    positionEdgeTabs();
    updateKeyboardOffset();
    requestAnimationFrame(positionEdgeTabs);
    window.addEventListener('resize', () => { updateKeyboardOffset(); positionEdgeTabs(); });
    window.addEventListener('orientationchange', () => {
      updateKeyboardOffset();
      setTimeout(() => { updateKeyboardOffset(); positionEdgeTabs(); }, 80);
      setTimeout(() => { updateKeyboardOffset(); positionEdgeTabs(); }, 350);
    });
    if (window.visualViewport) {
      const onVv = () => { updateKeyboardOffset(); positionEdgeTabs(); };
      window.visualViewport.addEventListener('resize', onVv);
      window.visualViewport.addEventListener('scroll', onVv);
    }
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => { updateComposerLift(); positionEdgeTabs(); });
      ro.observe(document.body);
      const cw = document.querySelector('.composer-wrap');
      if (cw) ro.observe(cw);
      document.querySelectorAll('.widget-panel').forEach((p) => ro.observe(p));
    }
    for (const evt of ['focusin', 'focusout']) {
      document.addEventListener(evt, () => {
        updateKeyboardOffset();
        requestAnimationFrame(positionEdgeTabs);
        setTimeout(() => { updateKeyboardOffset(); positionEdgeTabs(); }, 120);
        setTimeout(() => { updateKeyboardOffset(); positionEdgeTabs(); }, 350);
        setTimeout(() => { updateKeyboardOffset(); positionEdgeTabs(); }, 700);
      });
    }
    setInterval(() => { drawLimitTimer(); insRenderMeta(); positionEdgeTabs(); }, 1000);
    setInterval(loadLimits, 60000);
    setInterval(loadTopics, 15000);
    setInterval(() => {
      if (!state.activeId || document.hidden) return;
      const sid = state.activeId;
      syncSessionState(sid).then(() => {
        if (state.activeId === sid) loadMessages(sid).catch(() => {});
      });
    }, 4000);
    setInterval(() => {
      if (state.activeId && !document.hidden) loadMessages(state.activeId).catch(() => {});
    }, 2500);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      if (state.activeId) { syncSessionState(state.activeId); loadMessages(state.activeId).catch(() => {}); }
      if (!state.eventSource || state.eventSource.readyState === 2) connectEvents();
      loadLimits().catch(() => {});
    });
    window.addEventListener('online', () => { connectEvents(); if (state.activeId) syncSessionState(state.activeId); });
    setInterval(() => {
      if (!state.busy || !state.activeId) return;
      // if busy too long without stream nodes changing, resync
      if (!state._busySince) { state._busySince = Date.now(); return; }
      if (Date.now() - state._busySince > 120000) {
        syncSessionState(state.activeId);
        state._busySince = Date.now();
      }
    }, 15000);
    els.calDays.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cal-date]');
      if (!btn) return;
      openDayTasks(btn.dataset.calDate);
    });
    els.modalBody.addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-task-add]');
      if (addBtn) {
        const key = addBtn.dataset.taskAdd;
        const input = els.modalBody.querySelector('#calTaskInput');
        const text = (input?.value || '').trim();
        if (!text) { input?.focus(); return; }
        const list = (state.dash.tasks[key] = state.dash.tasks[key] || []);
        list.push({ id: 't' + Date.now() + Math.random().toString(16).slice(2), text, done: false });
        saveCalTasks();
        renderCalendar();
        openDayTasks(key);
        return;
      }
      const check = e.target.closest('.cal-task-check');
      if (check) {
        const key = check.dataset.taskKey;
        const id = check.dataset.taskId;
        const list = (state.dash.tasks[key] || []);
        const task = list.find(t => t.id === id);
        if (task) {
          task.done = !!check.checked;
          saveCalTasks();
          renderCalendar();
          const item = check.closest('.cal-task-item');
          if (item) item.classList.toggle('is-done', task.done);
        }
      }
    });
    els.modalBody.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const input = e.target.closest('#calTaskInput');
      if (!input) return;
      e.preventDefault();
      els.modalBody.querySelector('[data-task-add]')?.click();
    });
    loadSettings();
    loadAgents().then(() => { if (els.chatZoneAssistant?.querySelector('.welcome')) renderWelcome(); });
    $('sideSettingsBtn')?.addEventListener('click', openSettings);
    initWidgetTabDrag();
    renderLanguageUi();
    initCalculator();
    initPrNotifications();
    initDashboard();
    initChoices();
    connectEvents();
    syncSendButton();
    els.input.focus();
  }
  init();
  startI18nObserver();
})();
