# AI WorkStation Mobile

Mobile/portable version of AI WorkStation — **Ver 0.1.1d**.

A mobile client for the **OpenCode** AI agent (Build agent and other OpenCode agents) running in a standalone Chromium window. The interface is served by the local `server.py` on `127.0.0.1:8741`, and requests to OpenCode are proxied through its local API. The app runs on a phone under Omalauncher and on Arch Linux.

**Repository:** https://github.com/ADaMNoue/ai-workstation-mobile

[Русский](README.ru.md)

## What's new in 0.1.1d

- **Version 0.1.1d**.
- **Language button on the main screen:** the active language flag is a compact button in the top row of the chat screen next to the emoji/settings/attachment buttons; it opens a compact two-column language picker. Languages were removed from the bottom icon bar; themes stay on their own 🎨 tab, and the old saved tab order is migrated automatically.
- **Icon field style:** the 🎨 Themes panel has a new “Icon field style” card with **Normal** and **Transparent** options; the choice is saved in `localStorage` (`aiws-tab-style`).
- **Interface polish:** the language dialog is compact with a Close button; the whole-word translation fix from 0.1.1c remains.

## What's new in 0.1.1c

- **Version 0.1.1c**.
- **Translation fix:** the interface translator now matches whole words only, so short dictionary keys no longer break other words — the weekday abbreviation “Mo” no longer turns “Mobile” into gibberish in the chat header (fixed for Russian, German, Japanese, Chinese and French too).

## What's new in 0.1.1b

- **Version 0.1.1b**.
- **Stability:** one OpenCode version is used everywhere (v2.6.7); `/usr/local/bin/opencode` is linked to it, so the app and background service no longer restart each other with a `version-mismatch`.
- **Memory sync:** `tools/sync_memory.py` requests at most 100 messages per session (API maximum is 200) instead of 1000 — the repeating `400 Bad Request` is gone.
- **No interface flicker:** removed the message fade-in animation, replaced the constantly repainting animated edge-tab gradient with a static frame, throttled streaming Markdown repaints to one per animation frame, and update the top bar/activity metadata only when values actually change.

## What's new in 0.1.1a

- **Version 0.1.1a**.
- **10 graffiti themes:** Street classic, Neon tag, Brick, Toxic, Pink spray, Chrome, Hardcore, Cobalt, Chalk and Spray sunset. They are in the language tab (the flag tab) — the “Interface themes” card right under the language list; the choice is stored in `localStorage` (`oc-chat-graffiti`), and “Standard theme” returns to the usual dark/light look.
- A graffiti theme recolours the whole interface: background, panels, sidebar, text and accent colours; the panel texture is turned off so the colours read as flat spray paint.
- **Learning tab:** the two independent toggles (shared learning of work structure and of memory handling) moved to a separate **Settings → Learning** tab, together with the optional cloud storage path; both are off by default and `run.sh` starts `sync_memory.py` only when one is enabled.
- **Startup:** both side panels are now closed by default and marked hidden in the HTML from the start, so they no longer open and snap shut while the app is loading.
- **Launcher:** `install.sh` plus the `ai-workstation-mobile.desktop` template (version of the Desktop Entry specification, `StartupWMClass`, English comment with a Russian translation, no hard-coded paths).

## What's new in 0.0.1d

- **Version 0.0.1d** — updated interface, README, screenshots and `app.owl`.
- **6 interface languages:** Russian, English, German, Japanese, Chinese and French. The language tab with the flag of the active language is the first one on the left; the choice is stored in `localStorage` and can be set via `?lang=ru|en|de|ja|zh|fr`. English is the default.
- **Balance currency follows the language:** Russian — ₽ (RUB), English — $ (USD), German and French — € (EUR), Japanese — ¥ (JPY), Chinese — ¥ (CNY). Amounts are converted at the Central Bank rates, including the spent amount for the day/week.
- **New “Calculator” tab:** arithmetic `+ − × ÷`, `%`, `±`, decimal point, `C`, `⌫`, `=`; mouse/touch and physical keyboard support.
- **New “PR notifications” tab:** GitHub PR notifications list, unread counter badge, notification reason, time, refresh button and opening the PR in the Android browser. The token is read from `~/.git-credentials` only when the “PR notifications” tab is opened (not at app start); if it is missing or rejected, an error is shown.
- **Bottom tabs:** 7 separate rounded tabs evenly distributed across the screen width: 3 mm from the edges and 3 mm gaps between tabs; the order can be changed by dragging and is saved in the browser.
- **Rectangular indicators:** the circles of the active topic and the work status were replaced with rectangles with 3 mm margins at the top/bottom and 2 mm on the sides of the tab.
- **Security:** a random access token is generated on every start, the token is checked for all requests (including `/config/*`, `/pick-photo`, `/ping`, static files) and `/api/*`; the page uses an HttpOnly cookie.
- **OpenCode only:** the non-working OpenAI-compatible and other HTTP API modes were removed; the old `chat-config.json` is no longer read.
- **Model change:** `opencode.json` is not overwritten if the file cannot be parsed as JSON (for example because of comments); an error is shown instead.
- **Launch reliability:** a single app instance, closing the window no longer reopens it endlessly and stops the local `server.py`, at most one restart is performed when Chromium crashes; the `flock` lock that was previously held by the background server is fixed; the server restarts the OpenCode service itself when the connection drops.
- **Appearance and translation:** translations, tooltips and dynamic strings in all 6 languages, including the greeting, permission and question cards, errors and empty chat; the DonationAlerts QR and the “Silk” texture were converted to readable SVG; screenshots and previews without balance or keys were updated.

