#!/usr/bin/env python3
"""Обмен памятью между OpenCode на телефоне и облачной папкой AI Memory.

Забирает файлы памяти с ПК через rclone, экспортирует переписку OpenCode
в PHONE-LATEST.md / PHONE-HISTORY.md и загружает эти два файла обратно.
API-ключи и содержимое сессий инструментов в память не выгружаются.
"""

import argparse
import base64
import datetime
import json
import os
import pathlib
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
        title = str(session.get("title") or "Без названия")[:160]
        path = f"/api/session/{urllib.parse.quote(session_id, safe='')}/message?limit=1000&order=desc"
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
                "text": text,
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
    if rclone_bin:
        try:
            rclone_copy_from_cloud(rclone_bin)
        except Exception as exc:
            errors.append("download: " + str(exc))
    else:
        errors.append("rclone не установлен")
    conversations = collect_phone_transcript()
    topics, messages = export_local(conversations)
    if rclone_bin:
        try:
            rclone_upload_phone_files(rclone_bin)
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
