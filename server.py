#!/usr/bin/env python3
# Local web server for the AI WorkStation Mobile app.
# Serves the static UI on 127.0.0.1 and proxies /api/* to the running OpenCode
# service (adding the Basic auth header from ~/.config/opencode/service.json),
# including its SSE event stream.
import base64
import datetime
import hashlib
import hmac
import http.client
import json
import mimetypes
import os
import re
import secrets
import shutil
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
HOME = os.path.expanduser("~")


def find_opencode_bin():
    env_bin = os.environ.get("OPENCODE_BIN", "").strip()
    if env_bin:
        return env_bin
    local_bin = os.path.join(HOME, ".opencode", "bin", "opencode")
    if os.path.isfile(local_bin) and os.access(local_bin, os.X_OK):
        return local_bin
    return shutil.which("opencode") or local_bin


OPENCODE_BIN = find_opencode_bin()
SERVICE_CONFIG = os.path.join(HOME, ".config", "opencode", "service.json")
PORT = int(os.environ.get("OPENCODE_CHAT_PORT", "8741"))
TOKEN_DIR = os.path.join(HOME, ".cache", "ai-workstation-mobile")
TOKEN_FILE = os.path.join(TOKEN_DIR, "token")
AUTH_TOKEN = ""
SETUP_CONFIG_PATH = os.path.join(HOME, ".config", "ai-workstation-mobile", "setup.json")
# Режим совместного обучения структуре работы: включён/выключен и свой путь к облаку.
# Тот же файл читает tools/sync_memory.py (обмен структурами работы в облачной папке AI Team).
TEAM_CONFIG_PATH = os.path.join(
    os.environ.get("XDG_CONFIG_HOME") or os.path.join(HOME, ".config"),
    "ai-workstation",
    "team.json",
)
SETUP_KEY_PREFIX = "AIWM1-"
# Общая память AI WorkStation (файлы попадают в instructions OpenCode):
#   MEMORY.md — ядро; INDEX.md — каталог малых блоков (blocks/*.md читать по требованию);
#   WORKLOG.md — подробный журнал работы AIW и его уроки (полностью — WORKLOG.jsonl);
#   TEAM.md — сводка структур работы всех агентов (AIW и других устройств, обменивающихся через AI Team): кто что умеет, как работает;
#   MEMORY_TEAM.md — как агенты работают с памятью и оптимизируют её (учиться друг у друга);
#   JOURNAL.md, *-LATEST.md — журнал и последние сообщения; DIAGNOSTICS.md — протокол «отправь краш».
MEMORY_INSTRUCTIONS = (
    "~/AI Memory/MEMORY.md",
    "~/AI Memory/JOURNAL.md",
    "~/AI Memory/DSH-LATEST.md",
    "~/AI Memory/AIW-LATEST.md",
    "~/AI Memory/PHONE-LATEST.md",
    "~/AI Memory/MINT-LATEST.md",
    "~/AI Memory/DIAGNOSTICS.md",
    "~/AI Memory/INDEX.md",
    "~/AI Memory/WORKLOG.md",
    "~/AI Memory/TEAM.md",
    "~/AI Memory/MEMORY_TEAM.md",
)


def create_auth_token():
    global AUTH_TOKEN
    AUTH_TOKEN = secrets.token_urlsafe(32)
    try:
        os.makedirs(TOKEN_DIR, exist_ok=True)
        tmp = TOKEN_FILE + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            f.write(AUTH_TOKEN)
        os.chmod(tmp, 0o600)
        os.replace(tmp, TOKEN_FILE)
    except Exception as exc:
        print(f"cannot write token file: {exc}", file=sys.stderr)
    return AUTH_TOKEN

_service_url = os.environ.get("OPENCODE_SERVICE_URL")
_service_url_ts = 0
_service_password = ""
_ensure_lock = threading.Lock()
_last_ensure = 0.0


def read_service_state():
    global _service_password
    url = ""
    password = ""
    paths = (
        os.path.join(HOME, ".local", "state", "opencode", "service.json"),
        os.path.join(HOME, ".config", "opencode", "service.json"),
    )
    for path in paths:
        try:
            with open(path, "r", encoding="utf-8") as f:
                raw = json.load(f) or {}
        except Exception:
            continue
        if not url:
            u = raw.get("url") or ""
            if not u:
                urls = raw.get("urls")
                if isinstance(urls, list) and urls:
                    u = urls[0]
            if isinstance(u, str) and u.startswith("http"):
                url = u.rstrip("/")
        if not password:
            p = raw.get("password") or ""
            if isinstance(p, str):
                password = p
    if password:
        _service_password = password
    return url, password


def ensure_opencode_service(force=False):
    global _service_url, _service_url_ts, _last_ensure
    with _ensure_lock:
        now = time.time()
        if not force and now - _last_ensure < 15:
            return get_service_url()
        _last_ensure = now
        try:
            subprocess.run(
                [OPENCODE_BIN, "service", "start"],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                timeout=20,
            )
        except Exception as exc:
            print(f"opencode service start failed: {exc}", file=sys.stderr)
        _service_url = None
        _service_url_ts = 0
        for _ in range(24):
            url = get_service_url(force=True)
            if url:
                return url
            time.sleep(0.25)
        return get_service_url(force=True)


MIME = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".ico": "image/x-icon",
    ".json": "application/json; charset=utf-8",
}


def get_service_url(force=False):
    global _service_url, _service_url_ts
    if _service_url and not force and time.time() - _service_url_ts < 20:
        return _service_url
    state_url, _ = read_service_state()
    if state_url:
        _service_url = state_url
        _service_url_ts = time.time()
        return _service_url
    try:
        out = subprocess.check_output(
            [OPENCODE_BIN, "service", "status"],
            text=True,
            timeout=8,
            stderr=subprocess.DEVNULL,
        ).strip()
        for line in out.splitlines():
            line = line.strip()
            if line.startswith("http://") or line.startswith("https://"):
                _service_url = line.rstrip("/")
                _service_url_ts = time.time()
                return _service_url
    except Exception as exc:
        print(f"service status failed: {exc}", file=sys.stderr)
    return _service_url


DEFAULT_CITY = "Москва"
DEFAULT_LAT, DEFAULT_LON = 56.85733, 60.61529
_widget_cache = {}
_limits_cache = {"stats": None, "balances": None, "activeModel": None, "models": None}
_pr_cache = {"data": None, "ts": 0.0}
_cache_lock = threading.Lock()


