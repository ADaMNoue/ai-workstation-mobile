(() => {
  'use strict';

  /* ---------------- Language and session-token auth ---------------- */
  const AIWS_QUERY = new URLSearchParams(location.search);
  const AIWS_LANG = (() => {
    const q = AIWS_QUERY.get('lang');
    if (q) return q.toLowerCase().startsWith('ru') ? 'ru' : 'en';
    const n = ((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
    return n.startsWith('ru') ? 'ru' : 'en';
  })();
  const LOCALE = AIWS_LANG === 'ru' ? 'ru-RU' : 'en-US';
  const DEFAULT_CITY = AIWS_LANG === 'ru' ? 'Екатеринбург' : 'Yekaterinburg';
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
  const I18N_PAIRS = [["Темы общения", "Conversations"], ["Скрыть панель тем", "Hide topics panel"], ["Поиск тем", "Search topics"], ["Новая тема", "New topic"], ["Поиск тем…", "Search topics…"], ["Загрузка тем…", "Loading topics…"], ["❤ Поддержать проект", "❤ Support the project"], ["Показать/скрыть панель тем", "Show/hide topics panel"], ["Обновить данные о лимите", "Refresh usage limit data"], ["Ответы", "Assistant"], ["Ваши", "Your"], ["вопросы", "messages"], ["AI WorkStation Mobile печатает", "AI WorkStation Mobile is typing"], ["Выбрать смайлик", "Choose emoji"], ["Открыть общие настройки", "Open general settings"], ["⚙ Общие настройки", "⚙ General settings"], ["Прикрепить фото или файл", "Attach photo or file"], ["🖼 Фото из галереи", "🖼 Photo from gallery"], ["📎 Прикрепить файл", "📎 Attach file"], ["Остановить текущую работу AI WorkStation Mobile", "Stop current AI WorkStation Mobile work"], ["Напишите сообщение…", "Type a message…"], ["Отправить", "Send"], ["Время, погода, календарь и график LUNC/USD", "Time, weather, calendar and LUNC/USD chart"], ["Время", "Time"], ["Погода", "Weather"], ["Город", "City"], ["Город для погоды", "Weather city"], ["Обновить погоду", "Refresh weather"], ["Загрузка…", "Loading…"], ["Календарь", "Calendar"], ["Предыдущий месяц", "Previous month"], ["Нажмите, чтобы вернуться к текущему месяцу", "Click to return to the current month"], ["Следующий месяц", "Next month"], ["Пн", "Mo"], ["Вт", "Tu"], ["Ср", "We"], ["Чт", "Th"], ["Пт", "Fr"], ["Сб", "Sa"], ["Вс", "Su"], ["График", "Chart"], ["Крипто-пара Binance", "Binance crypto pair"], ["Базовая монета", "Base coin"], ["Монета, например BTC", "Coin, e.g. BTC"], ["Котируемая монета", "Quote coin"], ["Валюта, например USDT", "Currency, e.g. USDT"], ["Интервал свечи", "Candle interval"], ["1 мин", "1 min"], ["1 час", "1 hour"], ["1 день", "1 day"], ["1 месяц", "1 month"], ["Обновление графика", "Chart refresh"], ["10 сек", "10 sec"], ["30 сек", "30 sec"], ["2 мин", "2 min"], ["5 мин", "5 min"], ["10 мин", "10 min"], ["Свечной график крипто-пары", "Crypto pair candlestick chart"], ["Ход работы агента", "Agent work activity"], ["Ход работы", "Activity"], ["Очистить журнал", "Clear journal"], ["Очистить", "Clear"], ["Скрыть панель", "Hide panel"], ["Ожидание", "Idle"], ["Мысли, инструменты и события появятся здесь", "Reasoning, tools and events will appear here"], ["Показать все события", "Show all events"], ["Всё", "All"], ["Показать размышления", "Show reasoning"], ["Мысли", "Reasoning"], ["Показать вызовы инструментов", "Show tool calls"], ["Инструменты", "Tools"], ["Показать служебные события", "Show service events"], ["Служба", "Service"], ["Здесь появятся размышления, вызовы инструментов и служебные события", "Reasoning, tool calls and service events will appear here"], ["Показать/скрыть панель хода работы", "Show/hide activity panel"], ["Показать темы общения", "Show conversations"], ["◧ Темы", "◧ Topics"], ["Показать панель хода работы", "Show activity panel"], ["Ход работы ◧", "Activity ◧"], ["Отменить и закрыть", "Cancel and close"], ["Отмена", "Cancel"], ["Подтвердить действие", "Confirm action"], ["Сохранить", "Save"], ["обрезано", "truncated"], ["вх ", "in "], ["вых ", "out "], ["кэш ", "cache "], ["сегодня ", "today "], ["вчера ", "yesterday "], ["Без названия", "Untitled"], ["Закреплённая тема", "Pinned topic"], ["Тема №", "Topic #"], ["Переименовать тему", "Rename topic"], ["Удалить тему", "Delete topic"], ["Темы не найдены", "No topics found"], ["Пока нет тем — создайте новую", "No topics yet — create a new one"], ["Не удалось загрузить темы", "Failed to load topics"], ["Не удалось создать тему «ОБЩАЯ»: ", "Failed to create \"GENERAL\" topic: "], ["title: \"ОБЩАЯ\"", "title: \"GENERAL\""], ["Закреплённую тему «ОБЩАЯ» нельзя переименовать", "The pinned topic cannot be renamed"], ["Закреплённую тему «ОБЩАЯ» нельзя удалить", "The pinned topic cannot be deleted"], ["Тема: ", "Topic: "], ["Тема: новая", "Topic: new"], ["Не удалось создать тему", "Failed to create topic"], ["Название не может быть пустым", "Name cannot be empty"], ["Тема переименована", "Topic renamed"], ["Дождитесь завершения текущего ответа", "Wait for the current answer to finish"], ["Удалить тему?", "Delete topic?"], ["и все сообщения в ней будут удалены без возможности восстановления.", "and all messages in it will be deleted without recovery."], ["Тема удалена", "Topic deleted"], ["Удалить", "Delete"], ["Закрыть", "Close"], ["Работает", "Working"], ["Готово", "Done"], ["Ошибка", "Error"], ["Прервано", "Interrupted"], ["Остановлено", "Stopped"], ["Повтор", "Retry"], ["Требуется разрешение", "Permission required"], ["Ждёт вашего ответа", "Waiting for your answer"], ["Связь потеряна, переподключение…", "Connection lost, reconnecting…"], ["Связь с OpenCode восстановлена", "Connection to OpenCode restored"], ["Агент работает: ", "Agent is working: "], ["Агент: ", "Agent: "], ["выполняется", "running"], ["вызов", "call"], ["готово", "done"], ["ошибка", "error"], ["ожидание", "waiting"], ["ответ", "answer"], ["отмена", "cancelled"], ["стоп", "stop"], ["старт", "start"], ["шаг", "step"], ["учёт", "usage"], ["служба", "service"], ["повтор", "retry"], ["форма", "form"], ["модель", "model"], ["агент", "agent"], ["новая", "new"], ["общая", "general"], ["прервано", "interrupted"], ["вопрос", "question"], ["Событие", "Event"], ["Размышление", "Reasoning"], ["инструмент", "tool"], ["Разрешить один раз", "Allow once"], ["Разрешить всегда", "Allow always"], ["Отклонить запрос", "Reject request"], ["Разрешение: ", "Permission: "], ["запрос", "request"], ["Скопировать код", "Copy code"], ["Копировать", "Copy"], ["Скопировано", "Copied"], ["Привет, я ", "Hello, I am "], ["твой ИИ-агент", "your AI agent"], ["Работаю через OpenCode · агент ", "Powered by OpenCode · agent "], ["Вы", "You"], ["Вход:\n", "Input:\n"], ["Выход:\n", "Output:\n"], ["Ошибка: ", "Error: "], ["Метаданные:\n", "Metadata:\n"], ["Текстовых сообщений пока нет — подробности в панели «Ход работы» справа", "No text messages yet — see the Activity panel on the right"], ["Не удалось загрузить сообщения: ", "Failed to load messages: "], ["Тема «ОБЩАЯ»", "Topic \"GENERAL\""], ["Общение продолжено в закреплённой теме", "Continuing in the pinned topic"], ["Файл: ", "File: "], ["Сессия создана", "Session created"], ["Ошибка отправки", "Send error"], ["Выполнение остановлено", "Execution stopped"], ["Бесплатный лимит модели временно исчерпан", "Free model limit temporarily exhausted"], ["OpenCode сообщает: «Free usage limit reached».", "OpenCode reports: \"Free usage limit reached\"."], ["Что можно сделать:", "What you can do:"], ["1. Переключиться на другую бесплатную модель (кнопки ниже) и повторить запрос.", "1. Switch to another free model below and retry."], ["2. Подождать восстановления лимита.", "2. Wait for the limit to reset."], ["3. Оформить подписку OpenCode Go на https://opencode.ai/go", "3. Get an OpenCode Go subscription at https://opencode.ai/go"], ["Ошибка выполнения", "Execution error"], ["Неизвестная ошибка", "Unknown error"], ["Переключить модель", "Switch model"], ["Модель: ", "Model: "], ["После смены модели отправьте сообщение ещё раз.", "After switching the model, send the message again."], ["Свой вариант (необязательно)", "Custom answer (optional)"], ["Дополнительные варианты через запятую", "Extra options separated by comma"], ["Да", "Yes"], ["Нет", "No"], ["AI WorkStation Mobile задаёт вопрос — выберите ответ", "AI WorkStation Mobile asks a question — choose an answer"], ["Отправить ответ", "Send answer"], ["Отменить вопрос", "Cancel question"], ["Еве нужно разрешение: ", "Permission required: "], ["действие", "action"], ["Всегда", "Always"], ["Отклонить", "Reject"], ["Заполните поле: ", "Fill in the field: "], ["Ответ на вопрос отправлен", "Answer sent"], ["Форма отменена пользователем", "Form cancelled by user"], ["Вопрос отменён", "Question cancelled"], ["Не удалось отправить ответ: ", "Failed to send answer: "], ["Не удалось отменить вопрос: ", "Failed to cancel question: "], ["Сначала откройте тему", "Open a topic first"], ["Модель переключена на ", "Model switched to "], [". Отправьте сообщение ещё раз.", ". Send the message again."], ["Модель изменена", "Model changed"], ["Остановлено пользователем", "Stopped by user"], ["Не удалось остановить: ", "Failed to stop: "], ["Ответ: ", "Answer: "], ["Выполнение начато", "Execution started"], ["Выполнение завершено", "Execution finished"], ["Выполнение прервано ошибкой", "Execution failed"], ["Выполнение прервано", "Execution interrupted"], ["Шаг модели", "Model step"], ["Шаг завершён", "Step finished"], ["Сбой шага", "Step failed"], ["Расход токенов", "Token usage"], ["Сжатие контекста", "Context compaction"], ["Повторная попытка ", "Retry attempt "], ["Команда запущена", "Command started"], ["Команда завершена", "Command finished"], ["Модель выбрана", "Model selected"], ["Агент выбран", "Agent selected"], ["Статус сессии", "Session status"], ["Форма: ", "Form: "], ["Статус: ", "Status: "], ["бюджет", "budget"], ["контекст ", "context "], ["ответ ", "answer "], [" ток.", " tok."], ["Лимит бесплатной модели", "Free model limit"], ["Лимит", "Limit"], ["Баланс", "Balance"], ["курс ", "rate "], [" · недоступен", " · unavailable"], ["Расход за период: ", "Usage for period: "], [" · токенов: ", " · tokens: "], [" · день: ", " · day: "], [" · неделя: ", " · week: "], [" · сессий: ", " · sessions: "], [" · шагов: ", " · steps: "], ["Расход:", "Usage:"], ["День ", "Day "], ["Неделя ", "Week "], ["Активная модель", "Active model"], ["Сменить модель", "Change model"], ["Актуальные данные OpenCode · нажмите для обновления", "Live OpenCode data · click to refresh"], ["Обновить данные OpenCode", "Refresh OpenCode data"], ["Модель переключена: ", "Model switched: "], ["Не удалось переключить модель: ", "Failed to switch model: "], ["Не удалось открыть галерею: ", "Failed to open gallery: "], ["На сегодня дел нет", "No tasks for today"], ["* Для добавления дел используйте календарь", "* Use the calendar to add tasks"], ["Есть дела на сегодня:", "Tasks for today:"], ["По умолчанию", "Default"], ["Шёлк", "Silk"], ["Нет", "None"], ["Лён", "Linen"], ["Точки", "Dots"], ["Линии", "Lines"], ["Сетка", "Grid"], ["Из файла", "From file"], ["Системный", "System"], ["Оформление: ", "Appearance: "], ["Текстура", "Texture"], ["Файл", "File"], ["Цвет фона", "Background color"], ["Шрифт", "Font"], ["Размер шрифта (px)", "Font size (px)"], ["по умолч.", "default"], ["Цвет шрифта", "Text color"], ["Сброшено", "Cleared"], ["Сброс", "Reset"], ["Выбрать файл текстуры", "Choose texture file"], ["Настройки", "Settings"], ["Темы", "Topics"], ["Чат", "Chat"], ["Верхнее", "Top"], ["Нижнее", "Bottom"], ["Подключение", "Connection"], ["Настройки окна тем", "Topics window settings"], ["Настройки чата", "Chat settings"], ["Настройки окна хода работы", "Activity window settings"], ["Настройки верхней панели", "Top bar settings"], ["Настройки нижней панели", "Bottom panel settings"], ["Настройки подключения к ИИ", "AI connection settings"], ["Показывать окно тем", "Show topics window"], ["окно тем", "topics window"], ["Размер шрифта чата (px)", "Chat font size (px)"], ["Маркер AI WorkStation Mobile", "AI WorkStation Mobile marker"], ["Маркер ваших вопросов", "Your message marker"], ["Круг", "Circle"], ["Квадрат", "Square"], ["Треугольник", "Triangle"], ["Звёздочка", "Star"], ["Слеш", "Slash"], ["Решётка", "Hash"], ["Показывать окно хода работы", "Show activity window"], ["окно хода работы", "activity window"], ["Показывать верхнее окно", "Show top bar"], ["верхнее окно", "top bar"], ["Показывать нижнее окно", "Show bottom panel"], ["нижнее окно", "bottom panel"], ["Город погоды", "Weather city"], ["Екатеринбург", "Yekaterinburg"], ["Крипто-пара", "Crypto pair"], ["Свеча графика", "Chart interval"], ["Тип подключения", "Connection type"], ["OpenCode (локальный сервис)", "OpenCode (local service)"], ["OpenAI-совместимый API", "OpenAI-compatible API"], ["Другой HTTP API", "Other HTTP API"], ["Агент OpenCode", "OpenCode agent"], ["Рабочая папка", "Working directory"], ["Текущая модель OpenCode", "Current OpenCode model"], ["не определена", "not determined"], ["URL сервиса / API", "Service / API URL"], ["для OpenCode: авто (opencode service status)", "for OpenCode: auto (opencode service status)"], ["API ключ / токен (для API)", "API key / token (for API)"], ["для OpenCode не требуется", "not required for OpenCode"], ["Модель API (ID)", "API model (ID)"], ["например gpt-4o-mini (для OpenAI/HTTP API)", "e.g. gpt-4o-mini (for OpenAI/HTTP API)"], ["Текущий адрес", "Current address"], ["не найден", "not found"], ["Файл авторизации OpenCode", "OpenCode authorization file"], ["Исполняемый файл OpenCode", "OpenCode executable"], ["Проверка", "Test"], ["Проверить подключение к сервису", "Test service connection"], ["Проверить подключение", "Test connection"], ["Русский ввод", "Russian input"], ["Открыть приложение в браузере Android с системной клавиатурой", "Open app in Android browser with system keyboard"], ["Открыть в браузере телефона", "Open in phone browser"], ["OpenCode работает полностью (сессии, инструменты, SSE). Режимы OpenAI-совместимый/Другой HTTP API сохраняются и проверяются; для полного чата нужен OpenCode или OpenCode-совместимый API с тем же протоколом.", "OpenCode works fully (sessions, tools, SSE). The OpenAI-compatible and other HTTP API modes are removed; only OpenCode is supported."], ["Версия:", "Version:"], ["(мобильная версия)", "(mobile version)"], ["Автор:", "Author:"], ["Назначение:", "Purpose:"], ["мобильный клиент для работы с ИИ-агентом OpenCode (агент Build и другие агенты OpenCode, рабочая папка /root).", "mobile client for the OpenCode AI agent (Build and other OpenCode agents, working directory /root)."], ["Подключение:", "Connection:"], ["OpenCode — полная работа чата, тем, инструментов и потока событий. OpenAI-совместимый и другой HTTP API — сохранение настроек и проверка подключения.", "OpenCode provides full chat, topics, tools and the event stream."], ["Данные:", "Data:"], ["настройки интерфейса хранятся локально в браузере (localStorage), темы и сообщения — в OpenCode на устройстве.", "interface settings are stored locally in the browser (localStorage); topics and messages stay in OpenCode on the device."], ["Интерфейс:", "Interface:"], ["нумерованные темы с переименованием и удалением, чат, ход работы, дашборд (часы, погода, календарь дел, график), боковые и нижние панели, оформление окон.", "numbered topics with rename/delete, chat, activity, dashboard (clock, weather, task calendar, chart), side and bottom panels, window styling."], ["Поддержать проект:", "Support the project:"], ["Открыть DonationAlerts", "Open DonationAlerts"], ["QR-код DonationAlerts", "DonationAlerts QR code"], ["О программе", "About"], ["Информация о программе", "About the app"], ["Сбросить настройки интерфейса", "Reset interface settings"], ["Сбросить настройки UI", "Reset UI settings"], ["Настройки сохранены", "Settings saved"], ["Текстура загружена: ", "Texture loaded: "], ["Проверка подключения...", "Testing connection..."], ["Подключение OK: ", "Connection OK: "], [" / ответ: ", " / response: "], ["Ошибка подключения: ", "Connection error: "], ["неизвестно", "unknown"], ["Ошибка проверки: ", "Test error: "], ["Открываю в браузере телефона", "Opening in phone browser"], ["Не удалось открыть браузер: ", "Failed to open browser: "], ["Сбросить настройки интерфейса (город, пара, график, шрифт, панели)?", "Reset interface settings (city, pair, chart, font, panels)?"], ["Настройки интерфейса сброшены", "Interface settings reset"], ["Дел на этот день нет", "No tasks for this day"], ["Новое дело...", "New task..."], ["Добавить дело", "Add task"], ["Ввод", "Add"], ["Дела на ", "Tasks for "], ["Текущий месяц", "Current month"], ["Открыть дела на ", "Open tasks for "], ["Ясно", "Clear"], ["Малооблачно", "Partly cloudy"], ["Пасмурно", "Overcast"], ["Туман", "Fog"], ["Морось", "Drizzle"], ["Дождь", "Rain"], ["Снег", "Snow"], ["Ливни", "Showers"], ["Снегопад", "Snowfall"], ["Гроза", "Thunderstorm"], ["Нет данных", "No data"], ["ощущается ", "feels like "], ["влажн. ", "humidity "], ["ветер ", "wind "], [" км/ч", " km/h"], ["Погода недоступна", "Weather unavailable"], ["нет данных", "no data"], ["недоступно", "unavailable"], ["Убрать файл", "Remove file"], ["Файл слишком большой (максимум 20 МБ): ", "File is too large (max 20 MB): "], ["Не удалось прочитать файл: ", "Failed to read file: "], ["Улыбки", "Smileys"], ["Жесты", "Gestures"], ["Сердца", "Hearts"], ["Природа", "Nature"], ["Еда", "Food"], ["Символы", "Symbols"], ["Пример: какой вариант выбрать?", "Example: which option to choose?"], ["Вариант 1 — зелёный", "Option 1 — green"], ["Вариант 2 — синий", "Option 2 — blue"], ["Вариант 3 — оставить как есть", "Option 3 — keep as is"], ["Выбрать вариант", "Choose option"], ["Выбор фото отменён", "Photo selection cancelled"], ["Фото не выбрано", "No photo selected"], ["URL сервиса OpenCode не найден", "OpenCode service URL not found"], ["OpenCode API отвечает", "OpenCode API responds"], ["некорректный ответ OpenCode: ", "invalid OpenCode response: "], ["URL API не задан", "API URL is not set"], ["unauthorized", "Unauthorized"]];
  const I18N_RU2EN = I18N_PAIRS.slice().sort((a, b) => b[0].length - a[0].length);
  const I18N_EN2RU = I18N_PAIRS.slice().sort((a, b) => b[1].length - a[1].length);
  function t(text) {
    if (!text) return text;
    let out = String(text);
    const list = AIWS_LANG === 'ru' ? I18N_EN2RU : I18N_RU2EN;
    for (const pair of list) {
      const from = AIWS_LANG === 'ru' ? pair[1] : pair[0];
      const to = AIWS_LANG === 'ru' ? pair[0] : pair[1];
      if (from && out.includes(from)) out = out.split(from).join(to);
    }
    return out;
  }
  const NO_TRANSLATE_SELECTOR = '.msg, .bubble, .md, .chat-zone-body, .insp-content, textarea, input, script, style, [data-no-i18n]';
  function translateElementAttrs(el) {
    if (!el || !el.getAttribute) return;
    for (const attr of ['title', 'placeholder', 'aria-label', 'alt']) {
      const val = el.getAttribute(attr);
      if (!val) continue;
      const tr = t(val);
      if (tr !== val) el.setAttribute(attr, tr);
    }
  }
  function translateDom(root) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) {
      const parent = root.parentElement;
      if (parent && parent.closest && parent.closest(NO_TRANSLATE_SELECTOR)) return;
      const val = root.nodeValue;
      if (val) {
        const tr = t(val);
        if (tr !== val) root.nodeValue = tr;
      }
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
    if (root.nodeType === Node.ELEMENT_NODE) translateElementAttrs(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (parent && parent.closest && parent.closest(NO_TRANSLATE_SELECTOR)) continue;
      const val = node.nodeValue;
      if (!val) continue;
      const tr = t(val);
      if (tr !== val) node.nodeValue = tr;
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

  function insRenderMeta() {
    const m = state.insp.meta;
    els.inspStatus.textContent = m.statusText;
    els.inspStatus.className = 'insp-status' + (m.statusKind === 'running' ? ' running' : m.statusKind === 'error' ? ' error' : '');
    els.inspDot.className = 'insp-dot' + (m.statusKind === 'running' ? ' running' : m.statusKind === 'error' ? ' error' : '');
    if (els.rightEdgeStatus) {
      els.rightEdgeStatus.className = 'edge-work-status' + (m.statusKind === 'running' ? ' running' : m.statusKind === 'error' ? ' error' : '');
    }
    if (els.rightEdgeTab) {
      const label = m.statusKind === 'running' ? 'выполняется' : m.statusKind === 'error' ? 'ошибка' : 'ожидание';
      els.rightEdgeTab.title = `Показать/скрыть панель хода работы · ${label}`;
    }

    if (m.startedAt) {
      const end = m.statusKind === 'running' ? Date.now() : (m.finishedAt || Date.now());
      els.inspClock.textContent = formatDuration(end - m.startedAt);
    } else {
      els.inspClock.textContent = '';
    }

    const bits = [];
    if (m.model) bits.push(m.model);
    if (m.agent) bits.push('агент ' + m.agent);
    const tok = formatTokens(m.tokens);
    if (tok) bits.push(tok);
    if (Number.isFinite(m.cost)) bits.push('$' + m.cost.toFixed(4));
    els.inspDetails.textContent = bits.length ? bits.join(' · ') : 'Мысли, инструменты и события появятся здесь';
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
    const buttons = active ? `<div class="insp-perm-actions">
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
    node.md.innerHTML = renderMarkdown(node.text);
    state._busySince = Date.now();
    scrollBottom();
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
          content: `<div class="insp-perm-res">Ответ: ${escapeHtml(d.reply || '')}</div>`,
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
        const sym = b.currency === 'CNY' ? '¥' : (b.currency === 'USD' ? '$' : (b.currency === 'RUB' ? '₽' : ''));
        const total = Number(b.total);
        const value = Number.isFinite(total) ? total.toLocaleString(LOCALE, { maximumFractionDigits: 2 }) : (b.total ?? '—');
        const cls = b.available === false ? ' danger' : '';
        const orig = (b.currency === 'RUB' && b.total_original != null)
          ? ` (¥${Number(b.total_original).toLocaleString(LOCALE, { maximumFractionDigits: 2 })}${b.rate ? ' · курс ' + Number(b.rate).toFixed(4) : ''})`
          : '';
        const money = sym ? `${value} ${sym}` : `${value}`;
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
      const cost = Number(stats.cost);
      const isRub = stats.currency === 'RUB';
      const curSym = isRub ? '₽' : '$';
      const fmtMoney = (v) => `${Number(v).toLocaleString(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${curSym}`;
      const costStr = fmtMoney(cost);
      const fmtK = (v) => (Number(v) / 1000).toFixed(1) + 'к';
      const dayK = fmtK(stats.cost_day ?? 0);
      const weekK = fmtK(stats.cost_week ?? 0);
      const dayStr = stats.cost_day != null ? fmtMoney(stats.cost_day) : '—';
      const weekStr = stats.cost_week != null ? fmtMoney(stats.cost_week) : '—';
      const orig = isRub && stats.cost_original != null
        ? ` ($${Number(stats.cost_original).toFixed(4)}${stats.cost_rate ? ' · курс ' + Number(stats.cost_rate).toFixed(4) : ''})`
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

    els.limitOverall.innerHTML = primaryHtml + statsHtml;
    els.limitOverall.hidden = !(primaryHtml || statsHtml);
    els.limitBadges.innerHTML = selectHtml;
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
  document.querySelectorAll('.widget-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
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
          content: `<div class="insp-perm-res">Ответ: ${escapeHtml(btn.dataset.permDecision)}</div>`,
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
          <div class="settings-row settings-row-actions"><span>Проверка</span><button type="button" class="secondary settings-reset-btn" id="setTestConn" title="Проверить подключение к сервису">Проверить подключение</button></div>
          <div class="settings-row settings-row-actions"><span>Русский ввод</span><button type="button" class="secondary settings-reset-btn" id="setOpenBrowser" title="Открыть приложение в браузере Android с системной клавиатурой">Открыть в браузере телефона</button></div>
          <div class="settings-hint" id="setConnStatus">OpenCode is the only connection mode. Sessions, tools and events work through the local OpenCode service.</div>
        </div>
        <div class="settings-pane" data-set-pane="about">
          <div class="about-block">
            <div class="about-title"><span class="brand-emblem" aria-hidden="true"><span></span><span></span></span>AI WorkStation Mobile</div>
            <div class="about-line"><span>Версия:</span> Ver 0.0.1c (мобильная версия)</div>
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

    document.getElementById('setOpenBrowser')?.addEventListener('click', async () => {
      try { await fetch('/open-browser', { method: 'POST' }); toast('Открываю в браузере телефона'); }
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
    initDashboard();
    initChoices();
    connectEvents();
    syncSendButton();
    els.input.focus();
  }
  init();
  startI18nObserver();
})();
