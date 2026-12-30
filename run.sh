#!/bin/sh
# Launch AI WorkStation Mobile in a standalone Chromium window.
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
PORT="${OPENCODE_CHAT_PORT:-8741}"
URL="http://127.0.0.1:$PORT"

find_opencode() {
  if [ -n "${OPENCODE_BIN:-}" ] && [ -x "$OPENCODE_BIN" ]; then
    printf '%s\n' "$OPENCODE_BIN"
    return
  fi
  if command -v opencode >/dev/null 2>&1; then
    command -v opencode
    return
  fi
  if [ -x "$HOME/.opencode/bin/opencode" ]; then
    printf '%s\n' "$HOME/.opencode/bin/opencode"
    return
  fi
  printf '%s\n' "$HOME/.opencode/bin/opencode"
}

OPENCODE_BIN="$(find_opencode)"
if [ ! -x "$OPENCODE_BIN" ]; then
  echo "OpenCode not found. Install it or set OPENCODE_BIN=/path/to/opencode." >&2
  exit 1
fi

# Make sure the OpenCode background service is running.
"$OPENCODE_BIN" service status >/dev/null 2>&1 || \
  "$OPENCODE_BIN" service start >/dev/null 2>&1 || true

# Start local chat server if needed (or restart it if it is not answering).
if ! curl -s -o /dev/null "$URL/ping"; then
  if [ -f "$DIR/server.log" ]; then
    # keep the old log for debugging instead of growing a single file forever
    tail -n 200 "$DIR/server.log" > "$DIR/server.log.old" 2>/dev/null || true
  fi
  nohup python3 "$DIR/server.py" >"$DIR/server.log" 2>&1 &
  for i in $(seq 1 60); do
    if curl -s -o /dev/null "$URL/ping"; then break; fi
    sleep 0.2
  done
fi

# Wait for OpenCode service to respond (best effort).
for i in $(seq 1 30); do
  if curl -s -o /dev/null "$URL/api/session?limit=1"; then break; fi
  sleep 0.25
done

# Open OpenCode terminal alongside the app when a graphical terminal is available.
# In Omalauncher the terminal is not needed: the app talks to the background service.
if [ "${AI_WS_MOBILE_LAUNCHER:-0}" != "1" ]; then
  if command -v gnome-terminal >/dev/null 2>&1; then
    gnome-terminal --title="OpenCode" -- bash -lc "\"$OPENCODE_BIN\"; exec bash" >/dev/null 2>&1 &
  elif command -v x-terminal-emulator >/dev/null 2>&1; then
    x-terminal-emulator -T "OpenCode" -e bash -lc "\"$OPENCODE_BIN\"; exec bash" >/dev/null 2>&1 &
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
  EXTRA="$EXTRA --no-first-run --no-default-browser-check --disable-infobars --disable-session-crashed-bubble --chrome-for-testing-config=$DIR/chrome-for-testing-config.json"
  if [ -n "${WAYLAND_DISPLAY:-}" ]; then
    EXTRA="$EXTRA --ozone-platform=wayland"
  fi
  if [ "${AI_WS_MOBILE_LAUNCHER:-0}" = "1" ]; then
    exec "$BROWSER" $EXTRA --app="$URL" --class=ai-workstation-mobile --start-maximized "$@"
  fi
  exec "$BROWSER" $EXTRA --app="$URL" --class=ai-workstation-mobile --window-size=1160,840 "$@"
elif command -v xdg-open >/dev/null 2>&1; then
  exec xdg-open "$URL"
else
  echo "AI WorkStation Mobile is running at $URL" >&2
  echo "Open it in a Chromium-based browser (or set BROWSER_BIN)." >&2
fi