## Features

### Chat with OpenCode
- Topics: create, rename, delete, the pinned **“GENERAL”** topic, topic numbering and search.
- Streaming assistant answers, Markdown rendering, separate blocks for user questions and AI WorkStation Mobile answers.
- Question forms with answer options and tool permission requests with “Allow”, “Allow always” and “Reject” buttons.
- Stopping the current run, error handling and session state recovery after reconnecting.
- Russian input: an on-screen Russian keyboard and working with the system keyboard in Chromium for Testing 161 under Wayland.

### Agent activity
- Right panel with assistant reasoning, tool calls, results and execution events.
- Event filters and expandable detail cards.
- Display of the model, agent, duration, cost and tokens of the current run.

### Top usage bar
- The active OpenCode model and quick model switching from a drop-down list.
- DeepSeek balance and daily/weekly spend are converted to the currency of the selected language: Russian — ₽ (RUB), English — $ (USD), German and French — € (EUR), Japanese — ¥ (JPY), Chinese — ¥ (CNY).
- Caching of the last successful data when the OpenCode service is temporarily unavailable.

### Input field and attachments
- Auto-growing input field with a send button and a typing indicator.
- Attachment menu: **Photo from gallery** (via `omalauncher pick` on the phone) and **Attach file**; attachment preview and removal.
- Emoji picker.
- Below the input line the GitHub repository link and the app version are shown.

### Bottom widgets
- Theme tab (🎨): 10 graffiti themes, the standard theme and the “Icon field style” choice (Normal / Transparent).
- Calculator with mouse/touch and keyboard support.
- GitHub PR notifications (list of PR notifications, unread ones, refresh and opening in the browser). The token from `~/.git-credentials` is read only when this tab is opened, not at start.
- Clock and date.
- Weather for the selected city (default city comes from the device time zone and is geocoded; polling pauses while the window is hidden).
- Task calendar.
- Binance crypto pair chart (default `LUNC/USDT`) with pair, interval and refresh rate selection.
- The tabs are separate rounded buttons evenly spread: 3 mm from the screen edges and 3 mm between tabs; the order of the tabs can be changed by dragging and is stored in the browser.
- Widget panels are hidden while the on-screen keyboard is open.

### Appearance
- Light and dark themes.
- Customization of background, font, font size, colors, transparency and borders of individual panels: topics, chat, activity, top and bottom bars.
- Icon field style: Normal or Transparent (saved in `localStorage`).
- Choice of AI WorkStation Mobile and user markers, chat font size setting.
- Interface settings are stored locally in the browser (`localStorage`).

### Connection and security
- Only the local **OpenCode** service is supported: full chat, topics, tools and the event stream (SSE).
- On every start the server creates a random access token and passes it to the page; all requests without the token (including `/config/` and `/pick-photo`) are rejected.
- Automatic start and check of the OpenCode service (`run.sh` and `server.py`) — the app works without an open OpenCode terminal. When the app window is closed, the local `server.py` stops.
- A button to test the connection and to open the app in the Android browser for typing with the system keyboard.
- The interface is translated into 6 languages: Russian, English, German, Japanese, Chinese and French. The active language flag is a compact button in the top row of the chat screen; it opens the compact two-column language picker. The choice is stored in the browser; the language can also be set with `?lang=ru|en|de|ja|zh|fr`.
- Changing the model does not touch `opencode.json` if the file cannot be parsed as JSON (for example, it contains comments); an error is shown.

