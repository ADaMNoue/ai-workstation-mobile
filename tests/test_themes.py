"""Проверка тем оформления граффити (10 тем) в мобильном клиенте AIWM."""

import io
import json
import pathlib
import re
import sys

WORK = pathlib.Path(__file__).resolve().parent.parent
PAIRS = 0
FAILS = []


def check(condition, message):
    if condition:
        print("  OK  " + message)
    else:
        FAILS.append(message)
        print("  FAIL " + message)


def read(name):
    return io.open(WORK / name, encoding="utf-8").read()


def main():
    html = read("index.html")
    js = read("app.js")
    css = read("style.css")

    # --- разметка: темы и языки разделены на отдельные вкладки
    themes_panel = html.find('data-widget-panel="themes"')
    themes = html.find('id="themeList"')
    next_panel = html.find('data-widget-panel="calculator"')
    check(themes_panel > 0 and themes > themes_panel and themes < next_panel,
          "карточка тем находится в отдельной вкладке тем")
    check("data-widget-tab=\"themes\"" in html and 'data-widget-tab="lang"' not in html, "значок тем остался, значка языков внизу нет")
    check('id="quickLangBtn"' in html and 'function openLanguageDialog(' in js, "выбор языка открывается кнопкой на основном экране")
    check('\u0422\u0435\u043c\u044b \u043e\u0444\u043e\u0440\u043c\u043b\u0435\u043d\u0438\u044f' in html, "заголовок «Темы оформления» есть в разметке")

    # --- 10 тем
    m = re.search(r'const GRAFFITI_THEMES = \[(.*?)\n  \];', js, re.S)
    check(bool(m), "таблица GRAFFITI_THEMES найдена")
    body = m.group(1) if m else ""
    ids = re.findall(r"id: '(g\d+)'", body)
    check(len(ids) == 10, "в таблице ровно 10 тем (получено %d)" % len(ids))
    check(ids == ["g%d" % i for i in range(1, 11)], "идентификаторы g1..g10 по порядку")
    for name in ["\u0421\u0442\u0440\u0438\u0442-\u043a\u043b\u0430\u0441\u0441\u0438\u043a\u0430", "\u041d\u0435\u043e\u043d-\u0442\u0435\u0433", "\u0425\u0440\u043e\u043c", "\u0421\u043f\u0440\u0435\u0439-\u0437\u0430\u043a\u0430\u0442"]:
        check(name in body, "тема «%s» в списке" % name)

    # --- механика
    check("function applyGraffitiTheme(" in js, "applyGraffitiTheme определена")
    check("function renderThemeUi(" in js, "renderThemeUi определена")
    check("oc-chat-graffiti" in js, "выбор хранится в localStorage (oc-chat-graffiti)")
    check("root.dataset.graffiti = theme.id" in js, "тема ставит data-graffiti на html")
    check("applyGraffitiTheme(savedGraffitiId())" in js, "тема применяется при запуске")
    check("renderThemeUi();\n  }\n" in js, "renderThemeUi вызывается при отрисовке панели языка")

    # --- стили
    check(".theme-option" in css and ".theme-swatch" in css, "стили выбора темы есть")
    check("html[data-graffiti]" in css, "стили темы граффити есть (html[data-graffiti])")

    # --- i18n
    mp = re.search(r'const I18N_PAIRS = (\[.*?\]);\n', js, re.S)
    pairs = json.loads(mp.group(1))
    ml = re.search(r'const I18N_LANGS = (\{.*?\});\n', js, re.S)
    langs = json.loads(ml.group(1))
    check(all(len(v) == len(pairs) for v in langs.values()), "переводы выровнены по длине (%d)" % len(pairs))
    ru_keys = [p[0] for p in pairs]
    check("\u0422\u0435\u043c\u044b \u043e\u0444\u043e\u0440\u043c\u043b\u0435\u043d\u0438\u044f" in ru_keys, "в словаре есть «Темы оформления»")
    check("\u041e\u0431\u044b\u0447\u043d\u0430\u044f \u0442\u0435\u043c\u0430" in ru_keys, "в словаре есть «Обычная тема»")
    for name in ["\u0421\u0442\u0440\u0438\u0442-\u043a\u043b\u0430\u0441\u0441\u0438\u043a\u0430", "\u041a\u043e\u0431\u0430\u043b\u044c\u0442", "\u041c\u0435\u043b"]:
        check(name in ru_keys, "в словаре есть тема «%s»" % name)

    # --- версия
    check("Ver 0.1.1d" in html, "версия 0.1.1d в разметке")
    check("Ver 0.1.1d (\u043c\u043e\u0431\u0438\u043b\u044c\u043d\u0430\u044f \u0432\u0435\u0440\u0441\u0438\u044f)" in js, "версия 0.1.1d в «О программе»")
    check("0.0.1d" not in html, "старая версия 0.0.1d убрана из разметки")

    if FAILS:
        print("\nFAILED: %d" % len(FAILS))
        return 1
    print("\nALL THEME TESTS PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
