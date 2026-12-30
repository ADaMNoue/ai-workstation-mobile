#!/bin/sh
# Launch AI WorkStation mobile copy.
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
PORT="${OPENCODE_CHAT_PORT:-8742}"
URL="http://127.0.0.1:$PORT"
OPENCODE_BIN="${OPENCODE_BIN:-$HOME/.opencode/bin/opencode}"

# Make sure the OpenCode background service is running (if installed).
if [ -x "$OPENCODE_BIN" ]; then
  "$OPENCODE_BIN" service status >/dev/null 2>&1 || \
    "$OPENCODE_BIN" service start >/dev/null 2>&1 || true
fi

# Start local chat server if needed.
if ! curl -s -o /dev/null "$URL/ping" 2>/dev/null; then
  nohup python3 "$DIR/server.py" >"$DIR/server.log" 2>&1 &
  for i in $(seq 1 60); do
    if curl -s -o /dev/null "$URL/ping" 2>/dev/null; then break; fi
    sleep 0.2
  done
fi

# Open in available browser.
if command -v chromium >/dev/null 2>&1; then
  exec chromium --app="$URL" --class=ai-workstation-mobile --window-size=420,840 "$@"
elif command -v chromium-browser >/dev/null 2>&1; then
  exec chromium-browser --app="$URL" --class=ai-workstation-mobile --window-size=420,840 "$@"
elif command -v xdg-open >/dev/null 2>&1; then
  exec xdg-open "$URL"
elif command -v termux-open-url >/dev/null 2>&1; then
  exec termux-open-url "$URL"
else
  echo "AI WorkStation запущен: $URL"
fi