### Reliability
- Automatic SSE reconnection and repeated API requests.
- Protection against flickering of the topic list and chat during a streaming answer.
- Server and browser start with a single command `./run.sh`.

### Shared learning of work structure and memory handling

In **Settings → Learning** there are two independent toggles:

- **Shared learning of work structure** (`teamLearning`, off by default) — when enabled, the device puts its own `Aiwm_work_structure.md` into the cloud folder `AI Team`, fetches work-structure files of other devices from there (for example `Aiw_work_structure.md`, `Mint_work_structure.md`, or any other `<name>_work_structure.md`) and learns from the summary `TEAM.md`;
- **Shared learning of memory handling** (`memoryLearning`, off by default) — when enabled, the same exchange for `Aiwm_memory_structure.md` and the summary `MEMORY_TEAM.md` (how each agent reads and writes memory, keeps its budget and avoids clutter).

Both can be turned off separately; local files stay. The optional field **Cloud storage** sets your own cloud folder (an rclone path such as `AI Work Station/AI Work Station Cloud`); inside it the `AI Team` folder is used. When both modes are off (the default), `run.sh` does not start `tools/sync_memory.py` and no upload/fetch happens.

### Support the project
- DonationAlerts link and QR code in the side panel and in **General settings → About**.

https://www.donationalerts.com/r/adamnoue

![DonationAlerts QR](donationalerts-qr.svg)

## Installation (Arch Linux / Omalauncher)

Install from a terminal:

```bash
git clone https://github.com/ADaMNoue/ai-workstation-mobile.git
cd ai-workstation-mobile
sh install.sh
```

`install.sh` copies the app to `~/.local/share/ai-workstation-mobile`, marks `run.sh` executable and adds a launcher shortcut `~/.local/share/applications/ai-workstation-mobile.desktop` — an Omalauncher / application-menu entry **AI WorkStation Mobile** with the app icon (`StartupWMClass` matches the Chromium window, no duplicate icon). Options: `sh install.sh --no-desktop` (files only), `sh install.sh --uninstall` (remove the app and the shortcut). To run straight from the clone without installing: `./run.sh`.

Manual alternative: copy `ai-workstation-mobile.desktop` to `~/.local/share/applications/` and replace `@APP_DIR@` in `Exec=`, `TryExec=`, `Icon=` with the absolute path to the app folder (`sed "s|@APP_DIR@|/path/to/ai-workstation-mobile|g"`).

If the browser did not open automatically, open `http://127.0.0.1:8741` (the port can be changed via `OPENCODE_CHAT_PORT`).

### First-time setup key `AIWM1-…`

The key is generated from the sources with:

```bash
python3 tools/make_setup_key.py --provider deepseek --model deepseek-flash --label "My phone"
```

Paste the resulting `AIWM1-…` string into the app: **Settings → Connection → AIWM setup key → Apply key**. The app writes the model `deepseek/deepseek-flash` into `~/.config/opencode/opencode.json` (the rest of the configuration, including existing `instructions`, is preserved) and switches the last active OpenCode session to it. The setup key does not add any `~/AI Memory` instructions. The key does not contain the DeepSeek API key and does not send anything to the internet.

If OpenCode does not have a DeepSeek API key yet, the app reports it. Paste the key into the **DeepSeek API key** field and press **Save DeepSeek key** — AIWM stores it in OpenCode via `POST /api/credential` (OpenCode v2.6.7+ required). The API key is not written into AIWM settings, is not shown in the interface and is not committed to this repository. For OpenCode older than v2.6.7 use `/connect` or `opencode auth login deepseek --method key`.

Automation API:

- `GET /config/setup` — the current saved set of settings and whether a DeepSeek key exists in OpenCode;
- `POST /config/setup` with `{"key":"AIWM1-…"}` — apply the setup key;
- `POST /config/deepseek-key` with `{"apiKey":"…"}` — save the DeepSeek API key to OpenCode (local request with the AIWM token only).

## Shared memory via Yandex Disk

AIWM can read the shared AI WorkStation memory and upload the phone conversation into the cloud folder `AI Work Station Cloud/AI Memory`. This requires a configured `rclone` with the `yandex` remote and the cloud folder:

```bash
pacman -S --needed rclone
rclone config
```

In the wizard choose `yandex`, leave `client_id` and `client_secret` empty and complete the browser login. Check:

```bash
rclone lsd 'yandex:AI Work Station'
rclone ls 'yandex:AI Work Station/AI Work Station Cloud/AI Memory'
```

Memory files on the phone live in `~/AI Memory`. When at least one Learning toggle is enabled, `run.sh` launches `tools/sync_memory.py --loop` (if `rclone` is installed). The script:

