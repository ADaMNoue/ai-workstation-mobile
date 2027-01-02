#!/usr/bin/env python3
"""Publish the current source tree and the built store package to GitHub.

- pushes the source repository master branch;
- updates the store PR branch in ADaMNoue/omarchy-widgets with the generated
  app.owl, README.md and preview files, so store review fixes and local source
  changes never diverge.
"""

import argparse
import base64
import json
import os
import pathlib
import re
import subprocess
import sys
import urllib.error
import urllib.request

APP = pathlib.Path(__file__).resolve().parent.parent
FORK = "ADaMNoue/omarchy-widgets"
UPSTREAM = "SimonSchubert/omarchy-widgets"
DEFAULT_BRANCH = os.environ.get("AIWM_PR_BRANCH") or "update-ai-workstation-mobile-0-1-1d"
STORE_PREFIX = "apps/adamnoue/ai-workstation-mobile"


def read_token():
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    if token:
        return token
    creds = pathlib.Path.home() / ".git-credentials"
    if creds.exists():
        for line in creds.read_text(encoding="utf-8").splitlines():
            match = re.match(r"https://([^:]+):([^@]+)@github\.com/?$", line.strip())
            if match:
                return match.group(2)
    raise SystemExit("GitHub token not found: set GITHUB_TOKEN or ~/.git-credentials")


class GitHub:
    def __init__(self, token):
        self.token = token

    def call(self, method, path, data=None):
        body = None if data is None else json.dumps(data).encode("utf-8")
        request = urllib.request.Request(
            "https://api.github.com" + path,
            data=body,
            method=method,
            headers={
                "Authorization": "Bearer " + self.token,
                "Accept": "application/vnd.github+json",
                "User-Agent": "omalauncher-aiwm-sync",
                "Content-Type": "application/json",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                raw = response.read()
                return json.loads(raw or b"{}")
        except urllib.error.HTTPError as exc:
            body = exc.read().decode("utf-8", "replace")
            if exc.code == 404:
                return None
            raise RuntimeError(f"GitHub API {exc.code} {method} {path}: {body[:500]}") from exc


def ensure_clean_git():
    status = subprocess.run(
        ["git", "status", "--porcelain"],
        cwd=APP, stdout=subprocess.PIPE, text=True, check=True,
    ).stdout.strip()
    if status:
        raise SystemExit("Source repository has uncommitted changes. Commit them before --publish.\n" + status)


def push_source():
    completed = subprocess.run(
        ["git", "push", "origin", "master"],
        cwd=APP, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
    )
    if completed.returncode != 0:
        raise SystemExit("git push failed:\n" + completed.stdout[-1500:].strip())
    print("pushed source master")


def store_files(out_dir):
    files = []
    for path in sorted(out_dir.rglob("*")):
        if path.is_file():
            rel = path.relative_to(out_dir).as_posix()
            files.append((STORE_PREFIX + "/" + rel, path.read_bytes()))
    return files


def update_store_branch(gh, out_dir, branch, message):
    ref = gh.call("GET", f"/repos/{FORK}/git/ref/heads/{branch}")
    if ref is None:
        main_ref = gh.call("GET", f"/repos/{FORK}/git/ref/heads/main")
        parent = main_ref["object"]["sha"]
        print("branch not found, branching from fork main")
    else:
        parent = ref["object"]["sha"]
    commit = gh.call("GET", f"/repos/{FORK}/git/commits/{parent}")
    entries = []
    for full_path, content in store_files(out_dir):
        blob = gh.call("POST", f"/repos/{FORK}/git/blobs", {
            "content": base64.b64encode(content).decode("ascii"),
            "encoding": "base64",
        })
        entries.append({"path": full_path, "mode": "100644", "type": "blob", "sha": blob["sha"]})
    tree = gh.call("POST", f"/repos/{FORK}/git/trees", {
        "base_tree": commit["tree"]["sha"],
        "tree": entries,
    })
    new_commit = gh.call("POST", f"/repos/{FORK}/git/commits", {
        "message": message,
        "tree": tree["sha"],
        "parents": [parent],
    })
    if ref is None:
        gh.call("POST", f"/repos/{FORK}/git/refs", {"ref": f"refs/heads/{branch}", "sha": new_commit["sha"]})
    else:
        gh.call("PATCH", f"/repos/{FORK}/git/refs/heads/{branch}", {"sha": new_commit["sha"]})
    print("updated store branch", branch, new_commit["sha"][:12])
    prs = gh.call("GET", f"/repos/{UPSTREAM}/pulls?head=ADaMNoue:{branch}&state=open")
    if isinstance(prs, list) and prs:
        print("PR:", prs[0]["html_url"])
    else:
        print("No open PR for", branch, "- create or reopen it on GitHub")


def main():
    parser = argparse.ArgumentParser(description="Push AIWM source and update the store PR branch")
    parser.add_argument("--out", default=os.environ.get("AIWM_STORE_OUT") or "/root/store-ready/aiwm")
    parser.add_argument("--branch", default=DEFAULT_BRANCH)
    parser.add_argument("--message", default="Sync AI WorkStation Mobile store package from source")
    args = parser.parse_args()
    ensure_clean_git()
    out_dir = pathlib.Path(args.out)
    if not (out_dir / "app.owl").is_file():
        raise SystemExit(f"{out_dir}/app.owl not found; run tools/build_store_owl.py first")
    gh = GitHub(read_token())
    push_source()
    update_store_branch(gh, out_dir, args.branch, args.message)


if __name__ == "__main__":
    main()
