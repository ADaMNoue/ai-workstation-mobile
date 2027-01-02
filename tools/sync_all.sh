#!/bin/sh
# Rebuild the store package from the source tree, update the installed app and run tests.
# Usage: tools/sync_all.sh [--publish]
#   --publish  also push source master and update the open store PR branch on GitHub
#              (needs a token in GITHUB_TOKEN or ~/.git-credentials; source must be committed).
set -e
APP="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${AIWM_STORE_OUT:-/root/store-ready/aiwm}"
PUBLISH=0
for arg in "$@"; do
  case "$arg" in
    --publish) PUBLISH=1 ;;
    *) echo "unknown argument: $arg" >&2; exit 2 ;;
  esac
done

cd "$APP"
python3 tools/build_store_owl.py --out "$OUT"
sh install.sh --no-desktop >/dev/null
for t in tests/test_themes.py tests/test_launchers.py tests/test_memory_sync.py tests/test_setup_key.py; do
  python3 "$t" >/dev/null
  echo "OK $t"
done

OWL_JAR="${OWL_JAR:-/tmp/opencode/owl.jar}"
if [ -f "$OWL_JAR" ]; then
  TMP="$(mktemp -d)"
  mkdir -p "$TMP/apps/adamnoue"
  cp -r "$OUT" "$TMP/apps/adamnoue/ai-workstation-mobile"
  if (cd "$TMP" && java -jar "$OWL_JAR" review . apps/adamnoue/ai-workstation-mobile/app.owl >/tmp/opencode/aiwm-review.txt 2>&1); then
    echo "OK owl review"
  else
    echo "OWL REVIEW FAILED" >&2
    tail -30 /tmp/opencode/aiwm-review.txt >&2
    rm -rf "$TMP"
    exit 1
  fi
  rm -rf "$TMP"
fi

if [ "$PUBLISH" = "1" ]; then
  python3 tools/publish_github.py --out "$OUT"
fi
