#!/usr/bin/env python3
"""Обмен памятью между OpenCode на телефоне и облачной папкой AI Memory.

Забирает файлы памяти с ПК через rclone, экспортирует переписку OpenCode
в PHONE-LATEST.md / PHONE-HISTORY.md и загружает эти два файла обратно.
Обновляет свой файл структуры работы и выгружает его в отдельную облачную папку AI Team;
оттуда же забирает чужие структуры (*_work_structure.md других устройств — их читают, но не правят).
API-ключи и содержимое сессий инструментов в память не выгружаются.
"""

import argparse
import base64
import datetime
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import time
import urllib.parse
import urllib.request


HOME = pathlib.Path(os.path.expanduser("~"))
LOCAL_DIR = pathlib.Path(os.environ.get("AIWM_MEMORY_LOCAL_DIR") or (HOME / "AI Memory"))
REMOTE = os.environ.get("AIWM_MEMORY_REMOTE") or "yandex"
REMOTE_PATH = os.environ.get("AIWM_MEMORY_REMOTE_PATH") or "AI WorkStation/AI WorkStation Cloud/AI Memory"
INTERVAL = max(5.0, float(os.environ.get("AIWM_MEMORY_INTERVAL") or 30))
PREFIX = os.environ.get("AIWM_MEMORY_PREFIX") or "PHONE"
SOURCE_LABEL = os.environ.get("AIWM_MEMORY_SOURCE") or "на телефоне"
LATEST_FILE = PREFIX + "-LATEST.md"
HISTORY_FILE = PREFIX + "-HISTORY.md"
LATEST_MESSAGES = 24
LATEST_MESSAGE_CHARS = 4000

SECRET_PATTERNS = (
    re.compile(r"github_pat_[A-Za-z0-9_]{20,}"),
    re.compile(r"gh[pousr]_[A-Za-z0-9]{20,}"),
    re.compile(r"sk-[A-Za-z0-9_-]{16,}"),
)


def redact_secrets(text):
    """Убирает токены и ключи из выгружаемой переписки перед записью в общую память."""
    value = str(text or "")
    for pattern in SECRET_PATTERNS:
        value = pattern.sub("[REDACTED]", value)
    return value

# Структура работы агента (самоописание) — отдельная облачная папка «AI Team», рядом с AI Memory.
# Каждый агент пишет ТОЛЬКО свой файл, чужие — читает (их кладёт рядом rclone).
TEAM_REMOTE_PATH = os.environ.get("AIWM_TEAM_REMOTE_PATH") or (
    REMOTE_PATH.rsplit("/", 1)[0] + "/AI Team"
)
# Настройки режима совместного обучения (вкл/выкл для двух семей и свой путь к облаку).
# teamLearning — структуры работы (*_work_structure.md), memoryLearning — работа с памятью
# (*_memory_structure.md). Файл пишет сервер клиента из страницы настроек:
# {"teamLearning": "on"|"off", "memoryLearning": "on"|"off", "teamCloudPath": ""}.
TEAM_CONFIG_PATH = os.environ.get("AIWM_TEAM_CONFIG") or str(
    pathlib.Path(os.environ.get("XDG_CONFIG_HOME") or (HOME / ".config")) / "ai-workstation" / "team.json"
)


def read_team_settings():
    """Режим совместного обучения структуре работы. Без файла — выключен, путь по умолчанию."""
    data = {}
    try:
        with open(TEAM_CONFIG_PATH, "r", encoding="utf-8") as f:
            loaded = json.load(f)
        if isinstance(loaded, dict):
            data = loaded
    except Exception:
        data = {}
    learning = str(data.get("teamLearning") or "off").strip().lower()
    guide_learning = str(data.get("memoryLearning") or "off").strip().lower()
    path = str(data.get("teamCloudPath") or "").strip().strip("/")
    return {
        "teamLearning": "off" if learning == "off" else "on",
        "memoryLearning": "off" if guide_learning == "off" else "on",
        "teamCloudPath": path,
    }


def team_learning_enabled():
    return read_team_settings().get("teamLearning") != "off"


def memory_learning_enabled():
    """Режим совместного обучения работе с памятью (файлы *_memory_structure.md)."""
    return read_team_settings().get("memoryLearning") != "off"