- fetches updated files from `yandex:AI Work Station/AI Work Station Cloud/AI Memory` into `~/AI Memory` (`rclone copy --update`, without deleting local files);
- exports OpenCode sessions to `PHONE-LATEST.md` (last 24 messages) and `PHONE-HISTORY.md` (full text history);
- uploads these two files back to the cloud `AI Memory`;
- does not upload reasoning, tool calls, system messages and child sessions;
- rebuilds its own work structure `Aiwm_work_structure.md` (who I am, what I can do, how I work, rules) and uploads it to the separate cloud folder `AI Team`; from there it also fetches other devices' structures (`Aiw_work_structure.md`, `Mint_work_structure.md` — read-only, never modified).

OpenCode can read `MEMORY.md`, `INDEX.md`, `WORKLOG.md`, `TEAM.md`, `MEMORY_TEAM.md`, `JOURNAL.md`, `DSH-LATEST.md`, `AIW-LATEST.md`, `PHONE-LATEST.md`, `MINT-LATEST.md` and `DIAGNOSTICS.md` via the `instructions` array in `opencode.json`; these paths are **not** added automatically by the setup key — add them manually if you use this optional memory setup. `INDEX.md` is the catalog of small memory blocks (`blocks/*.md` are read on demand). `WORKLOG.md` is the detailed AIW work log: what was done step by step, how it was tested and which lessons were learned (`lessons`); full records are in `WORKLOG.jsonl` (one line — one JSON). `TEAM.md` is the summary of the work structures of all agents (AIW, AIWM, AIWL): how each is arranged, what it can do, how it learns from the others; the Windows PC rebuilds it. `MEMORY_TEAM.md` is the summary of how agents work with memory and optimize it. The phone learns from this log: it reads fresh records and the lessons summary before work, and goes to `WORKLOG.jsonl` for task details. Windows AIW imports `PHONE-LATEST.md`/`PHONE-HISTORY.md` from the cloud into the local `AI Memory` during cloud sync, and AIW and DSH include the latest phone messages in the context.

Manual single cycle:

```bash
python3 tools/sync_memory.py --once
```

## Dependencies

- `python3` (standard library)
- `curl`
- a Chromium-based browser
- for the full chat: OpenCode (`opencode`) and the running OpenCode service
- for “Photo from gallery” on the phone: `omalauncher` (`omalauncher pick` command)

## Important: Russian input and Chromium for Testing 161

In **Chromium 159 and older under Wayland** Russian letters typed with the phone's system keyboard do not reach the page: omalauncher sends characters outside the basic US layout through fallback xkb layout slots with codes above `evdev KEY_MAX`, and Chromium drops such codes and does not re-read keymap updates (details — omalauncher issue: https://github.com/SimonSchubert/omalauncher/issues/411). Because of this only Latin letters, digits and punctuation appear in the input field, while Cyrillic is “lost”.

**The fix requires Chromium for Testing 161 (Chrome for Testing 161):**

- install Chrome for Testing 161, for example to `/opt/chromium-161/` (via `npx @puppeteer/browsers install chrome@161.0.8219.4 --path /opt/chromium-161`, or download from https://googlechromelabs.github.io/chrome-for-testing/);
- point `chromium` in `PATH` (for example a wrapper `/usr/local/bin/chromium`) to `/opt/chromium-161/chrome`:
  ```sh
  #!/bin/sh
  exec /opt/chromium-161/chrome --user-data-dir="${CHROMIUM_USER_DATA_DIR:-$HOME/.config/chromium}" "$@"
  ```
- `run.sh` already passes the flags to hide the Chrome for Testing banner and service infobars:
  - `--chrome-for-testing-config=$DIR/chrome-for-testing-config.json` (with `enableUserEducationUI: false` etc.);
  - `--no-first-run --no-default-browser-check --disable-infobars --disable-session-crashed-bubble`;
  - `--ozone-platform=wayland` when running under Wayland.

With Chromium for Testing 161 Russian input from the system keyboard works normally. Without this browser version only the workaround remains (Latin layout + conversion to Russian or the on-screen keyboard).

## Files

- `server.py` — local HTTP server: static files, OpenCode API proxy, limits/weather/chart, photo picker, OpenCode service autostart.
- `app.js`, `style.css`, `index.html` — the app interface.
- `run.sh` — starts the server and Chromium.
- `chrome-for-testing-config.json` — Chrome for Testing config (hides the test banner).
- `donationalerts-qr.svg` — support project QR code.
- `silk.svg` — “Silk” texture.
