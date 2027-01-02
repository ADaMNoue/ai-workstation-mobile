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
        check(module.redact_secrets("ghp_" + "a" * 36) == "[REDACTED]", "GitHub-токен скрывается в переписке")
        check(module.redact_secrets("github_pat_" + "b" * 24) == "[REDACTED]", "fine-grained токен скрывается в переписке")
        check(module.redact_secrets("sk-" + "c" * 24) == "[REDACTED]", "API-ключ sk- скрывается в переписке")
        check(module.redact_secrets("обычный текст") == "обычный текст", "обычный текст не меняется")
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

        check(module.read_team_settings()["teamLearning"] == "off" and module.read_team_settings()["memoryLearning"] == "off",
              "без файла настроек совместное обучение выключено по умолчанию")
        team_cfg = pathlib.Path(module.TEAM_CONFIG_PATH)
        team_cfg.parent.mkdir(parents=True, exist_ok=True)
        team_cfg.write_text(json.dumps({"teamLearning": "on", "memoryLearning": "on", "teamCloudPath": ""}), encoding="utf-8")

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
        check(sum(1 for call in calls if call[:2] == ["fake-rclone", "copyto"]) == 4, "rclone copyto: выгрузка PHONE-LATEST, PHONE-HISTORY, структуры работы и файла работы с памятью")
        guide = local / "Aiwm_memory_structure.md"
        check(guide.is_file(), "создан файл Aiwm_memory_structure.md (как AIWM работает с памятью)")
        guide_text = guide.read_text(encoding="utf-8") if guide.is_file() else ""
        check("агент: AIWM" in guide_text and "## Как я читаю память" in guide_text and "## Как я пишу в память" in guide_text, "файл работы с памятью заполнен")
        check(any("--include" in call and "*_memory_structure.md" in call for call in calls), "чужие файлы работы с памятью забираются из AI Team")
        check(any("_memory_structure.md" in arg and call[:2] == ["fake-rclone", "copyto"] for call in calls for arg in call), "файл работы с памятью уходит в облачную папку AI Team")
        check(any("AI WorkStation/AI WorkStation Cloud/AI Memory" in arg for call in calls for arg in call), "используется правильный путь облака")
        structure = local / "Aiwm_work_structure.md"
        check(structure.is_file(), "создан файл структуры работы Aiwm_work_structure.md")
        structure_text = structure.read_text(encoding="utf-8") if structure.is_file() else ""
        check("агент: AIWM" in structure_text and "## Что умею" in structure_text and "## Чему учусь у других" in structure_text, "структура работы заполнена (кто я, что умею, как учусь)")
        check(any("AI Team" in arg for call in calls for arg in call), "структура уходит в отдельную облачную папку AI Team")
        check(any("--include" in call and "*_work_structure.md" in call for call in calls), "чужие структуры забираются из AI Team (--include *_work_structure.md)")

        # Режим совместного обучения выключен целиком (обе семьи).
        team_cfg = pathlib.Path(module.TEAM_CONFIG_PATH)
        team_cfg.parent.mkdir(parents=True, exist_ok=True)
        team_cfg.write_text(json.dumps({"teamLearning": "off", "memoryLearning": "off", "teamCloudPath": ""}), encoding="utf-8")
        check(module.read_team_settings()["teamLearning"] == "off", "настройка teamLearning читается из файла")
        check(module.read_team_settings()["memoryLearning"] == "off", "настройка memoryLearning читается из файла")
        check(module.team_learning_enabled() is False, "режим совместного обучения выключается настройкой")
        check(module.memory_learning_enabled() is False, "обучение работе с памятью выключается настройкой")
        calls.clear()
        module.subprocess.run = fake_run
        module.rclone_path = lambda: "fake-rclone"
        try:
            module.sync_once()
        finally:
            module.subprocess.run = original_run
            module.rclone_path = original_path
        check(sum(1 for call in calls if call[:2] == ["fake-rclone", "copyto"]) == 2,
              "режим выключен: структуры не выгружаются (только PHONE-LATEST и PHONE-HISTORY)")
        check(not any("--include" in call and "*_work_structure.md" in call for call in calls),
              "режим выключен: чужие структуры не забираются")
        check(not any("--include" in call and "*_memory_structure.md" in call for call in calls),
              "режим выключен: чужие файлы о работе с памятью не забираются")
        check(not any("_memory_structure.md" in arg and call[:2] == ["fake-rclone", "copyto"] for call in calls for arg in call),
              "режим выключен: файл о работе с памятью не выгружается")

        # Выключено только обучение работе с памятью: структуры работы продолжают обмениваться.
        team_cfg.write_text(json.dumps({"teamLearning": "on", "memoryLearning": "off", "teamCloudPath": ""}), encoding="utf-8")
        calls.clear()
        module.subprocess.run = fake_run
        module.rclone_path = lambda: "fake-rclone"
        try:
            module.sync_once()
        finally:
            module.subprocess.run = original_run
            module.rclone_path = original_path
        check(sum(1 for call in calls if call[:2] == ["fake-rclone", "copyto"]) == 3,
              "обучение работе с памятью выключено: выгружаются LATEST, HISTORY и структура работы")
        check(any("--include" in call and "*_work_structure.md" in call for call in calls),
              "обучение работе с памятью выключено: чужие структуры работы забираются")
        check(not any("--include" in call and "*_memory_structure.md" in call for call in calls),
              "обучение работе с памятью выключено: чужие файлы о работе с памятью не забираются")
        check(not any("_memory_structure.md" in arg and call[:2] == ["fake-rclone", "copyto"] for call in calls for arg in call),
              "обучение работе с памятью выключено: свой файл о работе с памятью не выгружается")
        # Свой путь к облаку в настройке.
        team_cfg.write_text(json.dumps({"teamLearning": "on", "teamCloudPath": "My Cloud/Shared"}), encoding="utf-8")
        check(module.team_remote_path() == "My Cloud/Shared/AI Team",
              "свой путь облачного хранилища в настройке меняет папку AI Team")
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