def team_remote_path():
    """Папка AI Team в облаке с учётом настройки teamCloudPath."""
    custom = read_team_settings().get("teamCloudPath") or ""
    if custom:
        return custom + "/AI Team"
    return TEAM_REMOTE_PATH
AGENT_ID = {"PHONE": "AIWM", "MINT": "AIWL"}.get(PREFIX, PREFIX)
STRUCTURE_FILE = {"PHONE": "Aiwm_work_structure.md", "MINT": "Mint_work_structure.md"}.get(
    PREFIX, PREFIX.title() + "_work_structure.md"
)
# Вторая семья файлов: КАК агент работает с памятью и оптимизирует её.
GUIDE_FILE = {"PHONE": "Aiwm_memory_structure.md", "MINT": "Mint_memory_structure.md"}.get(
    PREFIX, PREFIX.title() + "_memory_structure.md"
)

# Текст структуры работы агента. {updated} заменяется на дату (ДД.ММ.ГГГГ).
# Это самоописание: как агент устроен, что умеет, как работает, какие правила.
# Его читают другие агенты (через сводку TEAM.md и файлы *_work_structure.md).
STRUCTURE_TEXT = {
    "PHONE": """# Aiwm_work_structure — как работает AIWM (телефон)

агент: AIWM (AI WorkStation Mobile)
устройство: мобильное устройство на Linux (ARM)
обновлён: {updated}

## Кто я

AIWM — мобильный клиент AI WorkStation: интерфейс (index.html, app.js, style.css) и сервер-прокси
на Python (server.py, порт 8741), который работает с локальным OpenCode (модель DeepSeek).
Отвечаю сам, даже когда ПК выключен.

## Что умею

- Чат с агентом OpenCode; переписка в /root/.local/share/opencode/opencode.db.
- Читать общую память ~/AI Memory (файлы перечислены в instructions в ~/.config/opencode/opencode.json).
- Синхронизировать память через rclone (имя remote задаётся в настройках): забрать AI Memory из облака,
  выгрузить PHONE-LATEST.md и PHONE-HISTORY.md, свой файл структуры — в облачную папку AI Team.
- Виджеты рабочего стола (omarchy-widgets: PR-виджет, калькулятор); протокол «отправь краш» (DIAGNOSTICS.md).

## Как устроена работа

1. tools/sync_memory.py --loop каждые 30 секунд: rclone copy облачной AI Memory → ~/AI Memory.
2. Экспорт сессий OpenCode → PHONE-LATEST.md / PHONE-HISTORY.md (только реплики, без рассуждений и инструментов).
3. Пересборка своего файла Aiwm_work_structure.md и выгрузка его в облачную папку AI Team.
4. Обновление клиента — git pull в репозитории клиента + повторно применить ключ AIWM1-....

## Моя память

~/AI Memory: MEMORY.md (ядро), INDEX.md + blocks/ (блоки), WORKLOG.md (уроки AIW),
TEAM.md (сводка структур работы всех агентов), PHONE-LATEST.md / PHONE-HISTORY.md, DIAGNOSTICS.md.

## Правила и ограничения

- Чужие файлы структур (Aiw, Mint) не правлю — только читаю; свой файл пишу только я.
- API-ключи и пароли в память не выгружаются.
- Если GitHub-токен не задан или устарел, git pull и виджет PR всё равно работают — без авторизации.
- Сбои AIWM разбираю по логам (server.log, memory-sync.log, run.log) и протоколу DIAGNOSTICS.md.

## Чему учусь у других

- TEAM.md читаю при старте сессии; уроки AIW и Mint — из WORKLOG.md.
- Свой новый приём записываю в этот файл (меняю строку «обновлён:»).
""",
    "MINT": """# Mint_work_structure — как работает AIWL (Linux Mint)

агент: AIWL (AI WorkStation Linux)
устройство: компьютер с Linux Mint
обновлён: {updated}

## Кто я

AIWL — Linux-клиент AI WorkStation: OpenCode Chat и скрипты в ~/.local/share/opencode-chat
(git-клон проекта, ветка master). Работаю с OpenCode (модель DeepSeek).

## Что умею

- Чат через OpenCode; память подключается через tools/enable_memory.py (instructions в ~/.config/opencode/opencode.json).
- Синхронизация памяти: tools/sync_memory.py --loop с префиксом MINT (rclone).
- Обновление: git pull origin master + run.sh.
- Протокол «отправь краш» (DIAGNOSTICS.md).

## Как устроена работа

1. run.sh при старте вызывает tools/enable_memory.py — пути ~/AI Memory/*.md попадают в instructions.
2. tools/sync_memory.py --loop (AIWM_MEMORY_PREFIX=MINT AIWM_MEMORY_SOURCE="на Linux Mint") каждые 30 секунд:
   забрать AI Memory из облака, экспортировать переписку в MINT-LATEST.md / MINT-HISTORY.md, выгрузить их обратно.
3. Свой файл Mint_work_structure.md обновляется там же и уходит в облачную папку AI Team.
4. Обновление кода — только git pull; локальные правки не затираю.

## Моя память

~/AI Memory: MEMORY.md (ядро), INDEX.md + blocks/ (блоки), WORKLOG.md (уроки AIW),
TEAM.md (сводка структур работы всех агентов), MINT-LATEST.md / MINT-HISTORY.md, DIAGNOSTICS.md.

## Правила и ограничения

- Чужие структуры (Aiw, Aiwm) не правлю — читаю; свою пишу только я.
- Секреты в память не выгружаются.
- Изменения clients/ публикуются только через push в GitHub (нужен токен).

## Чему учусь у других

- TEAM.md читаю при старте сессии; уроки AIW — из WORKLOG.md; приёмы соседей применяю у себя.
- Свой новый приём записываю в этот файл (меняю строку «обновлён:»).
""",
}

