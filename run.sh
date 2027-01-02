#!/bin/sh
# Launch AI WorkStation Mobile in a standalone Chromium window.
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
PORT="${OPENCODE_CHAT_PORT:-8741}"
URL="http://127.0.0.1:$PORT"
LOCK_FILE="${XDG_RUNTIME_DIR:-/tmp}/ai-workstation-mobile-run.lock"
if command -v flock >/dev/null 2>&1; then
  exec 9>"$LOCK_FILE"
  if ! flock -n 9; then
    # Another run.sh is already managing the window and server.
    exit 0
  fi
fi

find_opencode() {
  if [ -n "${OPENCODE_BIN:-}" ] && [ -x "$OPENCODE_BIN" ]; then
    printf '%s\n' "$OPENCODE_BIN"
    return
  fi
  if [ -x "$HOME/.opencode/bin/opencode" ]; then
    printf '%s\n' "$HOME/.opencode/bin/opencode"
    return
  fi
  if command -v opencode >/dev/null 2>&1; then
    command -v opencode
    return
  fi
  printf '%s\n' "$HOME/.opencode/bin/opencode"
}

OPENCODE_BIN="$(find_opencode)"
if [ ! -x "$OPENCODE_BIN" ]; then
  echo "OpenCode not found. Install it or set OPENCODE_BIN=/path/to/opencode." >&2
  exit 1
fi

# Make sure the OpenCode background service is running and answering.
service_password() {
  python3 - "$HOME" <<'PY' 2>/dev/null
import json, os, sys
home = sys.argv[1]
for rel in (".local/state/opencode/service.json", ".config/opencode/service.json"):
    try:
        with open(os.path.join(home, rel), "r", encoding="utf-8") as f:
            p = (json.load(f) or {}).get("password") or ""
        if p:
            print(p)
            break
    except Exception:
        pass
PY
}

service_url() {
  state="$HOME/.local/state/opencode/service.json"
  python3 - "$state" <<'PY' 2>/dev/null
import json, sys
try:
    with open(sys.argv[1], "r", encoding="utf-8") as f:
        raw = json.load(f) or {}
    url = raw.get("url") or ((raw.get("urls") or [""])[0])
    if url:
        print(url)
except Exception:
    pass
PY
}

service_ready() {
  url="$1"
  [ -n "$url" ] || return 1
  pw="$(service_password)"
  [ -n "$pw" ] || return 1
  curl -fsS --max-time 3 -u "opencode:$pw" "$url/api/info" >/dev/null 2>&1
}

if ! service_ready "$(service_url)"; then
  # Do not make the window wait for OpenCode: server.py also starts it on demand.
  ( timeout 8 "$OPENCODE_BIN" service start >/dev/null 2>&1 || true ) 9>&- &
fi

# Start local chat server if needed (or restart it if it is not answering).
SERVER_PID=""
MEMORY_SYNC_PID=""
TOKEN_FILE="${XDG_CACHE_HOME:-$HOME/.cache}/ai-workstation-mobile/token"
read_token() {
  cat "$TOKEN_FILE" 2>/dev/null || true
}
ping_ok() {
  tok="$(read_token)"
  [ -n "$tok" ] || return 1
  curl -fsS --max-time 2 -H "X-AIWS-Token: $tok" "$URL/ping" >/dev/null 2>&1
}
if ! ping_ok; then
  if curl -s -o /dev/null --max-time 2 "$URL/ping"; then
    # Old server without token auth: restart it with the reviewed server.py.
    pkill -f "$DIR/server.py" >/dev/null 2>&1 || true
    sleep 0.3
  fi
  rm -f "$TOKEN_FILE"
  if [ -f "$DIR/server.log" ]; then
    # keep the old log for debugging instead of growing a single file forever
    tail -n 200 "$DIR/server.log" > "$DIR/server.log.old" 2>/dev/null || true
  fi
  nohup python3 -u "$DIR/server.py" >"$DIR/server.log" 2>&1 9>&- &
  SERVER_PID=$!
  for i in $(seq 1 30); do
    if ping_ok; then break; fi
    sleep 0.2
  done
fi
TOKEN="$(read_token)"
APP_URL="$URL/?token=$TOKEN&v=$(date +%s)"

# Optional local/cloud memory sync (Settings → Learning). Off by default: only starts when a
# team/memory learning mode is explicitly enabled in ~/.config/ai-workstation/team.json.
TEAM_CFG="$HOME/.config/ai-workstation/team.json"
if [ -f "$DIR/tools/sync_memory.py" ] && command -v rclone >/dev/null 2>&1; then
  memory_sync=0
  if [ -f "$TEAM_CFG" ] && { grep -q '"teamLearning"[[:space:]]*:[[:space:]]*"on"' "$TEAM_CFG" || grep -q '"memoryLearning"[[:space:]]*:[[:space:]]*"on"' "$TEAM_CFG"; }; then
    memory_sync=1
  fi
  if [ "$memory_sync" = "1" ]; then
    nohup python3 -u "$DIR/tools/sync_memory.py" --loop >> "$DIR/memory-sync.log" 2>&1 9>&- &
    MEMORY_SYNC_PID=$!
  fi
