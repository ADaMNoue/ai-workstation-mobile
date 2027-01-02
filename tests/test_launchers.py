"""Проверка ярлыка запуска (Desktop Entry) и установщика клиента телефона (AIWM)."""

import io
import pathlib
import re
import sys

WORK = pathlib.Path(__file__).resolve().parent.parent
FAILS = []


def check(condition, message):
    if condition:
        print("  OK  " + message)
    else:
        FAILS.append(message)
        print("  FAIL " + message)


def read(name):
    return io.open(WORK / name, encoding="utf-8").read()


def desktop_map(text):
    """Простой разбор Desktop Entry в словарь key -> value (одна группа [Desktop Entry])."""
    out = {}
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#") or line.startswith("["):
            continue
        if "=" in line:
            k, v = line.split("=", 1)
            out[k.strip()] = v.strip()
    return out


def has_cyrillic(text):
    return bool(re.search(r"[\u0400-\u04FF]", text))


def main():
    desktop = read("ai-workstation-mobile.desktop")
    install = read("install.sh")
    run = read("run.sh")
    d = desktop_map(desktop)

    # --- сам файл ярлыка по спецификации Desktop Entry
    check(desktop.lstrip().startswith("[Desktop Entry]"), "файл начинается с [Desktop Entry]")
    check(d.get("Version") == "1.0", "Version=1.0 — версия спецификации (не версия приложения)")
    check(d.get("Type") == "Application", "Type=Application")
    check(d.get("Name") == "AI WorkStation Mobile", "Name задан")
    check(d.get("Terminal") == "false", "Terminal=false")
    check("StartupNotify" in d, "StartupNotify задан")

    # --- пути: шаблон с @APP_DIR@, без личных путей
    check(d.get("Exec") == "@APP_DIR@/run.sh", "Exec указывает на run.sh через @APP_DIR@")
    check(d.get("TryExec") == "@APP_DIR@/run.sh", "TryExec указывает на run.sh")
    check(d.get("Icon") == "@APP_DIR@/icon.svg", "Icon указывает на icon.svg")
    check((WORK / "icon.svg").is_file(), "icon.svg существует в репозитории")
    check("/root/" not in desktop, "в .desktop нет пути /root")
    check("/root/" not in install, "в install.sh нет пути /root")
    check("/root/" not in run, "в run.sh нет зашитого пути /root")

    # --- StartupWMClass совпадает с классом окна Chromium
    wm = d.get("StartupWMClass", "")
    check(wm == "ai-workstation-mobile", "StartupWMClass=ai-workstation-mobile")
    check(("--class=" + wm) in run, "Chromium запускается с тем же --class")
    check(run.count("--class=" + wm) >= 2, "класс окна задан в основном и резервном запусках браузера")

    # --- язык по умолчанию — английский, русский — как локализация
    check(not has_cyrillic(d.get("Comment", "")), "Comment по умолчанию без кириллицы (English)")
    check(has_cyrillic(d.get("Comment[ru]", "")), "Comment[ru] — русская локализация")
    check(not has_cyrillic(d.get("GenericName", "")), "GenericName по умолчанию без кириллицы")
    check(d.get("Categories", "").endswith(";"), "Categories завершается точкой с запятой")

    # --- install.sh
    check(install.startswith("#!/bin/sh"), "install.sh начинается с #!/bin/sh")
    check("XDG_DATA_HOME" in install, "учитывает XDG_DATA_HOME (по умолчанию ~/.local/share)")
    check('APP_ID="ai-workstation-mobile"' in install, "APP_ID=ai-workstation-mobile")
    check('APPS="$DATA_HOME/applications"' in install, "ставит ярлык в applications")
    check('sed "s|@APP_DIR@|$DEST|g"' in install, "подставляет реальный путь в @APP_DIR@")
    check('chmod +x "$DEST/run.sh"' in install, "выставляет +x на run.sh")
    check('chmod +x "$DESKTOP"' in install, "выставляет +x на .desktop")
    check("update-desktop-database" in install, "обновляет базу меню (update-desktop-database)")
    check("--uninstall" in install, "есть удаление (--uninstall)")
    check("--no-desktop" in install, "есть установка без ярлыка (--no-desktop)")
    check("--exclude='*.bak-*'" in install, "резервные копии не копируются")
    check("--exclude='./tests'" in install, "тесты не копируются")
    check("$SRC\" != \"$DEST" in install, "повторный запуск из установленной папки не копирует саму себя")

    # --- симуляция установки: подстановка пути
    dest = "/home/user/.local/share/ai-workstation-mobile"
    installed = desktop.replace("@APP_DIR@", dest)
    check("@APP_DIR@" not in installed, "после установки @APP_DIR@ не остаётся")
    check(("Exec=" + dest + "/run.sh") in installed, "Exec получает абсолютный путь")
    check(("Icon=" + dest + "/icon.svg") in installed, "Icon получает абсолютный путь")

    # --- run.sh (запуск из меню)
    check(run.startswith("#!/bin/sh"), "run.sh начинается с #!/bin/sh")
    check('DIR="$(cd "$(dirname "$0")" && pwd)"' in run, "run.sh сам определяет свою папку (любой путь установки)")
    check('pkill -f "$DIR/server.py"' in run, "перезапуск старого сервера ищет по $DIR")
    check("exec 0" not in run, "нет явного чтения stdin (годно для запуска из меню)")

    # --- README упоминает установщик
    for name in ("README.md", "README.ru.md"):
        text = read(name)
        check("install.sh" in text, name + ": описан install.sh")
        check("ai-workstation-mobile.desktop" in text, name + ": упомянут файл ярлыка")

    if FAILS:
        print("\nFAILED: %d" % len(FAILS))
        return 1
    print("\nALL LAUNCHER TESTS PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