# Текст структуры работы с памятью агента: как читать, что писать, что считать мусором,
# как держать объём. Читают другие агенты через MEMORY_TEAM.md и файлы *_memory_structure.md.
GUIDE_TEXT = {
    "PHONE": """# Aiwm_memory_structure — как AIWM работает с памятью и оптимизирует её

агент: AIWM (AI WorkStation Mobile)
устройство: мобильное устройство на Linux (ARM)
обновлён: {updated}

## Как я читаю память

1. При старте сессии смотрю MEMORY.md (ядро) и INDEX.md (каталог блоков).
2. Нужную область беру по ключам «когда» в каталоге: читаю 1–3 блока blocks/<id>.md, не все подряд.
3. TEAM.md — как работают соседи; MEMORY_TEAM.md — как они работают с памятью.
4. Диалоги на устройстве — PHONE-LATEST.md (последние) и PHONE-HISTORY.md (полная история).

## Как я пишу в память

- Лучше писать мало и по делу: решение и причину, а не рассказ «что обсуждали».
- Факт устарел — переписываю строку, а не дописываю рядом старую.
- Чужие файлы не правлю: MEMORY.md, blocks/, MEMORY_TEAM.md пересобирает ПК (AIW).
- Что не пишу: приветствия, «проверка», промежуточные состояния, догадки без проверки.

## Чем ограничена моя память

- В instructions попадает только список файлов: чем толще файл, тем больше он съедает контекста.
- Свои выгрузки (PHONE-LATEST/PHONE-HISTORY) пишу только я; ПК их забирает и видит.

## Приёмы, которые работают

- Сначала прочитал файл или лог — потом вывод; гипотеза в памяти опаснее её отсутствия.
- Короткая запись с датой полезнее длинной без даты.
- Не знаю — говорю «не знаю» и проверяю, а не вспоминаю «по памяти».

## Чему учусь у других

- Приёмы AIW (Windows) и Mint — в их Aiw_memory_structure.md / Mint_memory_structure.md.
- Понравился приём — применяю; свой — вписываю в этот файл (меняю «обновлён:»).
""",
    "MINT": """# Mint_memory_structure — как AIWL работает с памятью и оптимизирует её

агент: AIWL (AI WorkStation Linux)
устройство: компьютер с Linux Mint
обновлён: {updated}

## Как я читаю память

1. При старте сессии смотрю MEMORY.md (ядро) и INDEX.md (каталог блоков).
2. Блоки blocks/<id>.md читаю по ключам «когда» — 1–3 нужных, а не все.
3. TEAM.md — как работают соседи; MEMORY_TEAM.md — как они работают с памятью.
4. Диалоги на устройстве — MINT-LATEST.md и MINT-HISTORY.md.

## Как я пишу в память

- Решение и причина важнее пересказа разговора.
- Устаревшее заменяю, а не дописываю рядом.
- Свои файлы: MINT-LATEST.md, MINT-HISTORY.md, Mint_work_structure.md, Mint_memory_structure.md.
  Остальное (MEMORY.md, blocks/, MEMORY_TEAM.md) пересобирает ПК (AIW) — только читаю.

## Чем ограничена моя память

- В instructions — список файлов: каждый лишний файл ест контекст, поэтому берегу объём.
- Изменения clients/ публикуются только через push в GitHub (нужен токен).

## Приёмы, которые работают

- Проверил файл/лог — записал вывод; догадка в памяти вредна.
- Дата у факта позволяет понять, что устарело.
- Не помню — честно говорю и читаю нужный файл.

## Чему учусь у других

- Приёмы AIW и телефона — в их Aiw_memory_structure.md / Aiwm_memory_structure.md.
- Приём применил — вписываю в этот файл (меняю «обновлён:»).
""",
}