fi

find_browser() {
  if [ -n "${BROWSER_BIN:-}" ] && command -v "$BROWSER_BIN" >/dev/null 2>&1; then
    printf '%s\n' "$BROWSER_BIN"
    return
  fi
  for b in chromium chromium-browser google-chrome google-chrome-stable; do
    if command -v "$b" >/dev/null 2>&1; then
      printf '%s\n' "$b"
      return
    fi
  done
  return 1
}

if BROWSER="$(find_browser)"; then
  EXTRA=""
  if [ "$(id -u)" -eq 0 ]; then
    EXTRA="--no-sandbox --test-type"
  fi
  # Own Chromium profile: with the shared one, an already-open Chromium takes the window over,
  # this launch returns at once and cleanup stops the server. The /usr/local/bin/chromium
  # wrapper already passes --user-data-dir=... from CHROMIUM_USER_DATA_DIR; avoid a duplicate
  # --user-data-dir argument when using that wrapper.
  if [ "$BROWSER" = "/usr/local/bin/chromium" ] || [ "$(command -v "$BROWSER" 2>/dev/null)" = "/usr/local/bin/chromium" ]; then
    CHROMIUM_USER_DATA_DIR="$DIR/browser-profile"
    export CHROMIUM_USER_DATA_DIR
  else
    EXTRA="$EXTRA --user-data-dir=$DIR/browser-profile"
  fi
  EXTRA="$EXTRA --no-first-run --no-default-browser-check --disable-infobars --disable-session-crashed-bubble --disable-gpu --chrome-for-testing-config=$DIR/chrome-for-testing-config.json"
  if [ -n "${WAYLAND_DISPLAY:-}" ]; then
    EXTRA="$EXTRA --ozone-platform=wayland"
  fi
  RUN_LOG="$DIR/run.log"
  log_run() {
    printf '%s %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*" >> "$RUN_LOG" 2>/dev/null || true
  }
  if [ -f "$RUN_LOG" ] && [ "$(wc -c < "$RUN_LOG" 2>/dev/null || echo 0)" -gt 200000 ]; then
    tail -n 400 "$RUN_LOG" > "$RUN_LOG.tmp" 2>/dev/null && mv -f "$RUN_LOG.tmp" "$RUN_LOG" 2>/dev/null || true
  fi
  cleanup() {
    if [ "${RUN_CLEANED:-0}" = "1" ]; then return; fi
    RUN_CLEANED=1
    if [ -n "${SERVER_PID:-}" ]; then
      kill "$SERVER_PID" >/dev/null 2>&1 || true
      wait "$SERVER_PID" 2>/dev/null || true
    fi
    if [ -n "${MEMORY_SYNC_PID:-}" ]; then
      kill "$MEMORY_SYNC_PID" >/dev/null 2>&1 || true
    fi
    pkill -f "$DIR/server.py" >/dev/null 2>&1 || true
    rm -f "$TOKEN_FILE" "${TOKEN_FILE}.tmp" 2>/dev/null || true
  }
  trap cleanup 0
  trap 'exit 143' TERM
  trap 'exit 130' INT
  trap 'exit 129' HUP
  if [ "${AI_WS_MOBILE_LAUNCHER:-0}" = "1" ]; then
    SIZE_ARGS="--start-maximized"
  else
    SIZE_ARGS="--window-size=1160,840"
  fi
  # Launch Chromium once. Closing the window ends the app; only a crash
  # (non-zero exit) gets a single restart, not an endless reopen loop.
  set +e
  log_run "starting chromium"
  "$BROWSER" $EXTRA --app="$APP_URL" --class=ai-workstation-mobile $SIZE_ARGS "$@" >> "$RUN_LOG" 2>&1
  code=$?
  log_run "chromium exited code=$code"
  if [ "$code" -ne 0 ] && [ "$code" -ne 143 ] && [ "$code" -ne 130 ]; then
    sleep 2
    log_run "chromium crashed (code=$code); restarting once"
    "$BROWSER" $EXTRA --app="$APP_URL" --class=ai-workstation-mobile $SIZE_ARGS "$@" >> "$RUN_LOG" 2>&1
    log_run "chromium exited code=$? after crash restart"
  fi
  exit 0
elif command -v xdg-open >/dev/null 2>&1; then
  exec xdg-open "$URL"
else
  echo "AI WorkStation Mobile is running at $URL" >&2
  echo "Open it in a Chromium-based browser (or set BROWSER_BIN)." >&2
fi
