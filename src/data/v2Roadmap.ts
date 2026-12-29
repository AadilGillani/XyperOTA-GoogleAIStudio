export type RoadmapStatus = 'live' | 'web_bridge' | 'server_api' | 'native_apk';

export interface RoadmapFeatureItem {
  id: string;
  suite: string;
  title: string;
  version: 'v1.0' | 'v1.5' | 'v1.6' | 'v1.7' | 'v1.8' | 'v1.9' | 'v2.0';
  status: RoadmapStatus;
  platform: 'AW' | 'A' | 'W';
  summary: string;
}

/**
 * Complete v1.5 (100 features) + v2.0 (101–180) roadmap registry.
 * Honest statuses only — never claims native Shizuku, JADX, or server ROM dumps
 * execute inside a browser preview without their native/backend host.
 */
export const V2_ROADMAP_FEATURES: RoadmapFeatureItem[] = [
  // v1.5 — Section 1: Empty Manager (EM-01..EM-14)
  { id: 'EM-01', suite: 'Empty Manager', title: 'Empty app scan', version: 'v1.0', status: 'native_apk', platform: 'A', summary: 'Lists installed system apps and flags empty data.' },
  { id: 'EM-02', suite: 'Empty Manager', title: 'Outdated system app detection', version: 'v1.0', status: 'web_bridge', platform: 'A', summary: 'Compares versions against 32-app / 503-version dataset.' },
  { id: 'EM-03', suite: 'Empty Manager', title: 'Disabled app list', version: 'v1.0', status: 'native_apk', platform: 'A', summary: 'Lists currently disabled system apps.' },
  { id: 'EM-04', suite: 'Empty Manager', title: 'Safety rating per app', version: 'v1.0', status: 'live', platform: 'AW', summary: 'Recommended / Advanced / Expert / Unsafe ratings in Debloater.' },
  { id: 'EM-05', suite: 'Empty Manager', title: 'Remove for current user', version: 'v1.5', status: 'web_bridge', platform: 'A', summary: 'Exports pm uninstall --user 0 ADB scripts; live via Shizuku APK.' },
  { id: 'EM-06', suite: 'Empty Manager', title: 'Freeze app', version: 'v1.5', status: 'web_bridge', platform: 'A', summary: 'Safe freeze profile presets; live via Shizuku APK.' },
  { id: 'EM-07', suite: 'Empty Manager', title: 'One-tap undo', version: 'v1.5', status: 'live', platform: 'A', summary: 'Undo Log records every change and revert command.' },
  { id: 'EM-08', suite: 'Empty Manager', title: 'Storage breakdown', version: 'v1.0', status: 'native_apk', platform: 'A', summary: 'Native APK/data size breakdown per system app.' },
  { id: 'EM-09', suite: 'Empty Manager', title: 'Safe-mode profiles', version: 'v2.0', status: 'live', platform: 'A', summary: 'Safe / Moderate / Aggressive presets in Gaming & Debloat tools.' },
  { id: 'EM-10', suite: 'Empty Manager', title: 'Change history log', version: 'v1.5', status: 'live', platform: 'A', summary: 'Timestamped Undo Log stored locally.' },
  { id: 'EM-11', suite: 'Empty Manager', title: 'Dry-run preview', version: 'v1.5', status: 'live', platform: 'A', summary: 'Preview exact ADB commands before running.' },
  { id: 'EM-12', suite: 'Empty Manager', title: 'Reboot-required notice', version: 'v1.5', status: 'live', platform: 'A', summary: 'Clear warnings on core HyperOS package tweaks.' },
  { id: 'EM-13', suite: 'Empty Manager', title: 'Community safety votes', version: 'v2.0', status: 'server_api', platform: 'AW', summary: 'Model-scoped votes backed by Supabase.' },
  { id: 'EM-14', suite: 'Empty Manager', title: 'Unknown-app flag', version: 'v1.0', status: 'native_apk', platform: 'A', summary: 'Flags OEM packages missing from rating DB.' },

  // v1.5 — Section 2: VIP Tier (VP-01..VP-10)
  { id: 'VP-01', suite: 'VIP Tier', title: 'VIP subscription ($2 ad-free)', version: 'v1.5', status: 'native_apk', platform: 'A', summary: 'Planned optional Play Billing tier; safety stays free.' },
  { id: 'VP-02', suite: 'VIP Tier', title: 'Ad-free mode', version: 'v1.5', status: 'native_apk', platform: 'A', summary: 'Removes ads for supporters.' },
  { id: 'VP-03', suite: 'VIP Tier', title: 'Early access channel', version: 'v1.5', status: 'server_api', platform: 'A', summary: 'Pre-release builds via GitHub Releases.' },
  { id: 'VP-04', suite: 'VIP Tier', title: 'Priority support queue', version: 'v2.0', status: 'server_api', platform: 'W', summary: 'Supporter ticket routing.' },
  { id: 'VP-05', suite: 'VIP Tier', title: 'Exclusive ROM changelog archive', version: 'v1.5', status: 'live', platform: 'AW', summary: 'Full local changelogs in ROM Browser.' },
  { id: 'VP-06', suite: 'VIP Tier', title: 'Supporter badge', version: 'v1.5', status: 'server_api', platform: 'W', summary: 'Profile badge in Communities.' },
  { id: 'VP-07', suite: 'VIP Tier', title: 'Custom colour themes', version: 'v2.0', status: 'live', platform: 'A', summary: '8 accent colours + HyperOS/Classic + AMOLED.' },
  { id: 'VP-08', suite: 'VIP Tier', title: 'Grace period handling', version: 'v1.5', status: 'server_api', platform: 'AW', summary: 'Play Billing grace period flow.' },
  { id: 'VP-09', suite: 'VIP Tier', title: 'Gift codes', version: 'v2.0', status: 'server_api', platform: 'AW', summary: 'Optional redeem codes.' },
  { id: 'VP-10', suite: 'VIP Tier', title: 'Beta feedback form', version: 'v1.0', status: 'live', platform: 'W', summary: 'Feedback via Communities & GitHub issues.' },

  // v1.5 — Section 3: App Manager (AM-01..AM-12)
  { id: 'AM-01', suite: 'App Manager', title: 'Install APK', version: 'v1.5', status: 'native_apk', platform: 'A', summary: 'Requires Android package installer permission.' },
  { id: 'AM-02', suite: 'App Manager', title: 'Update single app', version: 'v1.5', status: 'server_api', platform: 'A', summary: 'Own-server pending downloads in System APKs.' },
  { id: 'AM-03', suite: 'App Manager', title: 'Roll back system app', version: 'v2.0', status: 'live', platform: 'A', summary: 'Uninstall-updates safety guide.' },
  { id: 'AM-04', suite: 'App Manager', title: 'Full version history', version: 'v1.5', status: 'live', platform: 'AW', summary: '503 real versions across 32 system apps.' },
  { id: 'AM-05', suite: 'App Manager', title: 'APK signature check', version: 'v1.0', status: 'web_bridge', platform: 'A', summary: 'SHA-256 hash & EXPECTED_SIGNER lab; native cert check in APK.' },
  { id: 'AM-06', suite: 'App Manager', title: 'Permission viewer', version: 'v1.0', status: 'live', platform: 'A', summary: 'Real local APK/DEX permission matcher.' },
  { id: 'AM-07', suite: 'App Manager', title: 'Risky permission flag', version: 'v1.5', status: 'live', platform: 'A', summary: 'Tracker & sensitive permission highlights.' },
  { id: 'AM-08', suite: 'App Manager', title: 'Batch update queue', version: 'v1.5', status: 'native_apk', platform: 'A', summary: 'Sequential install queue on native Android.' },
  { id: 'AM-09', suite: 'App Manager', title: 'Pause & resume downloads', version: 'v1.5', status: 'native_apk', platform: 'A', summary: 'Resumable downloads via native manager.' },
  { id: 'AM-10', suite: 'App Manager', title: 'Changelog per app', version: 'v1.5', status: 'live', platform: 'AW', summary: 'Per-version notes + diff comparator.' },
  { id: 'AM-11', suite: 'App Manager', title: 'Uninstall user app', version: 'v1.0', status: 'native_apk', platform: 'A', summary: 'Native Android uninstall intent.' },
  { id: 'AM-12', suite: 'App Manager', title: 'Own-server source policy', version: 'v2.0', status: 'live', platform: 'A', summary: 'Strictly xyperota.app own-server URLs.' },

  // v1.5 — Section 4: Accounts (AC-01..AC-10)
  { id: 'AC-01', suite: 'Accounts', title: 'Google Sign-In', version: 'v1.0', status: 'server_api', platform: 'AW', summary: 'Via Supabase Auth once backend env vars are linked.' },
  { id: 'AC-02', suite: 'Accounts', title: 'Web OAuth options', version: 'v1.5', status: 'server_api', platform: 'W', summary: 'Android-only app; web auth via Supabase.' },
  { id: 'AC-03', suite: 'Accounts', title: 'Phone / OTP sign-in', version: 'v1.5', status: 'server_api', platform: 'AW', summary: 'Optional Supabase SMS provider.' },
  { id: 'AC-04', suite: 'Accounts', title: 'Username profile', version: 'v1.0', status: 'live', platform: 'W', summary: 'Local author profile in Communities.' },
  { id: 'AC-05', suite: 'Accounts', title: 'Synced preferences', version: 'v1.5', status: 'web_bridge', platform: 'AW', summary: 'Local JSON backup/restore live; cloud sync via Supabase.' },
  { id: 'AC-06', suite: 'Accounts', title: 'Device profiles', version: 'v1.0', status: 'live', platform: 'AW', summary: '6 switchable Xiaomi/Redmi/POCO profiles.' },
  { id: 'AC-07', suite: 'Accounts', title: 'Data export (JSON)', version: 'v1.0', status: 'live', platform: 'W', summary: 'Real one-click download of all local data.' },
  { id: 'AC-08', suite: 'Accounts', title: 'Account & data deletion', version: 'v1.0', status: 'live', platform: 'AW', summary: 'Local wipe tool + Supabase deletion policy modal.' },
  { id: 'AC-09', suite: 'Accounts', title: 'Two-factor authentication', version: 'v2.0', status: 'server_api', platform: 'AW', summary: 'Supabase MFA option.' },
  { id: 'AC-10', suite: 'Accounts', title: 'Session management', version: 'v1.5', status: 'server_api', platform: 'W', summary: 'Active session controls via Supabase Auth.' },

  // v1.5 — Section 5: Update & ROM Tracking (U-01..U-10)
  { id: 'U-01', suite: 'Updates & ROMs', title: 'Own-server update registry', version: 'v1.0', status: 'live', platform: 'AW', summary: 'Strict xyperota.app registry with zero third-party credit.' },
  { id: 'U-02', suite: 'Updates & ROMs', title: 'Region filter', version: 'v1.5', status: 'live', platform: 'AW', summary: 'Global / China / Universal/China filter in System APKs.' },
  { id: 'U-03', suite: 'Updates & ROMs', title: 'Changelog diff', version: 'v2.0', status: 'live', platform: 'AW', summary: 'Side-by-side System App Version Diff tool.' },
  { id: 'U-04', suite: 'Updates & ROMs', title: 'Home-screen widget', version: 'v1.5', status: 'native_apk', platform: 'A', summary: 'Android AppWidgetProvider in native edition.' },
  { id: 'U-05', suite: 'Updates & ROMs', title: 'ROM archive', version: 'v1.5', status: 'live', platform: 'AW', summary: '44 real HyperOS & MIUI builds with MD5.' },
  { id: 'U-06', suite: 'Updates & ROMs', title: 'Codename lookup', version: 'v1.0', status: 'live', platform: 'AW', summary: '676-code AA–ZZ grid + searchable codenames.' },
  { id: 'U-07', suite: 'Updates & ROMs', title: 'Model-to-codename decoder', version: 'v1.0', status: 'live', platform: 'AW', summary: 'Interactive tappable Model & Build Decoder.' },
  { id: 'U-08', suite: 'Updates & ROMs', title: 'Build alert preferences', version: 'v1.5', status: 'live', platform: 'AW', summary: 'Rollout Alerts region preferences.' },
  { id: 'U-09', suite: 'Updates & ROMs', title: 'Rollout tracker', version: 'v2.0', status: 'live', platform: 'AW', summary: 'HyperOS 4 eligibility & rollout tracker.' },
  { id: 'U-10', suite: 'Updates & ROMs', title: 'Build compare view', version: 'v2.0', status: 'live', platform: 'AW', summary: 'ROM Diff Visualizer comparing two builds side-by-side.' },

  // v1.5 — Section 6: Communities (CM-01..CM-12)
  { id: 'CM-01', suite: 'Communities', title: 'Alphabetical per-model boards', version: 'v1.0', status: 'live', platform: 'AW', summary: '11 boards sorted safely A–Z (never by member_count).' },
  { id: 'CM-02', suite: 'Communities', title: 'Threaded replies', version: 'v1.0', status: 'live', platform: 'AW', summary: 'Nested replies inside every post.' },
  { id: 'CM-03', suite: 'Communities', title: 'Upvote & downvote', version: 'v1.0', status: 'live', platform: 'AW', summary: 'Live post voting.' },
  { id: 'CM-04', suite: 'Communities', title: 'Pinned posts', version: 'v1.0', status: 'server_api', platform: 'AW', summary: 'Moderator-pinned announcements.' },
  { id: 'CM-05', suite: 'Communities', title: 'Report content', version: 'v1.0', status: 'server_api', platform: 'AW', summary: 'Moderation report queue via Supabase.' },
  { id: 'CM-06', suite: 'Communities', title: 'Block user', version: 'v1.0', status: 'server_api', platform: 'AW', summary: 'User block list.' },
  { id: 'CM-07', suite: 'Communities', title: 'Device verification badge', version: 'v1.5', status: 'native_apk', platform: 'A', summary: 'Checks Build.DEVICE natively.' },
  { id: 'CM-08', suite: 'Communities', title: 'Moderator role per board', version: 'v1.5', status: 'server_api', platform: 'W', summary: 'Supabase RLS board moderators.' },
  { id: 'CM-09', suite: 'Communities', title: 'Post search', version: 'v1.5', status: 'live', platform: 'AW', summary: 'Instant search across title, body & build.' },
  { id: 'CM-10', suite: 'Communities', title: 'Image upload with scan', version: 'v1.5', status: 'server_api', platform: 'AW', summary: 'EXIF stripping before upload.' },
  { id: 'CM-11', suite: 'Communities', title: 'Rate-limit posting', version: 'v1.0', status: 'server_api', platform: 'AW', summary: 'Enforced in Supabase SQL policies.' },
  { id: 'CM-12', suite: 'Communities', title: 'Edit & delete own post', version: 'v1.0', status: 'server_api', platform: 'AW', summary: 'Author-scoped edit/delete.' },

  // v1.5 — Section 7: Notifications (NT-01..NT-05)
  { id: 'NT-01', suite: 'Notifications', title: 'Push notifications', version: 'v1.0', status: 'server_api', platform: 'AW', summary: 'FCM in native APK + Telegram channels.' },
  { id: 'NT-02', suite: 'Notifications', title: 'Reply & mention alerts', version: 'v1.0', status: 'server_api', platform: 'AW', summary: 'Community inbox worker.' },
  { id: 'NT-03', suite: 'Notifications', title: 'Quiet hours', version: 'v1.0', status: 'native_apk', platform: 'A', summary: 'Scheduled DND window.' },
  { id: 'NT-04', suite: 'Notifications', title: 'Per-topic toggles', version: 'v1.0', status: 'live', platform: 'AW', summary: 'Region & channel preferences.' },
  { id: 'NT-05', suite: 'Notifications', title: 'Email digest', version: 'v2.0', status: 'server_api', platform: 'W', summary: 'Optional weekly email summary.' },

  // v1.5 — Section 8: Admin & Moderation (MD-01..MD-07)
  { id: 'MD-01', suite: 'Admin & Mod', title: 'Moderator dashboard', version: 'v1.0', status: 'server_api', platform: 'W', summary: 'Owner-only auth-gated UI shell ready.' },
  { id: 'MD-02', suite: 'Admin & Mod', title: 'Moderator action log', version: 'v1.0', status: 'server_api', platform: 'W', summary: 'Audit log table in Supabase schema.' },
  { id: 'MD-03', suite: 'Admin & Mod', title: 'Ban & suspend', version: 'v1.0', status: 'server_api', platform: 'W', summary: 'Role-gated moderation actions.' },
  { id: 'MD-04', suite: 'Admin & Mod', title: 'Feature flags', version: 'v1.5', status: 'server_api', platform: 'W', summary: 'Remote rollout flags.' },
  { id: 'MD-05', suite: 'Admin & Mod', title: 'Privacy-safe GA4 analytics', version: 'v1.5', status: 'live', platform: 'W', summary: 'Wired via VITE_GA4_ID without cookies/dark patterns.' },
  { id: 'MD-06', suite: 'Admin & Mod', title: 'Crash report view', version: 'v1.0', status: 'native_apk', platform: 'W', summary: 'Crash log viewer in APK edition.' },
  { id: 'MD-07', suite: 'Admin & Mod', title: 'Content filter rules', version: 'v1.5', status: 'server_api', platform: 'W', summary: 'Automated word-list screening.' },

  // v1.5 — Section 9: Monetisation (MN-01..MN-06)
  { id: 'MN-01', suite: 'Monetisation', title: 'Policy-safe ad placement rules', version: 'v1.5', status: 'live', platform: 'A', summary: 'Zero ads inside debloat, update, or post flows.' },
  { id: 'MN-02', suite: 'Monetisation', title: 'Regional ad consent prompt', version: 'v1.5', status: 'server_api', platform: 'A', summary: 'Required UMP prompt in Play build.' },
  { id: 'MN-03', suite: 'Monetisation', title: 'AdSense publisher registration', version: 'v1.5', status: 'live', platform: 'A', summary: 'Wired safely via VITE_ADSENSE_CLIENT.' },
  { id: 'MN-04', suite: 'Monetisation', title: 'Support / donation link', version: 'v1.0', status: 'live', platform: 'W', summary: 'Non-intrusive ecosystem links.' },
  { id: 'MN-05', suite: 'Monetisation', title: 'Web supporter option', version: 'v2.0', status: 'server_api', platform: 'W', summary: 'Optional external web tier.' },
  { id: 'MN-06', suite: 'Monetisation', title: 'Ad-free trial', version: 'v1.5', status: 'native_apk', platform: 'A', summary: 'Optional Play Billing trial.' },

  // v1.5 — Section 10: Core v2.0 (V2-01..V2-10)
  { id: 'V2-01', suite: 'Core v2.0', title: 'Settings backup & restore', version: 'v2.0', status: 'live', platform: 'A', summary: 'Full JSON export & import in Ecosystem hub.' },
  { id: 'V2-02', suite: 'Core v2.0', title: 'Offline bundled datasets', version: 'v2.0', status: 'live', platform: 'A', summary: 'All ROM/phone/code/system-app JSONs bundled locally.' },
  { id: 'V2-03', suite: 'Core v2.0', title: 'Urdu localisation + RTL', version: 'v2.0', status: 'live', platform: 'AW', summary: 'Full RTL Urdu & Arabic switcher persisted.' },
  { id: 'V2-04', suite: 'Core v2.0', title: 'Additional language packs', version: 'v2.0', status: 'live', platform: 'AW', summary: 'EN, UR, HI, ZH-CN, TR, AR + System Default.' },
  { id: 'V2-05', suite: 'Core v2.0', title: 'Read-only API contract', version: 'v2.0', status: 'live', platform: 'W', summary: 'Tier C ROM Scout API docs in ROM Scout.' },
  { id: 'V2-06', suite: 'Core v2.0', title: 'Developer docs', version: 'v2.0', status: 'live', platform: 'W', summary: 'README + RELEASE_WORKFLOW.md + COMMUNITIES_SETUP.md.' },
  { id: 'V2-07', suite: 'Core v2.0', title: 'Accessibility pass', version: 'v2.0', status: 'live', platform: 'A', summary: 'Elder/Simple Mode + Accessibility Audit tool.' },
  { id: 'V2-08', suite: 'Core v2.0', title: 'Dark & AMOLED themes', version: 'v1.5', status: 'live', platform: 'A', summary: 'System, Light, Dark & pure black AMOLED.' },
  { id: 'V2-09', suite: 'Core v2.0', title: 'Import device list', version: 'v2.0', status: 'live', platform: 'W', summary: 'Via JSON backup restore.' },
  { id: 'V2-10', suite: 'Core v2.0', title: 'Open-source APK build docs', version: 'v1.5', status: 'live', platform: 'W', summary: 'GitHub Actions release-apk.yml + docs/RELEASE_WORKFLOW.md.' },

  // v2.0 R&D — K. HyperOS Intelligence (101–110)
  { id: 'K101', suite: 'K. HyperOS Intelligence', title: 'HyperOS feature-flag explorer', version: 'v1.6', status: 'live', platform: 'AW', summary: 'Explained read-only HyperOS toggle catalog.' },
  { id: 'K102', suite: 'K. HyperOS Intelligence', title: 'System-app changelog diff', version: 'v1.6', status: 'live', platform: 'AW', summary: 'Compare any 2 real versions across 32 apps / 503 versions.' },
  { id: 'K103', suite: 'K. HyperOS Intelligence', title: 'Region-conversion risk checker', version: 'v1.6', status: 'live', platform: 'AW', summary: 'Global↔China↔EEA↔India band/NFC/eSIM warnings.' },
  { id: 'K104', suite: 'K. HyperOS Intelligence', title: 'Bootloader-unlock readiness diary', version: 'v1.6', status: 'live', platform: 'AW', summary: 'Local persistent checklist & wait-period tracker (no bypass).' },
  { id: 'K105', suite: 'K. HyperOS Intelligence', title: 'Mi Account / Xiaomi Cloud check', version: 'v1.6', status: 'live', platform: 'AW', summary: 'Sync, Find Device & backup readiness checklist.' },
  { id: 'K106', suite: 'K. HyperOS Intelligence', title: 'HyperIsland bridge settings', version: 'v1.6', status: 'native_apk', platform: 'A', summary: 'Supported devices only; never fakes an island.' },
  { id: 'K107', suite: 'K. HyperOS Intelligence', title: 'Second Space / Dual Apps auditor', version: 'v1.6', status: 'live', platform: 'AW', summary: 'Safe guide & cleanup checklist.' },
  { id: 'K108', suite: 'K. HyperOS Intelligence', title: 'Floating windows / sidebar organizer', version: 'v1.6', status: 'native_apk', platform: 'A', summary: 'Per-app floating shortcuts on native Android.' },
  { id: 'K109', suite: 'K. HyperOS Intelligence', title: 'Game Turbo profile exporter', version: 'v1.6', status: 'web_bridge', platform: 'A', summary: 'Export/share gaming profile JSON.' },
  { id: 'K110', suite: 'K. HyperOS Intelligence', title: 'AOD / lockscreen magazine curator', version: 'v1.6', status: 'server_api', platform: 'AW', summary: 'Moderated resolution-correct packs.' },

  // v2.0 R&D — L. ROM Scout Pro (111–120)
  { id: 'L111', suite: 'L. ROM Scout Pro', title: 'ROM diff visualizer', version: 'v1.9', status: 'live', platform: 'AW', summary: 'Compare any two real builds from roms.json.' },
  { id: 'L112', suite: 'L. ROM Scout Pro', title: 'Codename evidence graph', version: 'v1.9', status: 'live', platform: 'AW', summary: 'Hedged timeline graph (meteor strictly ON HOLD).' },
  { id: 'L113', suite: 'L. ROM Scout Pro', title: 'Prior-art auto-checker', version: 'v1.9', status: 'live', platform: 'AW', summary: 'Cross-checks 676-code DB before claiming new.' },
  { id: 'L114', suite: 'L. ROM Scout Pro', title: 'SoC / chipset decoder', version: 'v1.9', status: 'live', platform: 'AW', summary: 'Decodes SM/MT/Dimensity/Snapdragon chips.' },
  { id: 'L115', suite: 'L. ROM Scout Pro', title: 'Model-number decoder Pro', version: 'v1.9', status: 'live', platform: 'AW', summary: 'Decodes year/month/series/region with confidence.' },
  { id: 'L116', suite: 'L. ROM Scout Pro', title: 'Sensor / camera module scout', version: 'v1.9', status: 'server_api', platform: 'AW', summary: 'hi/ov/imx sensors extracted from ROM dumps.' },
  { id: 'L117', suite: 'L. ROM Scout Pro', title: 'Feature-flag leak board', version: 'v1.9', status: 'server_api', platform: 'W', summary: 'Owner-approved published HyperOS string findings.' },
  { id: 'L118', suite: 'L. ROM Scout Pro', title: 'Dump job live console', version: 'v1.6', status: 'server_api', platform: 'AW', summary: 'Backend URL configured (VITE_ROM_SCOUT_API_URL).' },
  { id: 'L119', suite: 'L. ROM Scout Pro', title: 'Scheduled Scan My Phone', version: 'v1.6', status: 'native_apk', platform: 'A', summary: 'Weekly native package scan & diff.' },
  { id: 'L120', suite: 'L. ROM Scout Pro', title: 'Community scout submissions', version: 'v1.9', status: 'server_api', platform: 'AW', summary: 'Text-only report queue (no binaries).' },

  // v2.0 R&D — M. APK Workshop Pro (121–130)
  { id: 'M121', suite: 'M. APK Workshop Pro', title: 'JADX Java viewer inbuilt', version: 'v1.7', status: 'server_api', platform: 'A', summary: 'Full decompile requires native/server JADX.' },
  { id: 'M122', suite: 'M. APK Workshop Pro', title: 'Smali editor Pro', version: 'v1.7', status: 'web_bridge', platform: 'A', summary: 'Class descriptor preview + code editor.' },
  { id: 'M123', suite: 'M. APK Workshop Pro', title: 'ARSC translation studio', version: 'v1.7', status: 'live', platform: 'AW', summary: 'Side-by-side locale strings + missing-key finder + CSV export.' },
  { id: 'M124', suite: 'M. APK Workshop Pro', title: 'Binary XML layout preview', version: 'v1.7', status: 'native_apk', platform: 'A', summary: 'AXML decoding on native Android.' },
  { id: 'M125', suite: 'M. APK Workshop Pro', title: 'APK project workspace', version: 'v1.7', status: 'live', platform: 'AW', summary: 'Local APK/ZIP/DEX entries, strings, hex & summary.' },
  { id: 'M126', suite: 'M. APK Workshop Pro', title: 'DEX compare / diff export', version: 'v1.7', status: 'live', platform: 'AW', summary: 'Compare File A vs File B strings, size & SHA-256.' },
  { id: 'M127', suite: 'M. APK Workshop Pro', title: 'Native .so ELF inspector', version: 'v1.7', status: 'live', platform: 'AW', summary: 'Real ELF magic, class, endianness & arch parser.' },
  { id: 'M128', suite: 'M. APK Workshop Pro', title: 'Certificate & signing lab', version: 'v1.7', status: 'live', platform: 'AW', summary: 'Keytool commands + EXPECTED_SIGNER SHA-256 matcher.' },
  { id: 'M129', suite: 'M. APK Workshop Pro', title: 'Split / AAB converter', version: 'v1.7', status: 'native_apk', platform: 'A', summary: 'Native bundletool merge for own/test builds.' },
  { id: 'M130', suite: 'M. APK Workshop Pro', title: 'APKiD-style packer detector', version: 'v1.7', status: 'live', platform: 'AW', summary: 'Heuristic packer/obfuscation/R8 signal scanner.' },

  // v2.0 R&D — N. File Manager Pro (131–140)
  { id: 'N131', suite: 'N. File Manager Pro', title: 'Dual-pane file workspace', version: 'v1.8', status: 'live', platform: 'AW', summary: 'Browser Pane A / Pane B loader, filter & compare.' },
  { id: 'N132', suite: 'N. File Manager Pro', title: 'Archive Pro (ZIP/7z/TAR)', version: 'v1.8', status: 'web_bridge', platform: 'A', summary: 'ZIP directory reader in browser; full extract in APK.' },
  { id: 'N133', suite: 'N. File Manager Pro', title: 'Checksum lab (MD5/SHA-1/SHA-256)', version: 'v1.8', status: 'live', platform: 'AW', summary: 'Real hashing + expected hash verifier.' },
  { id: 'N134', suite: 'N. File Manager Pro', title: 'Storage treemap analyzer', version: 'v1.8', status: 'live', platform: 'AW', summary: 'Visual size breakdown of workspace files.' },
  { id: 'N135', suite: 'N. File Manager Pro', title: 'SMB / FTP / SFTP / WebDAV', version: 'v1.8', status: 'native_apk', platform: 'A', summary: 'Raw sockets + Keystore credentials in APK.' },
  { id: 'N136', suite: 'N. File Manager Pro', title: 'LAN transfer Pro (QR pair)', version: 'v1.8', status: 'native_apk', platform: 'A', summary: 'Local network server in APK edition.' },
  { id: 'N137', suite: 'N. File Manager Pro', title: 'Media / EXIF viewer suite', version: 'v1.8', status: 'live', platform: 'AW', summary: 'Local image preview + EXIF cleaner.' },
  { id: 'N138', suite: 'N. File Manager Pro', title: 'Code / text editor Pro', version: 'v1.8', status: 'live', platform: 'AW', summary: 'Regex find/replace, stats & file download.' },
  { id: 'N139', suite: 'N. File Manager Pro', title: 'Trash / recycle bin', version: 'v1.8', status: 'live', platform: 'AW', summary: 'Soft-delete & restore workspace drafts.' },
  { id: 'N140', suite: 'N. File Manager Pro', title: 'File automation rules', version: 'v1.8', status: 'native_apk', platform: 'A', summary: 'Confirm-first Android Downloads rules.' },

  // v2.0 R&D — O. Privacy & Security Pro (141–150)
  { id: 'O141', suite: 'O. Privacy & Security Pro', title: 'App behaviour diary', version: 'v1.8', status: 'native_apk', platform: 'A', summary: 'UsageStats timeline on native Android.' },
  { id: 'O142', suite: 'O. Privacy & Security Pro', title: 'Network traffic per app', version: 'v1.8', status: 'native_apk', platform: 'A', summary: 'TrafficStats per-app Wi-Fi/mobile view.' },
  { id: 'O143', suite: 'O. Privacy & Security Pro', title: 'Link / APK safety scanner', version: 'v1.8', status: 'live', platform: 'AW', summary: 'Local URL heuristics & hash checker.' },
  { id: 'O144', suite: 'O. Privacy & Security Pro', title: 'Photo privacy EXIF cleaner', version: 'v1.8', status: 'live', platform: 'AW', summary: 'Strips EXIF/GPS locally via Canvas & downloads clean copy.' },
  { id: 'O145', suite: 'O. Privacy & Security Pro', title: 'Expiring clipboard scratchpad', version: 'v1.8', status: 'live', platform: 'AW', summary: 'Auto-clearing sensitive text pad (never reads clipboard silently).' },
  { id: 'O146', suite: 'O. Privacy & Security Pro', title: 'App lock / vault guide', version: 'v1.8', status: 'native_apk', platform: 'A', summary: 'Biometric prompt in APK edition.' },
  { id: 'O147', suite: 'O. Privacy & Security Pro', title: 'Permission auto-reset guide', version: 'v1.8', status: 'live', platform: 'AW', summary: 'Checklist for unused-app permission revocation.' },
  { id: 'O148', suite: 'O. Privacy & Security Pro', title: 'Fake-app / clone detector', version: 'v1.8', status: 'web_bridge', platform: 'A', summary: 'Signature check + mismatch warnings.' },
  { id: 'O149', suite: 'O. Privacy & Security Pro', title: 'Security audit report card', version: 'v1.8', status: 'live', platform: 'AW', summary: 'Live A–D grade & fix recommendations.' },
  { id: 'O150', suite: 'O. Privacy & Security Pro', title: 'Panic / guest mode guide', version: 'v1.8', status: 'live', platform: 'AW', summary: 'Second Space privacy walkthrough.' },

  // v2.0 R&D — P. Performance, Battery & Gaming Pro (151–160)
  { id: 'P151', suite: 'P. Performance & Gaming Pro', title: 'Live FPS / frame-time meter', version: 'v1.9', status: 'live', platform: 'AW', summary: 'Real requestAnimationFrame FPS, jank log & chart.' },
  { id: 'P152', suite: 'P. Performance & Gaming Pro', title: 'Per-app volume mixer', version: 'v1.9', status: 'native_apk', platform: 'A', summary: 'Shizuku-gated per-app volume in APK.' },
  { id: 'P153', suite: 'P. Performance & Gaming Pro', title: 'Per-app refresh / DPI notes', version: 'v1.9', status: 'native_apk', platform: 'A', summary: 'Shizuku settings backup/restore in APK.' },
  { id: 'P154', suite: 'P. Performance & Gaming Pro', title: 'Charging session analyzer', version: 'v1.9', status: 'native_apk', platform: 'A', summary: 'Native BatteryManager current/wattage curve.' },
  { id: 'P155', suite: 'P. Performance & Gaming Pro', title: 'Battery health trend Pro', version: 'v1.9', status: 'native_apk', platform: 'A', summary: 'Multi-month capacity trend in APK.' },
  { id: 'P156', suite: 'P. Performance & Gaming Pro', title: 'Background freeze profiles', version: 'v1.9', status: 'live', platform: 'AW', summary: 'Safe / Moderate / Aggressive ADB command generator.' },
  { id: 'P157', suite: 'P. Performance & Gaming Pro', title: 'Network ping / jitter test', version: 'v1.9', status: 'live', platform: 'AW', summary: 'Real HTTP RTT/jitter probe with CORS transparency.' },
  { id: 'P158', suite: 'P. Performance & Gaming Pro', title: 'Storage / CPU benchmark lite', version: 'v1.9', status: 'live', platform: 'AW', summary: 'Honest browser JS & localStorage throughput test.' },
  { id: 'P159', suite: 'P. Performance & Gaming Pro', title: 'Thermal trend view', version: 'v1.9', status: 'native_apk', platform: 'A', summary: 'Native thermal zones + web JS heat check.' },
  { id: 'P160', suite: 'P. Performance & Gaming Pro', title: 'Quick benchmark compare', version: 'v1.9', status: 'live', platform: 'AW', summary: 'Session comparison exported as JSON.' },

  // v2.0 R&D — Q. Accessibility, Language & Daily Life (161–170)
  { id: 'Q161', suite: 'Q. Daily & Accessibility Pro', title: 'Full language changer Pro', version: 'v1.6', status: 'live', platform: 'AW', summary: 'EN, UR, HI, ZH-CN, TR, AR + RTL persisted.' },
  { id: 'Q162', suite: 'Q. Daily & Accessibility Pro', title: 'Plain-language screen explainer', version: 'v2.0', status: 'live', platform: 'AW', summary: 'Built-in bilingual help notes across HyperOS tools.' },
  { id: 'Q163', suite: 'Q. Daily & Accessibility Pro', title: 'Voice command shortcut bridge', version: 'v2.0', status: 'native_apk', platform: 'A', summary: 'Android SpeechRecognizer intents.' },
  { id: 'Q164', suite: 'Q. Daily & Accessibility Pro', title: 'Elder / simple mode', version: 'v2.0', status: 'live', platform: 'AW', summary: 'Real large-text & high-clarity toggle.' },
  { id: 'Q165', suite: 'Q. Daily & Accessibility Pro', title: 'Exam / focus mode timer', version: 'v2.0', status: 'live', platform: 'AW', summary: 'Local Pomodoro/study timer with chime & log.' },
  { id: 'Q166', suite: 'Q. Daily & Accessibility Pro', title: 'Qibla compass & Pakistan cities', version: 'v2.0', status: 'live', platform: 'AW', summary: 'Real spherical Qibla bearing + optional live compass.' },
  { id: 'Q167', suite: 'Q. Daily & Accessibility Pro', title: 'Expense / mobile recharge tracker', version: 'v2.0', status: 'live', platform: 'AW', summary: 'Private local tracker with expiry reminders.' },
  { id: 'Q168', suite: 'Q. Daily & Accessibility Pro', title: 'Document scanner & OCR', version: 'v2.0', status: 'native_apk', platform: 'A', summary: 'CameraX + ML Kit in native APK.' },
  { id: 'Q169', suite: 'Q. Daily & Accessibility Pro', title: 'Offline dictionary packs', version: 'v2.0', status: 'native_apk', platform: 'A', summary: 'Downloadable offline packs in APK.' },
  { id: 'Q170', suite: 'Q. Daily & Accessibility Pro', title: 'Accessibility audit', version: 'v2.0', status: 'live', platform: 'AW', summary: 'Live font scale, RTL, contrast & motion check.' },

  // v2.0 R&D — R. Community, Creator & Ecosystem (171–180)
  { id: 'R171', suite: 'R. Community & Ecosystem', title: 'Communities Pro', version: 'v2.0', status: 'live', platform: 'AW', summary: 'Alphabetical, member-count-safe rooms & replies.' },
  { id: 'R172', suite: 'R. Community & Ecosystem', title: 'ROM review + bug board', version: 'v2.0', status: 'live', platform: 'AW', summary: 'Star ratings & build auto-fill on posts.' },
  { id: 'R173', suite: 'R. Community & Ecosystem', title: 'Creator studio update cards', version: 'v2.0', status: 'web_bridge', platform: 'AW', summary: 'Clean xyperota.app share links ready.' },
  { id: 'R174', suite: 'R. Community & Ecosystem', title: 'Telegram ecosystem hub', version: 'v2.0', status: 'live', platform: 'AW', summary: '11 official @xyperota channels linked.' },
  { id: 'R175', suite: 'R. Community & Ecosystem', title: 'GitHub releases hub', version: 'v2.0', status: 'live', platform: 'AW', summary: 'Pre-release APK workflow + docs/RELEASE_WORKFLOW.md.' },
  { id: 'R176', suite: 'R. Community & Ecosystem', title: 'Reviewed profile pack import', version: 'v2.0', status: 'live', platform: 'AW', summary: 'Debloat JSON profile import/export.' },
  { id: 'R177', suite: 'R. Community & Ecosystem', title: 'Backup & sync XyperOTA', version: 'v2.0', status: 'live', platform: 'AW', summary: 'Full local JSON settings/data backup & restore.' },
  { id: 'R178', suite: 'R. Community & Ecosystem', title: 'Multi-device dashboard', version: 'v2.0', status: 'live', platform: 'AW', summary: 'Compare all 6 configured Xiaomi/Redmi/POCO profiles.' },
  { id: 'R179', suite: 'R. Community & Ecosystem', title: 'Optional $2 supporter tier', version: 'v2.0', status: 'native_apk', platform: 'A', summary: 'Ad-free planned; zero paywall on safety features.' },
  { id: 'R180', suite: 'R. Community & Ecosystem', title: 'Owner console (noindex)', version: 'v2.0', status: 'server_api', platform: 'W', summary: 'Internal Tracker + Firmware Dumps auth-gated shell.' },
];
