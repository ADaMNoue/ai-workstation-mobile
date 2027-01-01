"""Изолированная проверка ключа AIWM1- и сохранения DeepSeek-ключа через API OpenCode.

Запуск: python tests/test_setup_key.py
Настоящий OpenCode и пользовательские данные не используются: тест поднимает
локальный fake OpenCode service и временный AIWM server с отдельным HOME.
"""

import base64
import importlib.util
import json
import os
import pathlib
import shutil
import socket
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


WORK = pathlib.Path(__file__).resolve().parent.parent
ROOT = WORK / ".test-setup"
PY = sys.executable
FAKE_SECRET = "sk-test-SETUP-KEY-0123456789abcdef"
PASSWORD = "test-opencode-service-password"


def free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


def wait_for(predicate, timeout=15, interval=0.2, what="condition"):
    deadline = time.time() + timeout
    last = None
    while time.time() < deadline:
        try:
            last = predicate()
            if last:
                return last
        except Exception as exc:
            last = exc
        time.sleep(interval)
    raise AssertionError(f"timeout waiting for {what}; last={last!r}")


class FakeState:
    credentials = []
    created = []
    model_calls = []


class FakeOpenCode(BaseHTTPRequestHandler):
    server_version = "FakeOpenCode/2.6.7"

    def log_message(self, fmt, *args):
        pass

    def _auth(self):
        expected = "Basic " + base64.b64encode(f"opencode:{PASSWORD}".encode()).decode()
        return self.headers.get("Authorization") == expected

    def _json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if not self._auth():
            return self._json(401, {"error": "unauthorized"})
        if self.path.startswith("/api/credential"):
            return self._json(200, {"data": FakeState.credentials})
        if self.path.startswith("/api/session"):
            return self._json(200, {"data": []})
        if self.path.startswith("/api/info"):
            return self._json(200, {"ok": True})
        return self._json(404, {"error": "not found"})

    def do_POST(self):
        if not self._auth():
            return self._json(401, {"error": "unauthorized"})
        length = int(self.headers.get("Content-Length", "0") or 0)
        raw = self.rfile.read(length) if length else b"{}"
        try:
            payload = json.loads(raw.decode("utf-8"))
        except Exception:
            return self._json(400, {"error": "bad json"})
        if self.path == "/api/credential":
            FakeState.created.append(payload)
            value = payload.get("value") or {}
            entry = {
                "id": "cred-test-1",
                "integrationID": payload.get("integrationID"),
                "label": payload.get("label"),
                "active": True,
                "value": {"type": value.get("type"), "key": value.get("key")},
            }
            FakeState.credentials.append(entry)
            return self._json(200, {"data": entry})
        if self.path.startswith("/api/session/") and self.path.endswith("/model"):
            FakeState.model_calls.append(payload)
            return self._json(200, {"ok": True})
        if self.path == "/api/location/reload":
            return self._json(204, {})
        return self._json(404, {"error": "not found"})


def check(condition, message):
    if not condition:
        raise AssertionError(message)
    print("  OK  " + message)


def read_token(home):
    token_file = home / ".cache" / "ai-workstation-mobile" / "token"
    return token_file.read_text(encoding="utf-8").strip()


def api(port, token, path, payload=None):
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8") if payload is not None else None
    headers = {"X-AIWS-Token": token, "Accept": "application/json"}
    if data is not None:
        headers["Content-Type"] = "application/json"
    request = urllib.request.Request(
        f"http://127.0.0.1:{port}{path}",
        data=data,
        headers=headers,
        method="POST" if data is not None else "GET",
    )
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            raw = response.read().decode("utf-8", "replace")
            try:
                return response.status, json.loads(raw) if raw else {}
            except Exception:
                return response.status, raw
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode("utf-8", "replace")
        try:
            return exc.code, json.loads(raw) if raw else {}
        except Exception:
            return exc.code, raw


