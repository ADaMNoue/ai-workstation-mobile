#!/usr/bin/env python3
"""Создаёт ключ первичной настройки AIWM (AIWM1-...).

Ключ содержит только несекретные настройки OpenCode: провайдера, модель,
агента и метку. API-ключ DeepSeek в него не включается — он вводится
в приложении и сохраняется в OpenCode.
"""

import argparse
import base64
import datetime
import json


def make_setup_key(provider="deepseek", model="deepseek-flash", label="AIWM", agent="build"):
    payload = {
        "v": 1,
        "type": "aiwm-setup",
        "backend": "opencode",
        "provider": provider,
        "model": model,
        "agent": agent,
        "label": label,
        "createdAt": datetime.datetime.now(datetime.timezone.utc)
        .isoformat(timespec="seconds")
        .replace("+00:00", "Z"),
    }
    data = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    return "AIWM1-" + base64.urlsafe_b64encode(data).decode("ascii").rstrip("=")


def main():
    parser = argparse.ArgumentParser(description="Создать ключ настройки AIWM")
    parser.add_argument("--provider", default="deepseek")
    parser.add_argument("--model", default="deepseek-flash")
    parser.add_argument("--label", default="AIWM")
    parser.add_argument("--agent", default="build")
    args = parser.parse_args()
    print(make_setup_key(args.provider, args.model, args.label, args.agent))


if __name__ == "__main__":
    main()
