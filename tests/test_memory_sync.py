"""Изолированная проверка экспорта переписки AIWM в PHONE-LATEST/PHONE-HISTORY."""

import base64
import importlib.util
import json
import os
import pathlib
import shutil
import socket
import threading
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


WORK = pathlib.Path(__file__).resolve().parent.parent
ROOT = WORK / ".test-memory-sync"
TESTS = WORK / "tests"
PASSWORD = "test-opencode-password"


def free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


def check(condition, message):
    if not condition:
        raise AssertionError(message)
    print("  OK  " + message)


class FakeOpenCode(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def _json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _auth(self):
        expected = "Basic " + base64.b64encode(f"opencode:{PASSWORD}".encode()).decode()
        return self.headers.get("Authorization") == expected

    def do_GET(self):
        if not self._auth():
            return self._json(401, {"error": "unauthorized"})
        path = urllib.parse.urlsplit(self.path).path
        if path == "/api/session":
            return self._json(200, {"data": [
                {"id": "ses_child", "title": "Дочерняя", "parentID": "ses_1", "time": {"created": 1, "updated": 1}},
                {"id": "ses_1", "title": "ОБЩАЯ", "time": {"created": 1000, "updated": 5000}},
            ]})
        if path == "/api/session/ses_child/message":
            return self._json(200, {"data": [
                {"id": "child_msg", "type": "user", "text": "Скрытая дочерняя сессия", "time": {"created": 1}},
            ]})
        if path == "/api/session/ses_1/message":
            return self._json(200, {"data": [
                {"id": "msg_4", "type": "assistant", "time": {"created": 4000}, "content": [
                    {"type": "text", "text": "Второй ответ"},
                ]},
                {"id": "msg_3", "type": "user", "time": {"created": 3000}, "text": "Второй вопрос"},
                {"id": "msg_2", "type": "assistant", "time": {"created": 2000}, "content": [
                    {"type": "reasoning", "text": "Скрытое рассуждение"},
                    {"type": "tool", "name": "read_file", "text": "Скрытый инструмент"},
                    {"type": "text", "text": "Ответ OpenCode"},
                ]},
                {"id": "msg_sys", "type": "system", "time": {"created": 1500}, "text": "Скрытая система"},
                {"id": "msg_1", "type": "user", "time": {"created": 1000}, "text": "Привет с телефона"},
            ]})
        return self._json(404, {"error": "not found"})


def main():
    if ROOT.exists():
        shutil.rmtree(ROOT)
    home = ROOT / "home"
    local = ROOT / "AI Memory"
    state = home / ".local" / "state" / "opencode"
    state.mkdir(parents=True)
    port = free_port()
    write_json(state / "service.json", {
        "url": f"http://127.0.0.1:{port}",
        "password": PASSWORD,
    })
    os.environ["HOME"] = str(home)
    os.environ["USERPROFILE"] = str(home)
    os.environ["AIWM_MEMORY_LOCAL_DIR"] = str(local)
    server = ThreadingHTTPServer(("127.0.0.1", port), FakeOpenCode)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        spec = importlib.util.spec_from_file_location("sync_memory", WORK / "tools" / "sync_memory.py")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        check(module.LOCAL_DIR == local, "скрипт использует локальную папку AI Memory из окружения")
        topics, messages = module.export_local()
        check(topics == 1 and messages == 4, "экспортированы 1 тема и 4 реплики")
        latest = (local / "PHONE-LATEST.md").read_text(encoding="utf-8")
        history = (local / "PHONE-HISTORY.md").read_text(encoding="utf-8")
        for newline in ("Привет с телефона", "Ответ OpenCode", "Второй вопрос", "Второй ответ", "ОБЩАЯ"):
            check(newline in latest, "PHONE-LATEST содержит: " + newline)
        check("Скрытое рассуждение" not in latest + history, "рассуждения не попали в память")
        check("Скрытый инструмент" not in latest + history, "вызовы инструментов не попали в память")
        check("Скрытая система" not in latest + history, "системные сообщения не попали в память")
        check("Скрытая дочерняя сессия" not in latest + history, "дочерние сессии не попали в память")
        check("Второй вопрос" in history and "Привет с телефона" in history, "PHONE-HISTORY содержит полную переписку")
        check(latest.index("Привет с телефона") < latest.index("Ответ OpenCode") < latest.index("Второй вопрос") < latest.index("Второй ответ"), "порядок сообщений хронологический")

        calls = []
        original_run = module.subprocess.run
        original_path = module.rclone_path
        class Done:
            returncode = 0
            stdout = ""
            stderr = ""
        def fake_run(command, **kwargs):
            calls.append(list(command))
            return Done()
        module.subprocess.run = fake_run
        module.rclone_path = lambda: "fake-rclone"
        try:
            topics, messages, errors = module.sync_once()
        finally:
            module.subprocess.run = original_run
            module.rclone_path = original_path
        check(topics == 1 and messages == 4 and not errors, "sync_once выполнил экспорт без ошибок")
        check(any(call[:2] == ["fake-rclone", "copy"] for call in calls), "rclone copy: загрузка AI Memory из облака")
        check(sum(1 for call in calls if call[:2] == ["fake-rclone", "copyto"]) == 2, "rclone copyto: выгрузка PHONE-LATEST и PHONE-HISTORY")
        check(any("AI WorkStation/AI WorkStation Cloud/AI Memory" in arg for call in calls for arg in call), "используется правильный путь облака")
        print("\nALL MEMORY SYNC TESTS PASSED")
        return 0
    finally:
        server.shutdown()
        server.server_close()
        shutil.rmtree(ROOT, ignore_errors=True)


def write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    try:
        code = main()
    except Exception as exc:
        print("\nTEST FAILED:", repr(exc))
        code = 1
    raise SystemExit(code)
