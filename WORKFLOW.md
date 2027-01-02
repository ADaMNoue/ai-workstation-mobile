# Source → phone → store workflow

`/root/ai-workstation-mobile` is the single source of truth.

## Files

- Root files (`server.py`, `run.sh`, `index.html`, `style.css`, `app.js`, assets, `tools/`, `tests/`, `README*.md`) — application source.
- `store/app.base.owl` — OWL wrapper: metadata, stores strings, launcher UI / install screen, with `{{INSTALL_RUNS}}` placeholder.
- `store/README.md`, `store/preview.png`, `store/previews/` — store listing text and previews.
- `/root/store-ready/aiwm/` and `/root/.local/share/ai-workstation-mobile/` are generated/copied outputs — do not edit them by hand.

## After any code or UI change

```sh
aiwm-sync
```

or:

```sh
cd /root/ai-workstation-mobile
sh tools/sync_all.sh
```

It rebuilds `/root/store-ready/aiwm/app.owl` and assets from source, updates the installed phone copy, and runs all AIWM tests and `owl.jar review` (if `/tmp/opencode/owl.jar` exists).

## Publishing source + store PR

Commit source changes first, make sure the GitHub token is in `~/.git-credentials` or `GITHUB_TOKEN`, then:

```sh
aiwm-sync --publish
```

This pushes `master` to `ADaMNoue/ai-workstation-mobile` and uploads the freshly generated `app.owl`, README and previews to the open store PR branch `update-ai-workstation-mobile-0-1-1d` in `ADaMNoue/omarchy-widgets`.

## Handling store review remarks

1. Apply every fix to the source files (and to `store/app.base.owl` / `store/README.md` if the remark is about metadata, strings or listing text).
2. Run `aiwm-sync` to rebuild everything; verify tests and `owl-review`.
3. Commit source changes and run `aiwm-sync --publish`.
4. Never patch `/root/store-ready/aiwm/app.owl`, the GitHub `app.owl` or the installed copy separately — regenerate and update all of them through the script so review fixes are never lost.