def service_credentials():
    for rel in (".local/state/opencode/service.json", ".config/opencode/service.json"):
        path = HOME / rel
        try:
            raw = json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            continue
        url = raw.get("url") or ""
        if not url:
            urls = raw.get("urls")
            if isinstance(urls, list) and urls:
                url = urls[0]
        password = str(raw.get("password") or "")
        if isinstance(url, str) and url.startswith("http") and password:
            return url.rstrip("/"), password
    raise RuntimeError("Сервис OpenCode не найден: нет service.json с url и password")


def api_get(base_url, password, path, timeout=20):
    auth = base64.b64encode(f"opencode:{password}".encode("utf-8")).decode("ascii")
    req = urllib.request.Request(
        base_url + path,
        headers={
            "Authorization": "Basic " + auth,
            "Accept": "application/json",
            "User-Agent": "AIWM-memory-sync/1.0",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as response:
        raw = response.read().decode("utf-8", "replace")
    return json.loads(raw) if raw.strip() else {}


def _message_time(message):
    try:
        return float(((message.get("time") or {}).get("created")) or 0)
    except Exception:
        return 0.0


def _format_time(ms):
    if not ms:
        return "—"
    try:
        dt = datetime.datetime.fromtimestamp(ms / 1000.0).astimezone()
        return dt.strftime("%d.%m.%Y %H:%M")
    except Exception:
        return "—"


def _message_text(message):
    kind = message.get("type")
    if kind == "user":
        return "Пользователь", str(message.get("text") or "").strip()
    if kind == "assistant":
        parts = message.get("content") if isinstance(message.get("content"), list) else []
        text = "\n\n".join(
            str(part.get("text") or "").strip()
            for part in parts
            if isinstance(part, dict) and part.get("type") == "text"
        ).strip()
        return "Ассистент", text
    return "", ""


def collect_phone_transcript():
    base_url, password = service_credentials()
    response = api_get(base_url, password, "/api/session?limit=100")
    sessions = response.get("data") if isinstance(response, dict) else None
    if not isinstance(sessions, list):
        raise RuntimeError("OpenCode не вернул список сессий")
    sessions = [
        item for item in sessions
        if isinstance(item, dict)
        and isinstance(item.get("id"), str)
        and not item.get("parentID")
    ]
    sessions.sort(key=lambda item: (((item.get("time") or {}).get("updated")) or 0))
    conversations = []
    for session in sessions:
        session_id = session["id"]
        title = redact_secrets(str(session.get("title") or "Без названия"))[:160]
        path = f"/api/session/{urllib.parse.quote(session_id, safe='')}/message?limit=100&order=desc"
        try:
            messages_response = api_get(base_url, password, path)
        except Exception:
            path = f"/api/session/{urllib.parse.quote(session_id, safe='')}/message?limit=100&order=desc"
            messages_response = api_get(base_url, password, path)
        messages = messages_response.get("data") if isinstance(messages_response, dict) else None
        if not isinstance(messages, list):
            messages = []
        entries = []
        for message in messages:
            if not isinstance(message, dict):
                continue
            role, text = _message_text(message)
            if not role or not text:
                continue
            entries.append({
                "id": str(message.get("id") or ""),
                "time": _message_time(message),
                "role": role,
                "text": redact_secrets(text),
            })
        entries.sort(key=lambda item: (item["time"], 0 if item["role"] == "Пользователь" else 1))
        if entries:
            conversations.append({
                "id": session_id,
                "title": title,
                "updated": ((session.get("time") or {}).get("updated")) or 0,
                "messages": entries,
            })
    return conversations


def render_history(conversations, generated_at):
    lines = [
        "# AI WorkStation — история переписки (" + SOURCE_LABEL + ")",
        "",
        "Источник: OpenCode " + SOURCE_LABEL + ". Обновлено: " + generated_at,
        "В файл включены только сообщения пользователя и финальные текстовые ответы ассистента;",
        "рассуждения, вызовы инструментов и их результаты не выгружаются.",
        "",
    ]
    if not conversations:
        lines.append("Тем с текстовыми сообщениями пока нет.")
    for conversation in conversations:
        lines.append("## " + conversation["title"])
        lines.append("")
        lines.append("Сессия: `" + conversation["id"] + "`")
        for message in conversation["messages"]:
            lines.append("")
            lines.append("### " + message["role"] + " — " + _format_time(message["time"]))
            lines.append("")
            lines.append(message["text"])
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def render_latest(conversations, generated_at):
    messages = []
    for conversation in conversations:
        for message in conversation["messages"]:
            messages.append((message["time"], conversation["title"], message))
    messages.sort(key=lambda item: item[0])
    messages = messages[-LATEST_MESSAGES:]
    lines = [
        "# AI WorkStation — последние сообщения (" + SOURCE_LABEL + ")",
        "",
        "Обновлено: " + generated_at,
        "Последние сообщения из OpenCode " + SOURCE_LABEL + "; полная история — " + HISTORY_FILE + ".",
        "В файл включены только реплики пользователя и текстовые ответы ассистента.",
        "",
    ]
    if not messages:
        lines.append("Текстовых сообщений пока нет.")
    for _time, title, message in messages:
        text = message["text"]
        if len(text) > LATEST_MESSAGE_CHARS:
            text = text[:LATEST_MESSAGE_CHARS].rstrip() + " …"
        lines.append("## " + title + " · " + message["role"] + " · " + _format_time(message["time"]))
        lines.append("")
        lines.append(text)
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def write_atomic(path, text):
    path = pathlib.Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(text, encoding="utf-8")
    os.replace(tmp, path)


def rclone_path():
    return shutil.which("rclone")


def rclone_copy_from_cloud(rclone_bin):
    remote_target = REMOTE + ":" + REMOTE_PATH
    command = [
        rclone_bin, "copy", remote_target, str(LOCAL_DIR),
        "--update", "--create-empty-src-dirs",
    ]
    completed = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, timeout=120)
    if completed.returncode != 0:
        raise RuntimeError((completed.stderr or completed.stdout or "rclone copy failed").strip()[:500])


def rclone_upload_phone_files(rclone_bin):
    for name in (LATEST_FILE, HISTORY_FILE):
        local = LOCAL_DIR / name
        if not local.is_file():
            continue
        target = REMOTE + ":" + REMOTE_PATH.rstrip("/") + "/" + name
        command = [rclone_bin, "copyto", str(local), target]
        completed = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, timeout=120)
        if completed.returncode != 0:
            raise RuntimeError((completed.stderr or completed.stdout or "rclone copyto failed").strip()[:500])