def _fetch_text(url, timeout=12):
    req = urllib.request.Request(url, headers={"User-Agent": "AIWorkStationMobile/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8")


def cached_fetch(key, url, ttl):
    now = time.time()
    with _cache_lock:
        hit = _widget_cache.get(key)
        if hit and hit[0] > now:
            return hit[1]
    data = json.loads(_fetch_text(url))
    with _cache_lock:
        _widget_cache[key] = (now + ttl, data)
    return data


def get_auth_header():
    try:
        password = ""
        try:
            with open(SERVICE_CONFIG, "r", encoding="utf-8") as f:
                password = (json.load(f) or {}).get("password") or ""
        except Exception:
            password = ""
        if not password:
            _, password = read_service_state()
        if not password:
            password = _service_password
        if not password:
            raise ValueError("no service password")
        token = base64.b64encode(f"opencode:{password}".encode()).decode()
        return "Basic " + token
    except Exception as exc:
        print(f"cannot read service password: {exc}", file=sys.stderr)
        return None


def opencode_api_request(method, path, payload=None, timeout=8):
    url = get_service_url(force=True)
    auth = get_auth_header()
    if not url or not auth:
        return None
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Authorization": auth, "Accept": "application/json"}
    if data is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url + path, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
        return json.loads(raw) if raw.strip() else {}
    except Exception as exc:
        print(f"opencode api {method} {path} failed: {exc}", file=sys.stderr)
        return None


def opencode_api_json(path, timeout=8):
    return opencode_api_request("GET", path, timeout=timeout)


def _b64url_decode(text):
    padding = "=" * (-len(text) % 4)
    return base64.urlsafe_b64decode(text + padding)


def decode_setup_key(token):
    """Разбирает переносимый ключ первичной настройки AIWM1-... без секретов."""
    value = re.sub(r"\s+", "", str(token or ""))
    if not value.startswith(SETUP_KEY_PREFIX):
        raise ValueError("Ключ должен начинаться с AIWM1-")
    payload = value[len(SETUP_KEY_PREFIX):]
    if not payload or len(payload) > 12000:
        raise ValueError("Некорректная длина ключа")
    try:
        raw = _b64url_decode(payload)
        data = json.loads(raw.decode("utf-8"))
    except Exception as exc:
        raise ValueError("Ключ повреждён: " + str(exc)) from exc
    if not isinstance(data, dict) or data.get("type") != "aiwm-setup":
        raise ValueError("Это не ключ настройки AIWM")
    if data.get("v") != 1:
        raise ValueError("Неподдерживаемая версия ключа")
    if str(data.get("backend") or "opencode") != "opencode":
        raise ValueError("Поддерживается только OpenCode")
    provider = str(data.get("provider") or "").strip()
    model = str(data.get("model") or "").strip()
    if not provider or not model:
        raise ValueError("В ключе не указаны provider и model")
    if "/" in model:
        provider_from_model, model = model.split("/", 1)
        if provider and provider_from_model != provider:
            raise ValueError("provider и model в ключе противоречат друг другу")
        provider = provider_from_model
    if not re.fullmatch(r"[A-Za-z0-9._-]{1,80}", provider):
        raise ValueError("Некорректный provider")
    if not re.fullmatch(r"[A-Za-z0-9._:/@+-]{1,160}", model):
        raise ValueError("Некорректная модель")
    agent = str(data.get("agent") or "build").strip()
    if not re.fullmatch(r"[A-Za-z0-9._-]{1,80}", agent):
        agent = "build"
    return {
        "provider": provider,
        "model": model,
        "modelRef": provider + "/" + model,
        "agent": agent,
        "label": str(data.get("label") or "AIWM")[:80],
    }


def write_opencode_model(provider, model):
    """Обновляет model в opencode.json, сохраняя остальные поля конфигурации."""
    cfg_path = os.path.join(HOME, ".config", "opencode", "opencode.json")
    cfg = {}
    if os.path.exists(cfg_path):
        try:
            with open(cfg_path, "r", encoding="utf-8") as f:
                cfg = json.load(f)
            if not isinstance(cfg, dict):
                raise ValueError("config root is not an object")
        except Exception:
            raise ValueError("Cannot parse opencode.json; the file was left unchanged")
    model_ref = model if "/" in model else f"{provider}/{model}"
    cfg["$schema"] = "https://opencode.ai/config.json"
    cfg["model"] = model_ref
    instructions = cfg.get("instructions")
    if not isinstance(instructions, list):
        instructions = []
    for entry in MEMORY_INSTRUCTIONS:
        if entry not in instructions:
            instructions.append(entry)
    cfg["instructions"] = instructions
    os.makedirs(os.path.dirname(cfg_path), exist_ok=True)
    tmp = cfg_path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(cfg, f, ensure_ascii=False, indent=2)
        f.write("\n")
    try:
        os.chmod(tmp, 0o600)
    except Exception:
        pass
    os.replace(tmp, cfg_path)
    return model_ref


def apply_model_config(provider, model):
    """Пишет модель в opencode.json и переключает на неё последнюю активную сессию."""
    model_ref = write_opencode_model(provider, model)
    if "/" in model_ref:
        sel_provider, sel_model = model_ref.split("/", 1)
    else:
        sel_provider, sel_model = provider, model
    try:
        sessions = opencode_api_json("/api/session?limit=100") or {}
        data = sessions.get("data") if isinstance(sessions, dict) else sessions
        sid = None
        if isinstance(data, list):
            roots = [
                s for s in data
                if isinstance(s, dict)
                and (s.get("location") or {}).get("directory") == HOME
                and s.get("outcome") != "failed"
                and (s.get("time") or {}).get("idle") is not None
            ]
            roots.sort(key=lambda s: (s.get("time") or {}).get("updated") or 0)
            if roots:
                sid = roots[-1].get("id")
        if sid:
            opencode_api_request(
                "POST",
                f"/api/session/{urllib.parse.quote(str(sid), safe='')}/model",
                {"model": {"providerID": sel_provider, "id": sel_model}},
            )
    except Exception as exc:
        print(f"cannot update active session model: {exc}", file=sys.stderr)
    return model_ref


def deepseek_credential_state():
    """True — ключ DeepSeek есть в OpenCode, False — нет, None — проверить не удалось."""
    creds = opencode_api_json("/api/credential", timeout=10)
    if not isinstance(creds, dict):
        return None
    items = creds.get("data")
    if not isinstance(items, list):
        return None
    for entry in items:
        if not isinstance(entry, dict) or entry.get("integrationID") != "deepseek":
            continue
        value = entry.get("value") if isinstance(entry.get("value"), dict) else {}
        if value.get("type") == "key" and str(value.get("key") or "").strip():
            return True
    return False


def create_deepseek_credential(api_key, label="AIWM DeepSeek"):
    """Создаёт ключ DeepSeek в OpenCode через POST /api/credential (v2.6.7+)."""
    key = str(api_key or "").strip()
    if len(key) < 16 or len(key) > 300 or any(ch.isspace() for ch in key):
        raise ValueError("Некорректный DeepSeek API-ключ")
    if not get_service_url(force=True):
        ensure_opencode_service(force=True)
    if not get_service_url(force=True):
        raise RuntimeError("Сервис OpenCode не запущен")
    result = opencode_api_request(
        "POST",
        "/api/credential",
        {
            "integrationID": "deepseek",
            "value": {"type": "key", "key": key},
            "label": str(label or "AIWM DeepSeek")[:80],
            "activate": True,
        },
        timeout=15,
    )
    if result is None:
        raise RuntimeError("OpenCode не принял DeepSeek-ключ")
    if isinstance(result, dict) and result.get("error"):
        raise RuntimeError(str(result.get("error"))[:300])
    if deepseek_credential_state() is not True:
        raise RuntimeError("OpenCode сохранил ответ, но DeepSeek-ключ не найден в списке")
    return True


def read_setup_record():
    try:
        with open(SETUP_CONFIG_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def write_setup_record(record):
    try:
        os.makedirs(os.path.dirname(SETUP_CONFIG_PATH), exist_ok=True)
        tmp = SETUP_CONFIG_PATH + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(record, f, ensure_ascii=False, indent=2)
            f.write("\n")
        try:
            os.chmod(tmp, 0o600)
        except Exception:
            pass
        os.replace(tmp, SETUP_CONFIG_PATH)
    except Exception as exc:
        print(f"cannot write setup record: {exc}", file=sys.stderr)


def read_team_settings():
    """Режим совместного обучения структуре работы. Без файла — включён, путь по умолчанию."""
    data = {}
    try:
        with open(TEAM_CONFIG_PATH, "r", encoding="utf-8") as f:
            loaded = json.load(f)
        if isinstance(loaded, dict):
            data = loaded
    except Exception:
        data = {}
    learning = str(data.get("teamLearning") or "on").strip().lower()
    guide_learning = str(data.get("memoryLearning") or "on").strip().lower()
    path = str(data.get("teamCloudPath") or "").strip().strip("/")
    return {
        "teamLearning": "off" if learning == "off" else "on",
        "memoryLearning": "off" if guide_learning == "off" else "on",
        "teamCloudPath": path,
    }


def write_team_settings(settings):
    record = {
        "teamLearning": "off" if str(settings.get("teamLearning") or "on").strip().lower() == "off" else "on",
        "memoryLearning": "off" if str(settings.get("memoryLearning") or "on").strip().lower() == "off" else "on",
        "teamCloudPath": str(settings.get("teamCloudPath") or "").strip().strip("/")[:500],
    }
    try:
        os.makedirs(os.path.dirname(TEAM_CONFIG_PATH), exist_ok=True)
        tmp = TEAM_CONFIG_PATH + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(record, f, ensure_ascii=False, indent=2)
            f.write("\n")
        os.replace(tmp, TEAM_CONFIG_PATH)
    except Exception as exc:
        print(f"cannot write team settings: {exc}", file=sys.stderr)
        raise
    return record


_cbr_cache = {"rates": None, "ts": 0.0}


def get_cbr_rates():
    now = time.time()
    cached = _cbr_cache.get("rates")
    if cached and now - _cbr_cache.get("ts", 0) < 3600:
        return cached
    try:
        req = urllib.request.Request(
            "https://www.cbr-xml-daily.ru/daily_json.js",
            headers={"Accept": "application/json", "User-Agent": "AIWorkStationMobile/1.0"},
        )
        with urllib.request.urlopen(req, timeout=8) as resp:
            raw = json.loads(resp.read().decode("utf-8", errors="replace"))
        valute = raw.get("Valute") or {}
        rates = {}
        for code in ("CNY", "USD", "EUR", "JPY"):
            item = valute.get(code) or {}
            value = float(item.get("Value"))
            nominal = float(item.get("Nominal") or 1) or 1.0
            rate = value / nominal
            if rate > 0:
                rates[code] = rate
        if rates:
            _cbr_cache["rates"] = rates
            _cbr_cache["ts"] = now
            return rates
    except Exception as exc:
        print(f"cbr rates failed: {exc}", file=sys.stderr)
    return cached or {}


def get_cny_rub_rate():
    return get_cbr_rates().get("CNY")


def get_usd_rub_rate():
    return get_cbr_rates().get("USD")


def read_github_token():
    path = os.path.join(HOME, ".git-credentials")
    try:
        with open(path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line or "github.com" not in line:
                    continue
                try:
                    parsed = urllib.parse.urlsplit(line)
                    user = urllib.parse.unquote(parsed.username or "")
                    password = urllib.parse.unquote(parsed.password or "")
                except Exception:
                    continue
                candidates = [password, user]
                for token in candidates:
                    if token and (token.startswith(("ghp_", "Ghp_", "github_pat_", "gho_", "ghu_", "ghs_")) or len(token) > 20):
                        if token.startswith("Ghp_"):
                            token = "ghp_" + token[4:]
                        return token.strip()
    except Exception:
        pass
    return ""


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "AIWorkStationMobile/1.0"

    def log_message(self, fmt, *args):
        if os.environ.get("OPENCODE_CHAT_DEBUG"):
            super().log_message(fmt, *args)

    def _authorized(self, parsed):
        values = [self.headers.get("X-AIWS-Token", "")]
        cookie = self.headers.get("Cookie", "")
        for part in cookie.split(";"):
            part = part.strip()
            if part.startswith("aiws_token="):
                values.append(part[len("aiws_token="):])
        qs = urllib.parse.parse_qs(parsed.query)
        values.extend(qs.get("token", []))
        for val in values:
            if val and AUTH_TOKEN and hmac.compare_digest(val, AUTH_TOKEN):
                if qs.get("token") and val in qs.get("token", []):
                    self._set_auth_cookie = True
                return True
        return False

    def _send(self, status, body=b"", content_type="application/json; charset=utf-8", close=False):
        if isinstance(body, str):
            body = body.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if getattr(self, "_set_auth_cookie", False):
            self.send_header("Set-Cookie", f"aiws_token={AUTH_TOKEN}; Path=/; HttpOnly; SameSite=Strict")
            self._set_auth_cookie = False
        if close:
            self.send_header("Connection", "close")
            self.close_connection = True
        self.end_headers()
        try:
            self.wfile.write(body)
        except BrokenPipeError:
            pass

    def _static(self, path):
        if path in ("/", ""):
            name = "index.html"
        else:
            name = os.path.basename(path)
        full = os.path.join(BASE_DIR, name)
        if not os.path.isfile(full) or not os.path.abspath(full).startswith(BASE_DIR):
            return self._send(404, b"Not found", "text/plain; charset=utf-8")
        ext = os.path.splitext(name)[1].lower()
        with open(full, "rb") as f:
            self._send(200, f.read(), MIME.get(ext, "application/octet-stream"))

    def _proxy_api(self, method):
        parsed = urllib.parse.urlsplit(self.path)
        target = parsed.path
        if parsed.query:
            target += "?" + parsed.query
        length = int(self.headers.get("Content-Length", "0") or 0)
        body = self.rfile.read(length) if length else None
        is_sse = "/api/event" in parsed.path

        for attempt in range(2):
            url = get_service_url(force=(attempt == 1))
            auth = get_auth_header()
            if not url or not auth:
                if attempt == 0:
                    url = ensure_opencode_service(force=True)
                    auth = get_auth_header()
                if not url or not auth:
                    return self._send(
                        502,
                        json.dumps({"error": "OpenCode service is not running. Start it with: opencode service start"}),
                    )
            u = urllib.parse.urlsplit(url)
            host, port = u.hostname, u.port or (443 if u.scheme == "https" else 80)
            headers = {"Authorization": auth, "Accept": "text/event-stream" if is_sse else "application/json"}
            if self.headers.get("Content-Type"):
                headers["Content-Type"] = self.headers["Content-Type"]
            conn = (http.client.HTTPSConnection(host, port, timeout=None if is_sse else 60)
                    if u.scheme == "https" else
                    http.client.HTTPConnection(host, port, timeout=None if is_sse else 60))
            try:
                conn.request(method, target, body=body, headers=headers)
                resp = conn.getresponse()
                if is_sse:
                    self.send_response(resp.status)
                    self.send_header("Content-Type", "text/event-stream; charset=utf-8")
                    self.send_header("Cache-Control", "no-cache, no-transform")
                    self.send_header("Connection", "close")
                    self.end_headers()
                    self.close_connection = True
                    try:
                        while True:
                            # read1 returns as soon as one chunk of an SSE stream arrives
                            chunk = resp.read1(4096)
                            if not chunk:
                                break
                            self.wfile.write(chunk)
                            self.wfile.flush()
                    except (BrokenPipeError, ConnectionResetError, OSError):
                        pass
                    finally:
                        conn.close()
                    return None
                data = resp.read()
                status = resp.status
                ctype = resp.getheader("Content-Type", "application/json")
                conn.close()
                return self._send(status, data, ctype)
            except (http.client.HTTPException, OSError) as e:
                conn.close()
                if attempt == 0:
                    # Service may have exited: start it again and retry once.
                    ensure_opencode_service(force=True)
                    continue
                return self._send(502, json.dumps({"error": f"OpenCode service unavailable: {e}"}))
        return self._send(502, json.dumps({"error": "OpenCode service unavailable"}))

    def _widget_limits(self):
        providers_resp = opencode_api_json("/api/provider") or {}
        providers = {}
        if isinstance(providers_resp, dict):
            for p in providers_resp.get("data") or []:
                if isinstance(p, dict) and p.get("id"):
                    providers[p["id"]] = "OpenCode" if p["id"] == "opencode" else (p.get("name") or p["id"])

        models_resp = opencode_api_json("/api/model") or {}
        raw_models = models_resp.get("data") if isinstance(models_resp, dict) else []
        if not isinstance(raw_models, list):
            raw_models = []
        models = []
        for m in raw_models:
            if not isinstance(m, dict):
                continue
            if m.get("status") not in (None, "active") or m.get("enabled") is False:
                continue
            mid = m.get("modelID") or m.get("id")
            pid = m.get("providerID") or m.get("provider") or ""
            if not mid or not pid:
                continue
            costs = m.get("cost") if isinstance(m.get("cost"), list) else []
            free = bool(costs) and all(
                isinstance(c, dict) and c.get("input") == 0 and c.get("output") == 0
                for c in costs
            )
            models.append({
                "id": m.get("id") or mid,
                "modelID": mid,
                "providerID": pid,
                "provider": providers.get(pid, pid),
                "name": m.get("name") or mid,
                "free": free,
                "limit": m.get("limit") if isinstance(m.get("limit"), dict) else None,
            })
        models.sort(key=lambda x: (0 if x["providerID"] == "opencode" and x["free"] else 1, x["providerID"], (x["name"] or "").lower()))

        active = None
        default_resp = opencode_api_json("/api/model/default") or {}
        raw_active = default_resp.get("data") if isinstance(default_resp, dict) else None
        if isinstance(raw_active, dict):
            pid = raw_active.get("providerID") or (raw_active.get("model") or {}).get("providerID") or ""
            mid = raw_active.get("modelID") or raw_active.get("id") or raw_active.get("model") or ""
            if isinstance(mid, dict):
                mid = mid.get("modelID") or mid.get("id") or mid.get("model") or ""
            if pid and mid:
                found = next((x for x in models if x["modelID"] == mid and x["providerID"] == pid), None)
                active = dict(found) if found else {
                    "id": mid, "modelID": mid, "providerID": pid,
                    "provider": providers.get(pid, pid),
                    "name": raw_active.get("name") or mid,
                    "free": False,
                }
        if not active:
            cfg_resp = opencode_api_json("/api/config") or []
            if isinstance(cfg_resp, list):
                for doc in cfg_resp:
                    if not isinstance(doc, dict):
                        continue
                    info = doc.get("info") if isinstance(doc.get("info"), dict) else {}
                    m = info.get("model") if isinstance(info.get("model"), (dict, str)) else doc.get("model")
                    pid, mid = "", ""
                    if isinstance(m, str) and "/" in m:
                        pid, mid = m.split("/", 1)
                    elif isinstance(m, dict):
                        pid = m.get("providerID") or m.get("provider") or ""
                        mid = m.get("modelID") or m.get("model") or m.get("id") or ""
                    if pid and mid:
                        found = next((x for x in models if x["modelID"] == mid and x["providerID"] == pid), None)
                        active = dict(found) if found else {
                            "id": mid, "modelID": mid, "providerID": pid,
                            "provider": providers.get(pid, pid), "name": mid, "free": False,
                        }
                        break

        stats_raw = opencode_api_json("/api/experimental/session/stats?tools=none") or {}
        s = stats_raw.get("data") if isinstance(stats_raw, dict) else None
        stats = None
        if isinstance(s, dict):
            tok = s.get("tokens") if isinstance(s.get("tokens"), dict) else {}
            cache = tok.get("cache") if isinstance(tok.get("cache"), dict) else {}
            rng = s.get("range") if isinstance(s.get("range"), dict) else {}
            cost_raw = s.get("cost")
            usd_rate = None
            try:
                usd_rate = get_usd_rub_rate()
            except Exception:
                usd_rate = None
            cost_rate = round(usd_rate, 4) if usd_rate else None
            def conv_cost(value):
                if value is None:
                    return None
                try:
                    return round(float(value) * usd_rate, 2) if usd_rate else float(value)
                except Exception:
                    return None
            cost_rub = conv_cost(cost_raw)
            # Daily / weekly spend from OpenCode stats for the current local day and last 7 days.
            cost_day_raw = cost_week_raw = None
            try:
                now_dt = datetime.datetime.now()
                day_start = now_dt.replace(hour=0, minute=0, second=0, microsecond=0)
                week_start = day_start - datetime.timedelta(days=6)
                from_day = int(day_start.timestamp() * 1000)
                from_week = int(week_start.timestamp() * 1000)
                to_ms = int(now_dt.timestamp() * 1000)
                for key, frm in (("day", from_day), ("week", from_week)):
                    resp = opencode_api_json(
                        f"/api/experimental/session/stats?tools=none&from={frm}&to={to_ms}"
                    ) or {}
                    d = resp.get("data") if isinstance(resp, dict) else None
                    if isinstance(d, dict) and d.get("cost") is not None:
                        if key == "day":
                            cost_day_raw = d.get("cost")
                        else:
                            cost_week_raw = d.get("cost")
            except Exception as exc:
                print(f"stats day/week failed: {exc}", file=sys.stderr)
            stats = {
                "cost": cost_rub,
                "cost_original": cost_raw,
                "cost_original_currency": "USD",
                "cost_rate": cost_rate,
                "currency": "RUB" if cost_rate else "USD",
                "cost_day": conv_cost(cost_day_raw),
                "cost_week": conv_cost(cost_week_raw),
                "cost_day_original": cost_day_raw,
                "cost_week_original": cost_week_raw,
                "cost_day_original_currency": "USD",
                "cost_week_original_currency": "USD",
                "sessions": s.get("sessions"),
                "prompts": s.get("prompts"),
                "steps": s.get("steps"),
                "tokens": {
                    "input": tok.get("input") or 0,
                    "output": tok.get("output") or 0,
                    "reasoning": tok.get("reasoning") or 0,
                    "cache_read": cache.get("read") or 0,
                },
                "from": rng.get("from"),
                "to": rng.get("to"),
            }

        balances = []
        creds = opencode_api_json("/api/credential") or {}
        cred_list = creds.get("data") if isinstance(creds, dict) else None
        if isinstance(cred_list, list):
            for c in cred_list:
                if not isinstance(c, dict) or c.get("integrationID") != "deepseek":
                    continue
                val = c.get("value") if isinstance(c.get("value"), dict) else {}
                key = val.get("key") if val.get("type") == "key" else None
                if not key:
                    continue
                req = urllib.request.Request(
                    "https://api.deepseek.com/user/balance",
                    headers={"Authorization": "Bearer " + key, "Accept": "application/json", "User-Agent": "AIWorkStationMobile/1.0"},
                )
                try:
                    with urllib.request.urlopen(req, timeout=8) as resp:
                        b = json.loads(resp.read().decode("utf-8", errors="replace"))
                    infos = b.get("balance_infos") or []
                    info = next((x for x in infos if x.get("currency") == "CNY"), infos[0] if infos else None)
                    if info:
                        cur = info.get("currency") or "CNY"
                        total_raw = info.get("total_balance")
                        try:
                            original_total = float(total_raw)
                        except Exception:
                            original_total = total_raw
                        entry = {
                            "provider": "deepseek",
                            "label": c.get("label") or providers.get("deepseek") or "DeepSeek",
                            "currency": cur,
                            "total": total_raw,
                            "original_currency": cur,
                            "original_total": original_total,
                            "available": bool(b.get("is_available")),
                        }
                        if cur == "CNY":
                            rate = get_cny_rub_rate()
                            try:
                                if rate:
                                    entry["total_original"] = total_raw
                                    entry["rate"] = round(rate, 4)
                                    entry["total"] = round(float(total_raw) * rate, 2)
                                    entry["currency"] = "RUB"
                            except Exception:
                                pass
                        balances.append(entry)
                except Exception as exc:
                    print(f"deepseek balance failed: {exc}", file=sys.stderr)
                break

        with _cache_lock:
            if stats is not None:
                _limits_cache["stats"] = stats
            elif _limits_cache.get("stats") is not None:
                stats = _limits_cache["stats"]
            if balances:
                _limits_cache["balances"] = balances
            elif _limits_cache.get("balances"):
                balances = _limits_cache["balances"]
            if active is not None:
                _limits_cache["activeModel"] = dict(active)
            elif _limits_cache.get("activeModel") is not None:
                active = dict(_limits_cache["activeModel"])
            if models:
                _limits_cache["models"] = list(models)
            elif _limits_cache.get("models"):
                models = list(_limits_cache["models"])
        rates = {"RUB": 1.0}
        try:
            for code, value in (get_cbr_rates() or {}).items():
                if code and value:
                    rates[code] = round(float(value), 6)
        except Exception:
            pass
        return self._send(200, json.dumps({
            "ok": True,
            "activeModel": active,
            "models": models,
            "stats": stats,
            "balances": balances,
            "rates": rates,
        }, ensure_ascii=False))

    def _widget_weather(self, query):
        params = urllib.parse.parse_qs(query)
        city = (params.get("city") or [DEFAULT_CITY])[0].strip()[:80] or DEFAULT_CITY
        lat, lon, label = DEFAULT_LAT, DEFAULT_LON, DEFAULT_CITY
        if city.upper() != DEFAULT_CITY.upper():
            geo_url = "https://geocoding-api.open-meteo.com/v1/search?" + urllib.parse.urlencode(
                {"name": city, "count": 1, "language": "ru", "format": "json"})
            try:
                geo = cached_fetch("geo-" + city.lower(), geo_url, 3600)
                res = (geo.get("results") or [None])[0]
                if res:
                    lat, lon, label = res["latitude"], res["longitude"], res["name"]
            except Exception:
                pass
        url = "https://api.open-meteo.com/v1/forecast?" + urllib.parse.urlencode({
            "latitude": lat, "longitude": lon,
            "current": "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m",
            "daily": "weather_code,temperature_2m_max,temperature_2m_min",
            "timezone": "auto", "forecast_days": 10,
        })
        try:
            data = cached_fetch("weather-v2-" + f"{lat:.3f},{lon:.3f}", url, 900)
            return self._send(200, json.dumps(
                {"city": label, "current": data.get("current", {}), "daily": data.get("daily", {})}, ensure_ascii=False))
        except Exception as exc:
            return self._send(502, json.dumps({"error": str(exc)}))

    def _widget_lunc(self, query=""):
        params = urllib.parse.parse_qs(query)
        symbol = (params.get("symbol") or ["LUNCUSDT"])[0].strip().upper()
        interval = (params.get("interval") or ["1h"])[0].strip()
        # allow only simple binance-like symbols
        if not symbol or not all(c.isalnum() for c in symbol) or len(symbol) > 20:
            symbol = "LUNCUSDT"
        allowed = {"1m", "1h", "1d", "1M"}
        if interval not in allowed:
            interval = "1h"
        url = "https://api.binance.com/api/v3/klines?" + urllib.parse.urlencode({
            "symbol": symbol, "interval": interval, "limit": 72,
        })
        try:
            ttl = 10 if interval == "1m" else 30
            raw = cached_fetch(f"klines-{symbol}-{interval}", url, ttl)
            if isinstance(raw, dict) and raw.get("code"):
                return self._send(502, json.dumps({"error": raw.get("msg", "Binance error"), "symbol": symbol, "interval": interval}))
            return self._send(200, json.dumps(
                {"symbol": symbol, "interval": interval, "candles": raw}))
        except Exception as exc:
            return self._send(502, json.dumps({"error": str(exc), "symbol": symbol, "interval": interval}))

    def _widget_pr(self, query=""):
        now = time.time()
        params = urllib.parse.parse_qs(query)
        force = (params.get("force") or [""])[0] == "1"
        if not force:
            with _cache_lock:
                hit = _pr_cache.get("data")
                if hit is not None and now - _pr_cache.get("ts", 0) < 60:
                    return self._send(200, json.dumps(hit, ensure_ascii=False))
        token = read_github_token()
        if not token:
            return self._send(200, json.dumps({"ok": False, "error": "GitHub token not found"}, ensure_ascii=False))
        try:
            req = urllib.request.Request(
                "https://api.github.com/notifications?all=true&per_page=50",
                headers={
                    "Authorization": "Bearer " + token,
                    "Accept": "application/vnd.github+json",
                    "User-Agent": "AIWorkStationMobile/1.0",
                },
            )
            with urllib.request.urlopen(req, timeout=12) as resp:
                raw = json.loads(resp.read().decode("utf-8", errors="replace"))
        except urllib.error.HTTPError as exc:
            if exc.code == 401:
                return self._send(200, json.dumps({"ok": False, "error": "GitHub token rejected"}, ensure_ascii=False))
            if exc.code == 403:
                return self._send(200, json.dumps({"ok": False, "error": "GitHub API rate limit"}, ensure_ascii=False))
            return self._send(200, json.dumps({"ok": False, "error": "Failed to load notifications"}, ensure_ascii=False))
        except Exception:
            return self._send(200, json.dumps({"ok": False, "error": "Failed to load notifications"}, ensure_ascii=False))
        items = []
        if isinstance(raw, list):
            for entry in raw:
                if not isinstance(entry, dict):
                    continue
                subject = entry.get("subject") if isinstance(entry.get("subject"), dict) else {}
                if subject.get("type") != "PullRequest":
                    continue
                repo = entry.get("repository") if isinstance(entry.get("repository"), dict) else {}
                repo_name = repo.get("full_name") or ""
                subject_url = subject.get("url") or ""
                match = re.search(r"/repos/[^/]+/[^/]+/(pulls|issues)/(\d+)", subject_url)
                number = int(match.group(2)) if match else None
                if match and match.group(1) == "pulls":
                    url = f"https://github.com/{repo_name}/pull/{number}"
                elif match:
                    url = f"https://github.com/{repo_name}/issues/{number}"
                else:
                    url = f"https://github.com/{repo_name}" if repo_name else ""
                items.append({
                    "id": entry.get("id"),
                    "repo": repo_name,
                    "title": subject.get("title") or "",
                    "reason": entry.get("reason") or "",
                    "unread": bool(entry.get("unread")),
                    "updated_at": entry.get("updated_at") or "",
                    "url": url,
                    "number": number,
                })
        result = {"ok": True, "notifications": items}
        with _cache_lock:
            _pr_cache["data"] = result
            _pr_cache["ts"] = now
        return self._send(200, json.dumps(result, ensure_ascii=False))

    def do_GET(self):
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path
        if not self._authorized(parsed):
            return self._send(401, json.dumps({"error": "unauthorized"}), close=True)
        if path == "/ping":
            return self._send(200, b"ok", "text/plain; charset=utf-8")
        if path == "/widget/limits":
            return self._widget_limits()
        if path == "/widget/weather":
            return self._widget_weather(parsed.query)
        if path == "/widget/lunc":
            return self._widget_lunc(parsed.query)
        if path == "/widget/pr":
            return self._widget_pr(parsed.query)
        if path == "/config/connection":
            return self._get_connection()
        if path == "/config/connection/test":
            return self._test_connection()
        if path == "/config/setup":
            return self._get_setup()
        if path == "/config/team":
            return self._get_team_settings()
        if path == "/open-browser":
            try:
                subprocess.Popen(["xdg-open", f"http://127.0.0.1:{PORT}/?token={urllib.parse.quote(AUTH_TOKEN)}"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                return self._send(200, json.dumps({"ok": True}))
            except Exception as exc:
                return self._send(200, json.dumps({"ok": False, "error": str(exc)}))
        if path.startswith("/api/"):
            return self._proxy_api("GET")
        return self._static(path)

    def _get_connection(self):
        effective = get_service_url(force=True)
        return self._send(200, json.dumps({
            "ok": True,
            "provider": "opencode",
            "effectiveUrl": effective or "",
            "serviceConfig": SERVICE_CONFIG,
            "opencodeBin": OPENCODE_BIN,
            "port": PORT,
            "workspace": os.getcwd(),
            "agent": "build"
        }))

    def _read_json_body(self):
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length > 65536:
            raise ValueError("Слишком большой запрос")
        body = self.rfile.read(length) if length else b"{}"
        try:
            data = json.loads(body.decode("utf-8"))
        except Exception:
            raise ValueError("bad json")
        if not isinstance(data, dict):
            raise ValueError("bad json")
        return data

    def _get_setup(self):
        record = read_setup_record()
        state = deepseek_credential_state()
        return self._send(200, json.dumps({
            "ok": True,
            "setup": record,
            "deepSeekKeyPresent": state,
        }, ensure_ascii=False))

    def _get_team_settings(self):
        return self._send(200, json.dumps({
            "ok": True,
            "settings": read_team_settings(),
        }, ensure_ascii=False))

    def _set_team_settings(self):
        try:
            data = self._read_json_body()
            record = write_team_settings(data)
        except ValueError as exc:
            return self._send(400, json.dumps({"ok": False, "error": str(exc)}, ensure_ascii=False))
        except Exception as exc:
            return self._send(500, json.dumps({"ok": False, "error": "Не удалось сохранить настройки: " + str(exc)[:200]}, ensure_ascii=False))
        message = ("Режим совместного обучения включён" if record["teamLearning"] == "on"
                   else "Режим совместного обучения выключен")
        return self._send(200, json.dumps({
            "ok": True,
            "settings": record,
            "message": message,
        }, ensure_ascii=False))

    def _apply_setup_key(self):
        try:
            data = self._read_json_body()
            setup = decode_setup_key(data.get("key"))
        except ValueError as exc:
            return self._send(400, json.dumps({"ok": False, "error": str(exc)}, ensure_ascii=False))
        if not get_service_url(force=True):
            ensure_opencode_service(force=True)
        if not get_service_url(force=True):
            return self._send(503, json.dumps({"ok": False, "error": "Сервис OpenCode не запущен"}, ensure_ascii=False))
        try:
            model_ref = apply_model_config(setup["provider"], setup["model"])
        except ValueError as exc:
            return self._send(400, json.dumps({"ok": False, "error": str(exc)}, ensure_ascii=False))
        except Exception as exc:
            return self._send(502, json.dumps({"ok": False, "error": "Не удалось записать настройки OpenCode: " + str(exc)[:200]}, ensure_ascii=False))
        state = deepseek_credential_state()
        record = {
            "version": 1,
            "backend": "opencode",
            "provider": setup["provider"],
            "model": setup["model"],
            "modelRef": model_ref,
            "agent": setup["agent"],
            "label": setup["label"],
            "appliedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
            "deepSeekKeyPresent": state,
        }
        write_setup_record(record)
        if state is False:
            message = "Ключ применён. В OpenCode нет DeepSeek API-ключа — введи его в поле «DeepSeek API-ключ»."
        elif state is None:
            message = "Ключ применён, но проверить DeepSeek-ключ в OpenCode не удалось."
        else:
            message = "Ключ применён: модель " + model_ref + ", DeepSeek API-ключ уже настроен."
        return self._send(200, json.dumps({
            "ok": True,
            "message": message,
            "provider": setup["provider"],
            "model": model_ref,
            "agent": setup["agent"],
            "deepSeekKeyPresent": state,
            "needsDeepSeekKey": state is False,
        }, ensure_ascii=False))

    def _save_deepseek_key(self):
        try:
            data = self._read_json_body()
            api_key = str(data.get("apiKey") or "").strip()
            label = str(data.get("label") or "AIWM DeepSeek (phone)").strip()[:80]
            create_deepseek_credential(api_key, label)
        except ValueError as exc:
            return self._send(400, json.dumps({"ok": False, "error": str(exc)}, ensure_ascii=False))
        except Exception as exc:
            return self._send(502, json.dumps({"ok": False, "error": str(exc)[:300]}, ensure_ascii=False))
        record = read_setup_record()
        if record.get("provider") and record.get("model"):
            try:
                apply_model_config(str(record["provider"]), str(record["model"]))
            except Exception:
                pass
        return self._send(200, json.dumps({
            "ok": True,
            "deepSeekKeyPresent": True,
            "message": "DeepSeek API-ключ сохранён в OpenCode.",
        }, ensure_ascii=False))

    def _pick_photo(self):
        pick_dir = os.path.join(HOME, "Downloads")
        try:
            os.makedirs(pick_dir, exist_ok=True)
        except Exception:
            pass
        try:
            out = subprocess.check_output(
                ["omalauncher", "pick", pick_dir],
                text=True,
                timeout=240,
                stderr=subprocess.DEVNULL,
            ).strip()
        except subprocess.CalledProcessError as exc:
            return self._send(200, json.dumps({"ok": False, "error": "Выбор фото отменён"}))
        except Exception as exc:
            return self._send(200, json.dumps({"ok": False, "error": str(exc)}))
        files = []
        for line in out.splitlines():
            path = line.strip()
            if not path or not os.path.isfile(path):
                continue
            try:
                with open(path, "rb") as f:
                    data = f.read()
                if len(data) > 20 * 1024 * 1024:
                    continue
                mime = mimetypes.guess_type(path)[0] or "application/octet-stream"
                files.append({
                    "name": os.path.basename(path),
                    "type": mime,
                    "size": len(data),
                    "dataUrl": "data:" + mime + ";base64," + base64.b64encode(data).decode("ascii"),
                })
            except Exception:
                continue
        if not files:
            return self._send(200, json.dumps({"ok": False, "error": "Фото не выбрано"}))
        return self._send(200, json.dumps({"ok": True, "files": files}))

    def _set_connection(self):
        return self._send(400, json.dumps({"error": "Only the OpenCode service is supported"}))

    def _test_connection(self):
        url = get_service_url(force=True)
        if not url:
            return self._send(200, json.dumps({"ok": False, "error": "OpenCode service URL not found"}))
        try:
            req = urllib.request.Request(url + "/api/session?limit=1", headers={"Accept": "application/json", **({"Authorization": get_auth_header()} if get_auth_header() else {})})
            with urllib.request.urlopen(req, timeout=8) as resp:
                raw = resp.read().decode("utf-8", errors="replace")
            try:
                parsed = json.loads(raw)
                if isinstance(parsed, dict) and parsed.get("error"):
                    return self._send(200, json.dumps({"ok": False, "url": url, "error": str(parsed.get("error"))[:300]}, ensure_ascii=False))
                health_text = "OpenCode API отвечает"
            except Exception as exc:
                return self._send(200, json.dumps({"ok": False, "url": url, "error": "некорректный ответ OpenCode: " + str(exc)}, ensure_ascii=False))
            return self._send(200, json.dumps({"ok": True, "url": url, "health": health_text}, ensure_ascii=False))
        except Exception as e:
            return self._send(200, json.dumps({"ok": False, "url": url, "error": str(e)}))

    def _set_model(self):
        length = int(self.headers.get("Content-Length", "0") or 0)
        body = self.rfile.read(length) if length else b"{}"
        try:
            data = json.loads(body.decode("utf-8"))
        except Exception:
            return self._send(400, json.dumps({"error": "bad json"}))
        provider = (data.get("providerID") or "opencode").strip()
        model = (data.get("modelID") or data.get("model") or "").strip()
        if not model:
            return self._send(400, json.dumps({"error": "modelID required"}))
        cfg_path = os.path.join(HOME, ".config", "opencode", "opencode.json")
        cfg = {}
        if os.path.exists(cfg_path):
            try:
                with open(cfg_path, "r", encoding="utf-8") as f:
                    cfg = json.load(f)
                if not isinstance(cfg, dict):
                    raise ValueError("config root is not an object")
            except Exception:
                return self._send(400, json.dumps({"error": "Cannot parse opencode.json; the file was left unchanged"}))
        cfg["$schema"] = "https://opencode.ai/config.json"
        cfg["model"] = f"{provider}/{model}" if "/" not in model else model
        os.makedirs(os.path.dirname(cfg_path), exist_ok=True)
        with open(cfg_path, "w", encoding="utf-8") as f:
            json.dump(cfg, f, ensure_ascii=False, indent=2)
            f.write("\n")
        # switch the latest active root session to the new model through the API
        model_ref = cfg["model"]
        if "/" in model_ref:
            sel_provider, sel_model = model_ref.split("/", 1)
        else:
            sel_provider, sel_model = provider, model
        sessions = opencode_api_json("/api/session?limit=100") or {}
        data = sessions.get("data") if isinstance(sessions, dict) else sessions
        sid = None
        if isinstance(data, list):
            roots = [
                s for s in data
                if isinstance(s, dict)
                and (s.get("location") or {}).get("directory") == HOME
                and s.get("outcome") != "failed"
                and (s.get("time") or {}).get("idle") is not None
            ]
            roots.sort(key=lambda s: (s.get("time") or {}).get("updated") or 0)
            if roots:
                sid = roots[-1].get("id")
        if sid:
            opencode_api_request(
                "POST",
                f"/api/session/{urllib.parse.quote(str(sid), safe='')}/model",
                {"model": {"providerID": sel_provider, "id": sel_model}},
            )
        return self._send(200, json.dumps({"ok": True, "model": cfg["model"]}))

    def do_POST(self):
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path
        if not self._authorized(parsed):
            return self._send(401, json.dumps({"error": "unauthorized"}), close=True)
        if path == "/config/model":
            return self._set_model()
        if path == "/config/setup":
            return self._apply_setup_key()
        if path == "/config/team":
            return self._set_team_settings()
        if path == "/config/deepseek-key":
            return self._save_deepseek_key()
        if path == "/config/connection":
            return self._set_connection()
        if path == "/pick-photo":
            return self._pick_photo()
        if path == "/open-browser":
            try:
                subprocess.Popen(["xdg-open", f"http://127.0.0.1:{PORT}/?token={urllib.parse.quote(AUTH_TOKEN)}"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                return self._send(200, json.dumps({"ok": True}))
            except Exception as exc:
                return self._send(200, json.dumps({"ok": False, "error": str(exc)}))
        if path == "/open-link":
            length = int(self.headers.get("Content-Length", "0") or 0)
            body = self.rfile.read(length) if length else b"{}"
            try:
                data = json.loads(body.decode("utf-8"))
                url = str(data.get("url") or "").strip()
                parsed_url = urllib.parse.urlsplit(url)
                if parsed_url.scheme != "https" or parsed_url.hostname not in ("github.com", "www.github.com"):
                    return self._send(400, json.dumps({"ok": False, "error": "invalid url"}))
                subprocess.Popen(["xdg-open", url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                return self._send(200, json.dumps({"ok": True}))
            except Exception as exc:
                return self._send(200, json.dumps({"ok": False, "error": str(exc)}))
        if path.startswith("/api/"):
            return self._proxy_api("POST")
        return self._send(404, b"Not found", "text/plain; charset=utf-8")

    def do_PATCH(self):
        parsed = urllib.parse.urlsplit(self.path)
        if not self._authorized(parsed):
            return self._send(401, json.dumps({"error": "unauthorized"}), close=True)
        if parsed.path.startswith("/api/"):
            return self._proxy_api("PATCH")
        return self._send(404, b"Not found", "text/plain; charset=utf-8")

    def do_PUT(self):
        parsed = urllib.parse.urlsplit(self.path)
        if not self._authorized(parsed):
            return self._send(401, json.dumps({"error": "unauthorized"}), close=True)
        if parsed.path.startswith("/api/"):
            return self._proxy_api("PUT")
        return self._send(404, b"Not found", "text/plain; charset=utf-8")

    def do_DELETE(self):
        parsed = urllib.parse.urlsplit(self.path)
        if not self._authorized(parsed):
            return self._send(401, json.dumps({"error": "unauthorized"}), close=True)
        if parsed.path.startswith("/api/"):
            return self._proxy_api("DELETE")
        return self._send(404, b"Not found", "text/plain; charset=utf-8")


class QuietHTTPServer(ThreadingHTTPServer):
    daemon_threads = True

    def handle_error(self, request, client_address):
        exc = sys.exc_info()[1]
        if isinstance(exc, (ConnectionResetError, ConnectionAbortedError, BrokenPipeError, TimeoutError)):
            return
        super().handle_error(request, client_address)


def main():
    create_auth_token()
    if not get_service_url(force=True):
        ensure_opencode_service(force=True)
    server = QuietHTTPServer(("127.0.0.1", PORT), Handler)
    print(f"AI WorkStation Mobile server: http://127.0.0.1:{PORT} -> {get_service_url()}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
