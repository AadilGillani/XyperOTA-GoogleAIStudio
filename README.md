# XyperOTA (Web Edition)

Free, open-source HyperOS companion for **Xiaomi, Redmi, and POCO** phones by Aadil Gillani (`AadilGillani/xyperota`), rewritten as a **React + TypeScript + Vite + Tailwind CSS** web application.

## What’s Included
- **Overview** — Device profile switcher, HyperOS build & update check against real `roms.json`, quick cards for System APKs and ROM Scout.
- **System APKs** — Real attached catalog (`32 apps`, `503 versions`: `477 Universal / China`, `15 China`, `11 Global`, updated `2026-12-29`), region/category/sort filters, honest indexing state for `com.miui.videoplayer`, full version history modal with Previous/Next navigation, clean & legacy deep links (`/system-apps/:pkg/:ver` & `?package=...&version=...`), official `xyperota.app` share links, and honest own-server download states (`pending_own_server` until hosted). No third-party mirror links or source credits.
- **Apps & APK/DEX Inspector** — Client-side binary inspector for local `.apk`, `.dex`, and `.zip` files (strings, codename watchwords, tracker SDK signatures, permissions, smali-style class descriptors, hex preview, MD5/SHA-256).
- **ROM Scout (built-in module)** — On-device file scanner, hedged discovery leads (`bianzhong`, `yongan`, `taian`, `springcm`, `dallas`, `chengde`, `kyanite`, `crest`, with `meteor` kept **`on_hold`**), ROM dump queue preview, 676-code lookup, scan history, JSON/Markdown export, and Tier C API contract docs.
- **Communities** — Alphabetical, member-count-safe directory (counts hidden when `null`), joined/topic/phone filters, post creation with build auto-fill & star rating, voting, threaded replies, Terms, and deletion info.
- **Tools Directory (39 tools)** —
  - *Updates & ROMs*: ROM Browser (`roms.json`, 44 builds), HyperOS 4 Rollout, Rollout Alerts, Update Doctor, Before You Update checklist, Verify ROM (real chunked MD5 + SHA-256), Anti-Rollback `CURRENT_ANTI_VER` parser, Flashing Guides, News (`news.json`).
  - *Xiaomi Library*: Phones Library (`phones.json`, 22 phones with 3-way compare), Upcoming Phones (`device_codes.json`, 14 upcoming + cancelled/rumours), Interactive Model & Build Decoder, 676-code AA–ZZ grid, Codename Explorer, Secret Dialer Codes (`secret_codes.json`), EOL List, GCam notes, Specs & Support/AER.
  - *Fixes, Debloat & Health*: Debloater (ADB script generator + `turbo-enhancer-debloat-1` JSON profiles), Undo Log, Ads Wizard (12-step checklist), Hidden Settings, Hardware Tests (screen cycle, touch grid, Web Audio tone, Vibration API), CPU Heat Check, Device Check score, Battery status, File Diff Workshop.
  - *Owner-Only (noindex UI shell)*: Internal Tracker (watchlist `rothko`/`corot`) & Firmware Dumps Browser — auth-gated with **zero hardcoded passwords or hashes**.
- **Settings** — HyperOS / Classic UI styles, System / Light / Dark / AMOLED modes, 8 accent colours (default Xyper Blue `#2f7bff`), 7 languages with RTL support (`en`, `ur`, `hi`, `zh`, `tr`, `ar`, `system`), Telegram channel directory, changelog (`changelog.md`), legal notice, and 7-tap Developer settings unlock.

## Bundled Real Data
- `public/assets/aistudio/system-apps_e7f12302.json` — **32 apps**, **503 versions** (`477 Universal / China`, `15 China`, `11 Global`, updated `2026-12-29`; `com.miui.videoplayer` currently has 0 indexed versions)
- `public/data/roms.json` — 44 HyperOS/MIUI ROM releases with MD5 checksums
- `public/data/phones.json` — 22 Xiaomi, Redmi & POCO phone specifications
- `public/data/device_codes.json` — 676 AA–ZZ device codes, 14 upcoming devices, 3 cancelled/paused, 5 rumours
- `public/data/decoder.json`, `secret_codes.json`, `news.json`, `changelog.md`, `links.json`

## Environment Variables
Copy `.env.example` to `.env` if connecting real backend services. Never commit secrets, service-role keys, bot tokens, or signing keys.
- `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` — Communities sync & owner-only Supabase Auth allow-list
- `VITE_ROM_SCOUT_API_URL` — Authenticated ROM dump worker API
- `VITE_GA4_ID` / `VITE_ADSENSE_CLIENT` — Optional analytics & policy-safe ads

## Honest Web vs Android/Server Notes
- **Native Android features**: Shizuku/ADB execution, `PackageManager` installed-app scanning, and direct APK installation require the native Android edition (`com.aadil.turboenhancer` / `.full`). The web app provides safe browser equivalents (ADB command export, local file picker APK/DEX scanning, real client-side hashing).
- **System-app icons & APKs**: PNG icon files (`icons/*.png`) were not attached, so clean letter avatars using each entry's `iconLetter` are rendered. APK binaries are not yet hosted on `xyperota.app` servers, so all versions honestly show `Download coming to XyperOTA servers`.
- **No stable APK release claimed**: Displayed version stays `0.9.1` (`Test build 61 (pre-release)`).

## Scripts
```bash
npm install
npm run dev      # Dev server on http://localhost:3000
npm run build    # Production bundle
npm run lint     # TypeScript check (tsc --noEmit)
```

Independent project, not affiliated with, endorsed, or sponsored by Xiaomi.