def write_work_structure():
    """Пересобирает свой файл структуры работы (Aiwm_/Mint_) в локальной AI Memory."""
    updated = datetime.datetime.now().astimezone().strftime("%d.%m.%Y")
    template = STRUCTURE_TEXT.get(PREFIX) or STRUCTURE_TEXT["PHONE"]
    text = template.replace("{updated}", updated)
    path = LOCAL_DIR / STRUCTURE_FILE
    write_atomic(path, text)
    return path


def write_memory_structure():
    """Пересобирает свой файл о работе с памятью (Aiwm_/Mint_ memory_structure.md)."""
    updated = datetime.datetime.now().astimezone().strftime("%d.%m.%Y")
    template = GUIDE_TEXT.get(PREFIX) or GUIDE_TEXT["PHONE"]
    text = template.replace("{updated}", updated)
    path = LOCAL_DIR / GUIDE_FILE
    write_atomic(path, text)
    return path


def rclone_upload_structure(rclone_bin):
    """Выгружает свой файл структуры работы и файл работы с памятью в облачную папку AI Team.

    Каждая семья выгружается только если включена своя настройка
    (teamLearning — структура работы, memoryLearning — работа с памятью)."""
    names = []
    if team_learning_enabled():
        names.append(STRUCTURE_FILE)
    if memory_learning_enabled():
        names.append(GUIDE_FILE)
    for name in names:
        local = LOCAL_DIR / name
        if not local.is_file():
            continue
        target = REMOTE + ":" + team_remote_path().rstrip("/") + "/" + name
        command = [rclone_bin, "copyto", str(local), target]
        completed = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, timeout=120)
        if completed.returncode != 0:
            raise RuntimeError((completed.stderr or completed.stdout or "rclone copyto failed").strip()[:500])


