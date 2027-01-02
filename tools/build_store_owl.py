#!/usr/bin/env python3
"""Build the Omalauncher store package from the current AIWM source tree.

The source files in the repository root are the single source of truth.
store/app.base.owl holds the OWL wrapper (metadata, strings and launcher UI)
with an {{INSTALL_RUNS}} placeholder; store/README.md and preview images are
the store assets. This script embeds the current source files into app.owl
and writes the complete package to /root/store-ready/aiwm.
"""

import argparse
import os
import pathlib
import re
import shutil

APP = pathlib.Path(__file__).resolve().parent.parent
STORE = APP / "store"
DEFAULT_OUT = pathlib.Path(os.environ.get("AIWM_STORE_OUT") or "/root/store-ready/aiwm")
INSTALL_DIR = "/root/.local/share/ai-workstation-mobile"
PLACEHOLDER = "{{INSTALL_RUNS}}"

FILES_AFTER_SERVER = (
    ("run.sh", "AIWS_EOF_RUN_SH"),
    ("index.html", "AIWS_EOF_INDEX_HTML"),
    ("icon.svg", "AIWS_EOF_ICON_SVG"),
    ("icon-user.svg", "AIWS_EOF_ICON_USER_SVG"),
    ("silk.svg", "AIWS_EOF_SILK_SVG"),
    ("donationalerts-qr.svg", "AIWS_EOF_QR_SVG"),
    ("chrome-for-testing-config.json", "AIWS_EOF_CHROME_CFG"),
)


def read_source(name):
    return (APP / name).read_text(encoding="utf-8").replace('"""', "'''")


def build_commands():
    cmds = []
    server = read_source("server.py").rstrip("\n")
    marker = "AIWS_EOF_SERVER_PY"
    if marker in server:
        raise RuntimeError("server.py contains the heredoc marker")
    cmds.append("\n".join([
        f"D={INSTALL_DIR}",
        'mkdir -p "$D"',
        'rm -f "$D"/.install.*',
        f"cat > \"$D/server.py\" <<'{marker}'",
        server,
        marker,
        ': > "$D/.install.1"',
    ]) + "\n")

    parts = [
        f"D={INSTALL_DIR}",
        'while [ ! -f "$D/.install.1" ]; do sleep 0.1; done',
    ]
    for name, marker in FILES_AFTER_SERVER:
        content = read_source(name).rstrip("\n")
        if marker in content:
            raise RuntimeError(f"{name} contains the heredoc marker")
        parts.extend([f"cat > \"$D/{name}\" <<'{marker}'", content, marker])
    parts.append(': > "$D/.install.2"')
    cmds.append("\n".join(parts) + "\n")

    style = read_source("style.css").rstrip("\n")
    marker = "AIWS_EOF_STYLE_CSS"
    if marker in style:
        raise RuntimeError("style.css contains the heredoc marker")
    cmds.append("\n".join([
        f"D={INSTALL_DIR}",
        'while [ ! -f "$D/.install.2" ]; do sleep 0.1; done',
        f"cat > \"$D/style.css\" <<'{marker}'",
        style,
        marker,
        ': > "$D/.install.3"',
    ]) + "\n")

    app = read_source("app.js")
    lines = app.splitlines(keepends=True)
    chunks = []
    current = []
    current_bytes = 0
    for line in lines:
        line_bytes = len(line.encode("utf-8"))
        if current and current_bytes + line_bytes > 60000:
            chunks.append("".join(current))
            current = []
            current_bytes = 0
        current.append(line)
        current_bytes += line_bytes
    if current:
        chunks.append("".join(current))

    for index, chunk in enumerate(chunks):
        marker = f"AIWS_EOF_APP_JS_{index + 1}"
        if marker in chunk:
            raise RuntimeError(f"app.js chunk {index + 1} contains the heredoc marker")
        redirect = ">" if index == 0 else ">>"
        wait = 3 + index
        command = [
            f"D={INSTALL_DIR}",
            f'while [ ! -f "$D/.install.{wait}" ]; do sleep 0.1; done',
            f"cat {redirect} \"$D/app.js\" <<'{marker}'",
            chunk.rstrip("\n"),
            marker,
        ]
        if index < len(chunks) - 1:
            command.append(f': > "$D/.install.{wait + 1}"')
        else:
            command.extend([
                'chmod u=rwx,go= "$D/run.sh" "$D/server.py"',
                'rm -f "$D"/.install.*',
                "pkill -f '/root/.local/share/ai-workstation-mobile/server.py' >/dev/null 2>&1 || true",
            ])
        cmds.append("\n".join(command) + "\n")
    return cmds


def build_app_owl(out_dir):
    template = (STORE / "app.base.owl").read_text(encoding="utf-8")
    if PLACEHOLDER not in template:
        raise RuntimeError("store/app.base.owl has no {{INSTALL_RUNS}} placeholder")
    cmds = build_commands()
    runs = "\n        ".join('run("""' + command + '""")' for command in cmds)
    text = template.replace(PLACEHOLDER, runs, 1)
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / "app.owl"
    out_path.write_text(text, encoding="utf-8")
    return out_path


def copy_store_assets(out_dir):
    out_dir.mkdir(parents=True, exist_ok=True)
    for item in sorted(STORE.iterdir()):
        if item.name == "app.base.owl":
            continue
        target = out_dir / item.name
        if item.is_dir():
            if target.exists():
                shutil.rmtree(target)
            shutil.copytree(item, target)
        else:
            shutil.copy2(item, target)


def main():
    parser = argparse.ArgumentParser(description="Build AIWM store package from source")
    parser.add_argument("--out", default=str(DEFAULT_OUT), help="output store folder")
    args = parser.parse_args()
    out_dir = pathlib.Path(args.out)
    out_path = build_app_owl(out_dir)
    copy_store_assets(out_dir)
    data = out_path.read_bytes()
    print(f"built {out_path} ({len(data)} bytes), assets copied to {out_dir}")


if __name__ == "__main__":
    main()
