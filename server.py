#!/usr/bin/env python3
"""Local web server for the AI WorkStation app.

Serves the static UI on 127.0.0.1 and proxies /api/* to the running OpenCode
service (adding the Basic auth header from ~/.config/opencode/service.json),
including its SSE event stream.
"""
import base64
import http.client
import json
import os
import subprocess
import sys
import threading
import time
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
HOME = os.path.expanduser("~")
OPENCODE_BIN = os.path.join(HOME, ".opencode", "bin", "opencode")
SERVICE_CONFIG = os.path.join(HOME, ".config", "opencode", "service.json")
CHAT_CONFIG = os.path.join(BASE_DIR, "chat-config.json")
PORT = int(os.environ.get("OPENCODE_CHAT_PORT", "8742"))

_service_url = os.environ.get("OPENCODE_SERVICE_URL")
_service_url_ts = 0

def load_chat_config():
    try:
        with open(CHAT_CONFIG, "r", encoding="utf-8") as f:
            return json.load(f) or {}
    except Exception:
        return {}

def save_chat_config(data):
    with open(CHAT_CONFIG, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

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
    cfg = load_chat_config()
    override = (cfg.get("serviceUrl") or "").strip().rstrip("/")
    if override:
        _service_url = override
        _service_url_ts = time.time()
        return _service_url
    if _service_url and not force and time.time() - _service_url_ts < 20:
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


DEFAULT_CITY = "Екатеринбург"
DEFAULT_LAT, DEFAULT_LON = 56.85733, 60.61529
_widget_cache = {}
_cache_lock = threading.Lock()


def _fetch_text(url, timeout=12):
    req = urllib.request.Request(url, headers={"User-Agent": "AIWorkStation/1.0"})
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
        with open(SERVICE_CONFIG, "r", encoding="utf-8") as f:
            password = json.load(f)["password"]
        token = base64.b64encode(f"opencode:{password}".encode()).decode()
        return "Basic " + token
    except Exception as exc:
        print(f"cannot read service password: {exc}", file=sys.stderr)
        return None


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "AIWorkStation/1.0"

    def log_message(self, fmt, *args):
        if os.environ.get("OPENCODE_CHAT_DEBUG"):
            super().log_message(fmt, *args)

    def _send(self, status, body=b"", content_type="application/json; charset=utf-8", close=False):
        if isinstance(body, str):
            body = body.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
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
                    continue
                return self._send(502, json.dumps({"error": f"OpenCode service unavailable: {e}"}))
        return self._send(502, json.dumps({"error": "OpenCode service unavailable"}))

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
            "daily": "weather_code,temperature_2m_max,temperature_2m_min",
            "timezone": "auto", "forecast_days": 10,
        })
        try:
            data = cached_fetch("weather-" + f"{lat:.3f},{lon:.3f}", url, 900)
            return self._send(200, json.dumps(
                {"city": label, "daily": data.get("daily", {})}, ensure_ascii=False))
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

    def do_GET(self):
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path
        if path == "/ping":
            return self._send(200, b"ok", "text/plain; charset=utf-8")
        if path == "/widget/weather":
            return self._widget_weather(parsed.query)
        if path == "/widget/lunc":
            return self._widget_lunc(parsed.query)
        if path == "/config/connection":
            return self._get_connection()
        if path == "/config/connection/test":
            return self._test_connection()
        if path.startswith("/api/"):
            return self._proxy_api("GET")
        return self._static(path)

    def _get_connection(self):
        cfg = load_chat_config()
        provider = (cfg.get("provider") or "opencode").strip() or "opencode"
        override = (cfg.get("serviceUrl") or "").strip().rstrip("/")
        effective = get_service_url(force=True) if provider == "opencode" else override
        return self._send(200, json.dumps({
            "ok": True,
            "provider": provider,
            "serviceUrl": override,
            "effectiveUrl": effective or "",
            "apiKey": (cfg.get("apiKey") or ""),
            "model": (cfg.get("model") or ""),
            "serviceConfig": SERVICE_CONFIG,
            "opencodeBin": OPENCODE_BIN,
            "port": PORT
        }))

    def _set_connection(self):
        length = int(self.headers.get("Content-Length", "0") or 0)
        body = self.rfile.read(length) if length else b"{}"
        try:
            data = json.loads(body.decode("utf-8"))
        except Exception:
            return self._send(400, json.dumps({"error": "bad json"}))
        cfg = load_chat_config()
        cfg["provider"] = (data.get("provider") or "opencode").strip() or "opencode"
        cfg["serviceUrl"] = (data.get("serviceUrl") or "").strip().rstrip("/")
        cfg["apiKey"] = (data.get("apiKey") or "").strip()
        cfg["model"] = (data.get("model") or "").strip()
        save_chat_config(cfg)
        global _service_url, _service_url_ts
        _service_url = None
        _service_url_ts = 0
        effective = get_service_url(force=True) if cfg["provider"] == "opencode" else cfg["serviceUrl"]
        return self._send(200, json.dumps({"ok": True, "provider": cfg["provider"], "serviceUrl": cfg["serviceUrl"], "effectiveUrl": effective or "", "model": cfg["model"]}))

    def _test_connection(self):
        cfg = load_chat_config()
        provider = (cfg.get("provider") or "opencode").strip() or "opencode"
        if provider == "opencode":
            url = get_service_url(force=True)
            if not url:
                return self._send(200, json.dumps({"ok": False, "error": "URL сервиса OpenCode не найден"}))
            try:
                req = urllib.request.Request(url + "/global/health", headers={"Accept": "application/json", **({"Authorization": get_auth_header()} if get_auth_header() else {})})
                with urllib.request.urlopen(req, timeout=8) as resp:
                    raw = resp.read().decode("utf-8", errors="replace")
                return self._send(200, json.dumps({"ok": True, "url": url, "health": raw[:500]}))
            except Exception as e:
                return self._send(200, json.dumps({"ok": False, "url": url, "error": str(e)}))

        # OpenAI-compatible / custom HTTP
        url = (cfg.get("serviceUrl") or "").strip().rstrip("/")
        if not url:
            return self._send(200, json.dumps({"ok": False, "error": "URL API не задан"}))
        headers = {"Accept": "application/json"}
        api_key = (cfg.get("apiKey") or "").strip()
        if api_key:
            headers["Authorization"] = "Bearer " + api_key
        test_url = url + "/models"
        try:
            req = urllib.request.Request(test_url, headers=headers)
            with urllib.request.urlopen(req, timeout=8) as resp:
                raw = resp.read().decode("utf-8", errors="replace")
            return self._send(200, json.dumps({"ok": True, "url": url, "health": raw[:500]}))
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
            except Exception:
                cfg = {}
        cfg["$schema"] = "https://opencode.ai/config.json"
        cfg["model"] = f"{provider}/{model}" if "/" not in model else model
        os.makedirs(os.path.dirname(cfg_path), exist_ok=True)
        with open(cfg_path, "w", encoding="utf-8") as f:
            json.dump(cfg, f, ensure_ascii=False, indent=2)
            f.write("\n")
        # reload opencode config
        try:
            subprocess.run([OPENCODE_BIN, "reload"], timeout=10,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except Exception:
            pass
        return self._send(200, json.dumps({"ok": True, "model": cfg["model"]}))

    def do_POST(self):
        path = urllib.parse.urlsplit(self.path).path
        if path == "/config/model":
            return self._set_model()
        if path == "/config/connection":
            return self._set_connection()
        if path.startswith("/api/"):
            return self._proxy_api("POST")
        return self._send(404, b"Not found", "text/plain; charset=utf-8")

    def do_PATCH(self):
        if urllib.parse.urlsplit(self.path).path.startswith("/api/"):
            return self._proxy_api("PATCH")
        return self._send(404, b"Not found", "text/plain; charset=utf-8")

    def do_PUT(self):
        if urllib.parse.urlsplit(self.path).path.startswith("/api/"):
            return self._proxy_api("PUT")
        return self._send(404, b"Not found", "text/plain; charset=utf-8")

    def do_DELETE(self):
        if urllib.parse.urlsplit(self.path).path.startswith("/api/"):
            return self._proxy_api("DELETE")
        return self._send(404, b"Not found", "text/plain; charset=utf-8")


def main():
    get_service_url()
    server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    server.daemon_threads = True
    print(f"AI WorkStation server: http://127.0.0.1:{PORT} -> {get_service_url()}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