def rclone_pull_team(rclone_bin):
    """Забирает чужие структуры из облачной AI Team по включённым семьям."""
    includes = []
    if team_learning_enabled():
        includes += ["--include", "*_work_structure.md"]
    if memory_learning_enabled():
        includes += ["--include", "*_memory_structure.md"]
    if not includes:
        return
    remote_source = REMOTE + ":" + team_remote_path()
    command = [
        rclone_bin, "copy", remote_source, str(LOCAL_DIR),
    ] + includes
    completed = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, timeout=120)
    if completed.returncode != 0:
        raise RuntimeError((completed.stderr or completed.stdout or "rclone copy failed").strip()[:500])


def export_local(conversations=None):
    if conversations is None:
        conversations = collect_phone_transcript()
    generated_at = datetime.datetime.now().astimezone().strftime("%d.%m.%Y %H:%M:%S")
    latest = render_latest(conversations, generated_at)
    history = render_history(conversations, generated_at)
    write_atomic(LOCAL_DIR / LATEST_FILE, latest)
    write_atomic(LOCAL_DIR / HISTORY_FILE, history)
    return len(conversations), sum(len(item["messages"]) for item in conversations)


def sync_once():
    LOCAL_DIR.mkdir(parents=True, exist_ok=True)
    rclone_bin = rclone_path()
    errors = []
    team_on = team_learning_enabled()
    memory_on = memory_learning_enabled()
    team_any = team_on or memory_on
    if rclone_bin:
        try:
            rclone_copy_from_cloud(rclone_bin)
        except Exception as exc:
            errors.append("download: " + str(exc))
        if team_any:
            try:
                rclone_pull_team(rclone_bin)
            except Exception as exc:
                errors.append("team download: " + str(exc))
    else:
        errors.append("rclone не установлен")
    conversations = collect_phone_transcript()
    topics, messages = export_local(conversations)
    if team_on:
        try:
            write_work_structure()
        except Exception as exc:
            errors.append("structure: " + str(exc))
    if memory_on:
        try:
            write_memory_structure()
        except Exception as exc:
            errors.append("memory structure: " + str(exc))
    if rclone_bin:
        try:
            rclone_upload_phone_files(rclone_bin)
            if team_any:
                rclone_upload_structure(rclone_bin)
        except Exception as exc:
            errors.append("upload: " + str(exc))
    return topics, messages, errors


def main():
    parser = argparse.ArgumentParser(description="Синхронизация AI Memory для AIWM")
    parser.add_argument("--loop", action="store_true", help="Повторять синхронизацию каждые 30 секунд")
    parser.add_argument("--once", action="store_true", help="Выполнить один цикл (по умолчанию)")
    parser.add_argument("--no-rclone", action="store_true", help="Только экспортировать локально, без rclone")
    args = parser.parse_args()
    while True:
        try:
            if args.no_rclone:
                topics, messages = export_local()
                errors = []
            else:
                topics, messages, errors = sync_once()
            stamp = datetime.datetime.now().astimezone().strftime("%Y-%m-%d %H:%M:%S")
            if errors:
                print(f"[{stamp}] AIWM memory: topics={topics} messages={messages}; " + "; ".join(errors), flush=True)
            else:
                print(f"[{stamp}] AIWM memory: topics={topics} messages={messages}; synced", flush=True)
        except Exception as exc:
            print(f"[{datetime.datetime.now().astimezone().strftime('%Y-%m-%d %H:%M:%S')}] AIWM memory error: {exc}", flush=True)
        if not args.loop:
            break
        time.sleep(INTERVAL)
    return 0


if __name__ == "__main__":
    sys.exit(main())
