#!/bin/sh
# Install AI WorkStation Mobile into ~/.local/share and add an application-menu shortcut.
# Usage: sh install.sh [--no-desktop] | sh install.sh --uninstall
set -e

SRC="$(cd "$(dirname "$0")" && pwd)"
APP_ID="ai-workstation-mobile"
APP_NAME="AI WorkStation Mobile"
DATA_HOME="${XDG_DATA_HOME:-$HOME/.local/share}"
DEST="$DATA_HOME/$APP_ID"
APPS="$DATA_HOME/applications"
DESKTOP="$APPS/$APP_ID.desktop"

NO_DESKTOP=0
UNINSTALL=0

usage() {
  echo "Usage: sh install.sh [--no-desktop]"
  echo "       sh install.sh --uninstall"
  echo ""
  echo "  no options     copy the app to $DEST and add a menu shortcut to $APPS"
  echo "  --no-desktop   copy the app only (no shortcut)"
  echo "  --uninstall    remove $DEST and the shortcut"
}

for arg in "$@"; do
  case "$arg" in
    --no-desktop) NO_DESKTOP=1 ;;
    --uninstall|--remove) UNINSTALL=1 ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $arg" >&2; usage >&2; exit 2 ;;
  esac
done

refresh_menu() {
  if command -v update-desktop-database >/dev/null 2>&1; then
    update-desktop-database "$APPS" >/dev/null 2>&1 || true
  fi
}

if [ "$UNINSTALL" = "1" ]; then
  rm -f "$DESKTOP"
  rm -rf "$DEST"
  refresh_menu
  echo "Removed: $DEST"
  echo "Removed: $DESKTOP"
  exit 0
fi

# 1. Copy the application (skip git data, tests, logs and backup copies).
if [ "$SRC" != "$DEST" ]; then
  mkdir -p "$DEST"
  ( cd "$SRC" && tar -cf - \
      --exclude='./.git' \
      --exclude='./tests' \
      --exclude='./screenshots' \
      --exclude='*.bak-*' \
      --exclude='*.old' \
      --exclude='__pycache__' \
      --exclude='*.pyc' \
      --exclude='*.log' \
      . ) | ( cd "$DEST" && tar -xf - )
fi
chmod +x "$DEST/run.sh" 2>/dev/null || true
chmod +x "$DEST/install.sh" 2>/dev/null || true

if [ "$NO_DESKTOP" = "1" ]; then
  echo "Installed to: $DEST (shortcut skipped)"
  exit 0
fi

# 2. Application-menu shortcut with absolute paths: @APP_DIR@ -> $DEST.
mkdir -p "$APPS"
TEMPLATE="$DEST/$APP_ID.desktop"
[ -f "$TEMPLATE" ] || TEMPLATE="$SRC/$APP_ID.desktop"
sed "s|@APP_DIR@|$DEST|g" "$TEMPLATE" > "$DESKTOP"
chmod +x "$DESKTOP"
refresh_menu

echo "Installed to: $DEST"
echo "Shortcut:     $DESKTOP"
echo "Launch:       $DEST/run.sh  (or the menu entry \"$APP_NAME\")"