def write_json(path, data):
    path = pathlib.Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def main():
    if ROOT.exists():
        shutil.rmtree(ROOT)
    home = ROOT / "home"
    (home / ".config" / "opencode").mkdir(parents=True)
    (home / ".local" / "state" / "opencode").mkdir(parents=True)
    service_path = home / ".local" / "state" / "opencode" / "service.json"
    service_config = home / ".config" / "opencode" / "service.json"
    write_json(service_path, {"url": "", "password": PASSWORD})
    write_json(service_config, {"url": "", "password": PASSWORD})
    write_json(home / ".config" / "opencode" / "opencode.json", {
        "$schema": "https://opencode.ai/config.json",
        "model": "opencode/old-model",
        "theme": "keep-me",
        "instructions": ["custom.md"],
    })

    service_port = free_port()
    fake_server = ThreadingHTTPServer(("127.0.0.1", service_port), FakeOpenCode)
    fake_thread = threading.Thread(target=fake_server.serve_forever, daemon=True)
    fake_thread.start()
    url = f"http://127.0.0.1:{service_port}"
    write_json(service_path, {"url": url, "password": PASSWORD})
    write_json(service_config, {"url": url, "password": PASSWORD})

    aiw_port = free_port()
    env = os.environ.copy()
    env.update({
        "HOME": str(home),
        "USERPROFILE": str(home),
        "OPENCODE_CHAT_PORT": str(aiw_port),
        "PYTHONIOENCODING": "utf-8",
        "PYTHONDONTWRITEBYTECODE": "1",
    })
    log_path = ROOT / "aiwm-server.log"
    log_file = open(log_path, "w", encoding="utf-8")
    proc = subprocess.Popen(
        [PY, str(WORK / "server.py")],
        cwd=str(WORK),
        env=env,
        stdout=log_file,
        stderr=subprocess.STDOUT,
    )
    try:
        token = wait_for(lambda: read_token(home) or None, what="AIWM server token")
        wait_for(
            lambda: api(aiw_port, token, "/ping")[0] == 200,
            what="AIWM server /ping",
        )

        spec = importlib.util.spec_from_file_location("make_setup_key", WORK / "tools" / "make_setup_key.py")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        setup_key = module.make_setup_key("deepseek", "deepseek-flash", "Test phone", "build")
        check(setup_key.startswith("AIWM1-"), "генератор создаёт ключ AIWM1-")

        status, payload = api(aiw_port, token, "/config/setup")
        check(status == 200 and payload.get("deepSeekKeyPresent") is False, "до настройки DeepSeek-ключа нет")

        status, payload = api(aiw_port, token, "/config/setup", {"key": setup_key})
        print("    setup response:", {k: payload.get(k) for k in ("ok", "model", "needsDeepSeekKey", "message")})
        check(status == 200 and payload.get("ok") is True, "ключ AIWM1- применён")
        check(payload.get("model") == "deepseek/deepseek-flash", "модель установлена deepseek/deepseek-flash")
        check(payload.get("needsDeepSeekKey") is True, "при отсутствии ключа DeepSeek запрошен ввод API-ключа")
        cfg = json.loads((home / ".config" / "opencode" / "opencode.json").read_text(encoding="utf-8"))
        check(cfg.get("model") == "deepseek/deepseek-flash", "opencode.json: модель обновлена")
        check(cfg.get("theme") == "keep-me", "opencode.json: остальные поля сохранены")
        instructions = cfg.get("instructions") or []
        check("custom.md" in instructions, "opencode.json: прежние instructions сохранены")
        check("~/AI Memory/MEMORY.md" in instructions, "opencode.json: добавлена инструкция памяти MEMORY.md")
        check("~/AI Memory/PHONE-LATEST.md" in instructions, "opencode.json: добавлена инструкция последних сообщений телефона")
        check("~/AI Memory/MINT-LATEST.md" in instructions, "opencode.json: добавлена инструкция последних сообщений Linux Mint")
        check("~/AI Memory/WORKLOG.md" in instructions, "opencode.json: добавлена инструкция WORKLOG.md (журнал и уроки AIW)")
        check("~/AI Memory/INDEX.md" in instructions, "opencode.json: добавлена инструкция INDEX.md (каталог блоков)")
        setup_record = json.loads((home / ".config" / "ai-workstation-mobile" / "setup.json").read_text(encoding="utf-8"))
        check(setup_record.get("modelRef") == "deepseek/deepseek-flash", "сохранён setup.json")
        check(FAKE_SECRET not in json.dumps(setup_record), "setup.json не содержит секретов")

        status, payload = api(aiw_port, token, "/config/deepseek-key", {"apiKey": FAKE_SECRET})
        print("    key response:", {k: payload.get(k) for k in ("ok", "message")})
        check(status == 200 and payload.get("ok") is True, "DeepSeek-ключ сохранён")
        check(FAKE_SECRET not in json.dumps(payload), "ответ не раскрывает API-ключ")
        check(len(FakeState.created) == 1, "fake OpenCode получил один POST /api/credential")
        sent = FakeState.created[0]
        check(sent.get("integrationID") == "deepseek", "credential: integrationID=deepseek")
        check(sent.get("value", {}).get("type") == "key", "credential: value.type=key")
        check(sent.get("value", {}).get("key") == FAKE_SECRET, "credential: передан введённый ключ")
        check(sent.get("activate") is True, "credential: новый ключ активирован")
        check(FAKE_SECRET not in (home / ".config" / "opencode" / "opencode.json").read_text(encoding="utf-8"), "API-ключ не записан в opencode.json")

        status, payload = api(aiw_port, token, "/config/setup")
        check(payload.get("deepSeekKeyPresent") is True, "после сохранения OpenCode видит DeepSeek-ключ")
        status, payload = api(aiw_port, token, "/config/setup", {"key": setup_key})
        check(status == 200 and "уже настроен" in payload.get("message", ""), "повторное применение ключа идемпотентно")
        check(len(FakeState.created) == 1, "повторное применение не создаёт второй DeepSeek-ключ")

        before_model = json.loads((home / ".config" / "opencode" / "opencode.json").read_text(encoding="utf-8")).get("model")
        status, payload = api(aiw_port, token, "/config/setup", {"key": "garbage"})
        check(status == 400 and payload.get("ok") is False, "некорректный ключ отклонён")
        status, payload = api(aiw_port, token, "/config/deepseek-key", {"apiKey": "short"})
        check(status == 400 and len(FakeState.created) == 1, "некорректный DeepSeek-ключ отклонён без вызова OpenCode")
        after_model = json.loads((home / ".config" / "opencode" / "opencode.json").read_text(encoding="utf-8")).get("model")
        check(before_model == after_model, "после ошибок конфигурация не изменилась")
        print("\nALL SETUP KEY TESTS PASSED")
        return 0
    finally:
        try:
            proc.terminate()
            proc.wait(timeout=5)
        except Exception:
            try:
                proc.kill()
            except Exception:
                pass
        try:
            log_file.close()
        except Exception:
            pass
        fake_server.shutdown()
        fake_server.server_close()
        shutil.rmtree(ROOT, ignore_errors=True)


if __name__ == "__main__":
    try:
        code = main()
    except Exception as exc:
        print("\nTEST FAILED:", repr(exc))
        try:
            log_path = ROOT / "aiwm-server.log"
            if log_path.exists():
                print("server log tail:\n" + "\n".join(log_path.read_text(encoding="utf-8", errors="replace").splitlines()[-30:]))
        except Exception:
            pass
        code = 1
    sys.exit(code)
