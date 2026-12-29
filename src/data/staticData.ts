import type {
  CommunityInfo,
  CommunityPost,
  DeviceProfile,
  DiscoveryCandidate,
} from '../types/xyper';

export const LEGAL_NOTICE =
  'Independent project, not affiliated with, endorsed or sponsored by Xiaomi, and not part of HyperOS. ' +
  'Xiaomi, MIUI, HyperOS, Redmi and POCO are trademarks of Xiaomi, used only to describe compatible devices.';

export const APP_VERSION = '0.9.1';
export const APP_BUILD_NOTE = 'Test build 61 (pre-release)';

export const TELEGRAM_CHANNELS = [
  { handle: '@XyperUpdateBot', label: 'Update Bot', desc: 'Automated HyperOS & ROM build alerts', url: 'https://t.me/XyperUpdateBot' },
  { handle: '@xyperota', label: 'XyperOTA Main', desc: 'Announcements and major releases', url: 'https://t.me/xyperota' },
  { handle: '@xyperotacommunity', label: 'Community Group', desc: 'Owner chat & troubleshooting', url: 'https://t.me/xyperotacommunity' },
  { handle: '@xyperotadownload', label: 'Downloads Channel', desc: 'Verified release posts linking to xyperota.app', url: 'https://t.me/xyperotadownload' },
  { handle: '@xyperotatracker', label: 'Build Tracker', desc: 'Public firmware & OTA notifications', url: 'https://t.me/xyperotatracker' },
  { handle: '@xyperotamods', label: 'Mods & Themes', desc: 'Customisation tips and themes', url: 'https://t.me/xyperotamods' },
  { handle: '@xyperotacloud', label: 'Cloud', desc: 'Cloud notices and updates', url: 'https://t.me/xyperotacloud' },
  { handle: '@xyperotatesters', label: 'Testers', desc: 'Pre-release testing feedback', url: 'https://t.me/xyperotatesters' },
  { handle: '@xyperotashoton', label: 'Shot On Xiaomi', desc: 'Community photography', url: 'https://t.me/xyperotashoton' },
  { handle: '@xyperotapk', label: 'System Apps', desc: 'System-app update alerts linking to xyperota.app', url: 'https://t.me/xyperotapk' },
  { handle: '@xyperotacertification', label: 'Certifications', desc: 'Upcoming device certifications', url: 'https://t.me/xyperotacertification' },
];

export const DEVICE_PROFILES: DeviceProfile[] = [
  {
    id: 'kunzite',
    name: 'Redmi Note 15 5G / POCO M8 5G',
    brand: 'Redmi',
    codename: 'kunzite',
    model: '25098RA98G',
    build: 'OS3.0.301.0.WPQRUXM',
    android: '16',
    sdk: 36,
    securityPatch: '2026-11-01',
    regionName: 'Russia',
    storageUsedGb: 142.4,
    storageTotalGb: 256,
    ramGb: 8,
    batteryMah: 5500,
    eolDate: '2030-09-30',
    isAer: true,
  },
  {
    id: 'rothko',
    name: 'Xiaomi 14T Pro',
    brand: 'Xiaomi',
    codename: 'rothko',
    model: '2407FPN8EG',
    build: 'OS2.0.104.0.WNNMIXM',
    android: '15',
    sdk: 35,
    securityPatch: '2026-10-01',
    regionName: 'Global',
    storageUsedGb: 186.2,
    storageTotalGb: 512,
    ramGb: 12,
    batteryMah: 5000,
    eolDate: '2029-09-30',
    isAer: true,
  },
  {
    id: 'xuanyuan',
    name: 'Xiaomi 15 Ultra',
    brand: 'Xiaomi',
    codename: 'xuanyuan',
    model: '25010PN30G',
    build: 'OS3.0.12.0.WOAMIXM',
    android: '16',
    sdk: 36,
    securityPatch: '2026-11-01',
    regionName: 'Global',
    storageUsedGb: 214.0,
    storageTotalGb: 512,
    ramGb: 16,
    batteryMah: 5410,
    eolDate: '2031-03-31',
    isAer: true,
  },
  {
    id: 'dada',
    name: 'Xiaomi 15',
    brand: 'Xiaomi',
    codename: 'dada',
    model: '24129PN74G',
    build: 'OS3.0.9.0.WOCMIXM',
    android: '16',
    sdk: 36,
    securityPatch: '2026-11-01',
    regionName: 'Global',
    storageUsedGb: 118.6,
    storageTotalGb: 256,
    ramGb: 12,
    batteryMah: 5240,
    eolDate: '2030-10-31',
    isAer: true,
  },
  {
    id: 'corot',
    name: 'Xiaomi 13T Pro / Redmi K60 Ultra',
    brand: 'Xiaomi',
    codename: 'corot',
    model: '23078PND5G',
    build: 'OS2.0.101.0.VMLMIXM',
    android: '15',
    sdk: 35,
    securityPatch: '2026-09-01',
    regionName: 'Global',
    storageUsedGb: 171.8,
    storageTotalGb: 256,
    ramGb: 12,
    batteryMah: 5000,
    eolDate: '2028-09-30',
    isAer: true,
  },
  {
    id: 'peridot',
    name: 'POCO F6',
    brand: 'POCO',
    codename: 'peridot',
    model: '24069PC21G',
    build: 'OS2.0.102.0.VNPMIXM',
    android: '15',
    sdk: 35,
    securityPatch: '2026-10-01',
    regionName: 'Global',
    storageUsedGb: 94.5,
    storageTotalGb: 256,
    ramGb: 8,
    batteryMah: 5000,
    eolDate: '2028-05-31',
    isAer: false,
  },
];

export type DebloatSafety = 'Recommended' | 'Advanced' | 'Expert' | 'Unsafe';

export interface DebloatEntryData {
  pkg: string;
  name: string;
  safety: DebloatSafety;
  note: string;
  protected?: boolean;
}

export const DEBLOAT_LIST: DebloatEntryData[] = [
  { pkg: 'com.miui.analytics', name: 'Xiaomi Analytics', safety: 'Recommended', note: 'Usage statistics sent to Xiaomi.' },
  { pkg: 'com.miui.msa.global', name: 'MSA (system ads)', safety: 'Recommended', note: 'Shows ads in Xiaomi apps. Turning it off removes most system ads.' },
  { pkg: 'com.facebook.appmanager', name: 'Facebook App Manager', safety: 'Recommended', note: 'Preinstalled Facebook updater.' },
  { pkg: 'com.facebook.services', name: 'Facebook Services', safety: 'Recommended', note: 'Preinstalled Facebook background service.' },
  { pkg: 'com.facebook.system', name: 'Facebook App Installer', safety: 'Recommended', note: 'Preinstalled Facebook installer.' },
  { pkg: 'com.netflix.partner.activation', name: 'Netflix activation', safety: 'Recommended', note: 'Partner activation for Netflix.' },
  { pkg: 'com.miui.yellowpage', name: 'Yellow Pages', safety: 'Recommended', note: 'Caller business lookup.' },
  { pkg: 'com.xiaomi.glgm', name: 'Xiaomi Games', safety: 'Recommended', note: 'Game store and promotions.' },
  { pkg: 'com.miui.bugreport', name: 'Bug report', safety: 'Recommended', note: 'Sends bug reports to Xiaomi.' },
  { pkg: 'com.miui.daemon', name: 'MIUI Daemon', safety: 'Advanced', note: 'Collects performance data.' },
  { pkg: 'com.xiaomi.mipicks', name: 'GetApps', safety: 'Advanced', note: 'Xiaomi’s app store. Some system app updates come from here.' },
  { pkg: 'com.mi.globalbrowser', name: 'Mi Browser', safety: 'Advanced', note: 'Xiaomi’s browser.' },
  { pkg: 'com.miui.videoplayer', name: 'Mi Video', safety: 'Advanced', note: 'Xiaomi’s video player.' },
  { pkg: 'com.miui.player', name: 'Mi Music', safety: 'Advanced', note: 'Xiaomi’s music player.' },
  { pkg: 'com.mi.android.globalminusscreen', name: 'App Vault', safety: 'Advanced', note: 'The cards screen left of the home screen.' },
  { pkg: 'com.miui.hybrid', name: 'Quick Apps', safety: 'Advanced', note: 'Runs instant web apps.' },
  { pkg: 'com.miui.cleaner', name: 'Cleaner', safety: 'Advanced', note: 'Xiaomi’s cleaner app.' },
  { pkg: 'com.xiaomi.joyose', name: 'Joyose', safety: 'Expert', note: 'Performance and thermal tuning; turning it off can change heat and speed.' },
  { pkg: 'com.miui.cloudservice', name: 'Xiaomi Cloud', safety: 'Expert', note: 'Cloud sync and Find device.' },
  { pkg: 'com.miui.cloudbackup', name: 'Cloud backup', safety: 'Expert', note: 'Backups to Xiaomi Cloud.' },
  { pkg: 'com.xiaomi.mi_connect_service', name: 'Mi Connect', safety: 'Expert', note: 'Connects to other Xiaomi devices.' },
  { pkg: 'com.miui.securitycenter', name: 'Security', safety: 'Unsafe', note: 'Core HyperOS app for permissions and battery. Never turn off.', protected: true },
  { pkg: 'com.android.systemui', name: 'System UI', safety: 'Unsafe', note: 'Status bar and navigation. Never turn off.', protected: true },
  { pkg: 'com.miui.home', name: 'System Launcher', safety: 'Unsafe', note: 'Your home screen. Never turn off.', protected: true },
  { pkg: 'com.android.settings', name: 'Settings', safety: 'Unsafe', note: 'Never turn off.', protected: true },
  { pkg: 'com.miui.packageinstaller', name: 'Package installer', safety: 'Unsafe', note: 'Needed to install apps. Never turn off.', protected: true },
];

export const ADS_WIZARD_PLACES = [
  { id: 'msa', title: 'System ads service (MSA)', steps: 'Settings › Passwords & security › Authorization & revocation › turn off msa. If it turns itself back on, try again a few times.' },
  { id: 'personal', title: 'Personalised ads', steps: 'Settings › Passwords & security › Privacy › Ad services › turn off Personalised ad recommendations.' },
  { id: 'security', title: 'Security app', steps: 'Open Security › gear icon › turn off Receive recommendations.' },
  { id: 'files', title: 'File Manager', steps: 'Open File Manager › menu › Settings › About › turn off Recommendations.' },
  { id: 'downloads', title: 'Downloads', steps: 'Open Downloads › menu › Settings › turn off Show recommended content.' },
  { id: 'browser', title: 'Mi Browser', steps: 'Open Mi Browser › Settings › Privacy & security › turn off Personalised services, and in Advanced turn off recommendations.' },
  { id: 'video', title: 'Mi Video', steps: 'Open Mi Video › Profile › Settings › turn off Online recommendations and Personalised recommendations.' },
  { id: 'music', title: 'Music', steps: 'Open Music › Settings › Advanced settings › turn off Receive recommendations.' },
  { id: 'themes', title: 'Themes', steps: 'Open Themes › Profile › Settings › turn off Show ads.' },
  { id: 'vault', title: 'App Vault', steps: 'Swipe right on the home screen › Settings › turn off recommendations and Shortcuts suggestions.' },
  { id: 'installer', title: 'App installer', steps: 'When you next install an app, tap the gear on the installer screen and turn off Receive recommendations.' },
  { id: 'folders', title: 'Home screen folders', steps: 'Open a folder, tap its name, and turn off Recommended apps.' },
];

export const BEFORE_UPDATE_CHECKLIST = [
  'Charge to at least 50%, or keep it plugged in.',
  'Use Wi-Fi: system updates are large.',
  'Back up photos and chats (Google Photos, WhatsApp backup).',
  'Back up the phone with Xiaomi’s Backup or Google One.',
  'Keep 5 GB or more free space.',
  'Write down your screen lock: some updates ask for it after restarting.',
  'Check the build is for your region (Decoder) and isn’t older than yours (Anti-rollback check).',
];

export const HIDDEN_SETTINGS_LIST = [
  { id: 'band_mode', category: 'Network', title: 'Radio / Band info', description: 'Cellular radio status, band selection and 5G info (*#*#4636#*#*)' },
  { id: 'recents', category: 'Home screen', title: 'Arrange items in Recents', description: 'Switch between horizontal and vertical stacked Recents layout' },
  { id: 'refresh_rate', category: 'Display', title: 'Display refresh rate', description: 'Force 60 Hz, 90 Hz or 120 Hz screen refresh mode' },
  { id: 'notif_log', category: 'Notifications', title: 'Notification history', description: 'View dismissed notifications from the past 24 hours' },
  { id: 'battery_opt', category: 'Battery', title: 'Battery optimization', description: 'Exempt apps from HyperOS background killing' },
  { id: 'autostart', category: 'Battery', title: 'Autostart manager', description: 'Allow messaging and banking apps to relaunch automatically' },
  { id: 'dev_opts', category: 'System', title: 'Developer options', description: 'USB debugging, wireless debugging, animation scales' },
  { id: 'dns', category: 'Network', title: 'Private DNS', description: 'Configure DNS-over-TLS hostname (e.g. dns.adguard.com)' },
  { id: 'usage_stats', category: 'Privacy', title: 'App usage access', description: 'Inspect screen time and background usage permissions' },
  { id: 'mem_ext', category: 'Performance', title: 'Memory extension', description: 'Toggle virtual RAM swap expansion' },
  { id: 'cit', category: 'Hardware', title: 'CIT Hardware diagnostics', description: 'Xiaomi factory test menu (*#*#6484#*#*)' },
  { id: 'hdr', category: 'Display', title: 'AI image engine', description: 'Super resolution, MEMC and HDR enhancement options' },
];

/**
 * Exact hedged seed discoveries per owner's ROM Scout spec (§5A).
 * meteor MUST remain ON HOLD (already known — never claim as new).
 */
export const ROM_SCOUT_SEED_DISCOVERIES: DiscoveryCandidate[] = [
  {
    id: 'disc-bianzhong',
    token: 'bianzhong',
    category: 'possible_new',
    confidence: 68,
    verdict: 'watching',
    summary: 'Possible-new codename lead observed in scanned system resources. No confirmed device name, model number, or public build yet.',
    evidence: [
      { rom: 'OS3.0.x scanned dump (sample schema)', app: 'System resources', version: '2026-12', source: 'DEX/ARSC string scan', snippet: 'device_codename: "bianzhong" (unmapped)' },
    ],
    firstSeen: '2026-12-26',
    priorArt: 'No match found in bundled 676-code public database.',
    isHedged: true,
  },
  {
    id: 'disc-yongan',
    token: 'yongan',
    category: 'possible_new',
    confidence: 64,
    verdict: 'watching',
    summary: 'Possible-new codename lead observed in string pools. Treated strictly as an unconfirmed lead, not a confirmed phone.',
    evidence: [
      { rom: 'OS3.0.x scanned dump (sample schema)', app: 'Settings / overlay', version: '2026-12', source: 'String pool', snippet: 'config_device_yongan_enabled' },
    ],
    firstSeen: '2026-12-26',
    priorArt: 'No confirmed public release linked yet.',
    isHedged: true,
  },
  {
    id: 'disc-taian',
    token: 'taian',
    category: 'possible_new',
    confidence: 62,
    verdict: 'watching',
    summary: 'Possible-new codename lead found in scanned config entries. Awaiting corroborating model numbers or certifications.',
    evidence: [
      { rom: 'OS3.0.x scanned dump (sample schema)', app: 'Framework config', version: '2026-12', source: 'Config XML', snippet: 'feature_taian_display_profile' },
    ],
    firstSeen: '2026-12-26',
    priorArt: 'Unconfirmed; hedged until two independent public sources match.',
    isHedged: true,
  },
  {
    id: 'disc-springcm',
    token: 'springcm',
    category: 'possible_new',
    confidence: 58,
    verdict: 'watching',
    summary: 'Possible-new codename string seen during dump inspection. Could be a hardware variant or internal test target.',
    evidence: [
      { rom: 'OS3.0.x scanned dump (sample schema)', app: 'System APK DEX', version: '2026-12', source: 'DEX string_ids', snippet: 'springcm' },
    ],
    firstSeen: '2026-12-27',
    priorArt: 'Not yet mapped in device_codes.json.',
    isHedged: true,
  },
  {
    id: 'disc-dallas',
    token: 'dallas',
    category: 'possible_new',
    confidence: 60,
    verdict: 'watching',
    summary: 'Possible-new codename lead referenced alongside regional feature flags. No confirmed marketing name or release window.',
    evidence: [
      { rom: 'OS3.0.x scanned dump (sample schema)', app: 'Regional overlay', version: '2026-12', source: 'ARSC string', snippet: 'overlay_dallas_carrier' },
    ],
    firstSeen: '2026-12-27',
    priorArt: 'No confirmed public Xiaomi release listed.',
    isHedged: true,
  },
  {
    id: 'disc-chengde',
    token: 'chengde',
    category: 'possible_new',
    confidence: 61,
    verdict: 'watching',
    summary: 'Possible-new codename lead detected in system APK strings. Hedged as unverified until official certification appears.',
    evidence: [
      { rom: 'OS3.0.x scanned dump (sample schema)', app: 'Camera / config', version: '2026-12', source: 'DEX string_ids', snippet: 'chengde_sensor_profile' },
    ],
    firstSeen: '2026-12-27',
    priorArt: 'Unmapped in public database.',
    isHedged: true,
  },
  {
    id: 'disc-kyanite',
    token: 'kyanite',
    category: 'weak_lead',
    confidence: 34,
    verdict: 'watching',
    summary: 'Weak lead — single string occurrence without surrounding device-config context. Do not announce as a new phone.',
    evidence: [
      { rom: 'OS3.0.x scanned dump (sample schema)', app: 'Misc library', version: '2026-12', source: 'String match', snippet: 'kyanite' },
    ],
    firstSeen: '2026-12-28',
    priorArt: 'Needs stronger corroboration.',
    isHedged: true,
  },
  {
    id: 'disc-crest',
    token: 'crest',
    category: 'weak_lead',
    confidence: 29,
    verdict: 'watching',
    summary: 'Weak lead — generic word risk. Could be UI/theme nomenclature rather than a hardware codename.',
    evidence: [
      { rom: 'OS3.0.x scanned dump (sample schema)', app: 'System UI resource', version: '2026-12', source: 'Resource token', snippet: 'style_crest_mode' },
    ],
    firstSeen: '2026-12-28',
    priorArt: 'High false-positive risk.',
    isHedged: true,
  },
  {
    id: 'disc-meteor',
    token: 'meteor',
    category: 'known',
    confidence: 95,
    verdict: 'on_hold',
    summary: 'ON HOLD — Already known. Do NOT claim as a new or unreleased discovery.',
    evidence: [
      { rom: 'Prior public record', app: 'Database check', version: '2026-12', source: 'Prior-art gate', snippet: 'Matched existing known reference; marked ON HOLD.' },
    ],
    firstSeen: '2026-12-20',
    priorArt: 'Known prior reference — held from new-discovery reporting.',
    isHedged: true,
  },
];

export const INITIAL_COMMUNITIES: CommunityInfo[] = [
  { id: 'c-hyperos', slug: 'hyperos', name: 'HyperOS General', kind: 'topic', description: 'News, settings tips and feature talk across HyperOS 2, 3 and 4.', memberCount: null },
  { id: 'c-help', slug: 'help-desk', name: 'Help Desk', kind: 'topic', description: 'Ask about late notifications, updates, debloat safety and fixes.', memberCount: null },
  { id: 'c-updates', slug: 'update-news', name: 'Update News', kind: 'topic', description: 'Regional rollout sightings and build feedback.', memberCount: null },
  { id: 'c-themes', slug: 'themes', name: 'Themes & Customisation', kind: 'topic', description: 'Lock screens, icon packs, fonts and Recents layouts.', memberCount: null },
  { id: 'c-xyperota', slug: 'xyperota-app', name: 'XyperOTA App', kind: 'topic', description: 'Bug reports, feature ideas and translation feedback for XyperOTA.', memberCount: null },
  { id: 'c-kunzite', slug: 'kunzite', name: 'Redmi Note 15 5G / POCO M8 5G', kind: 'phone', codename: 'kunzite', description: 'Owners of kunzite sharing OS3 update reviews and battery feedback.', memberCount: null },
  { id: 'c-rothko', slug: 'rothko', name: 'Xiaomi 14T Pro', kind: 'phone', codename: 'rothko', description: 'Build stability, camera tuning and update rollout reports for rothko.', memberCount: null },
  { id: 'c-xuanyuan', slug: 'xuanyuan', name: 'Xiaomi 15 Ultra', kind: 'phone', codename: 'xuanyuan', description: 'Photography, HyperOS updates and battery life for xuanyuan owners.', memberCount: null },
  { id: 'c-dada', slug: 'dada', name: 'Xiaomi 15', kind: 'phone', codename: 'dada', description: 'Daily-driver reviews, heat and rollout checks for dada.', memberCount: null },
  { id: 'c-corot', slug: 'corot', name: 'Xiaomi 13T Pro / Redmi K60 Ultra', kind: 'phone', codename: 'corot', description: 'Global & China build discussion for corot.', memberCount: null },
  { id: 'c-peridot', slug: 'peridot', name: 'POCO F6', kind: 'phone', codename: 'peridot', description: 'Gaming thermals, GCam ports and update reviews for peridot.', memberCount: null },
];

export const INITIAL_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'p-1',
    communitySlug: 'hyperos',
    author: 'Aadil Gillani',
    title: 'Welcome to XyperOTA Communities',
    body: 'Communities are sorted alphabetically by name so the directory stays reliable even when member counts are unset. Share honest update reviews with your build number and star rating.',
    tag: 'Announcement',
    build: 'OS3.0',
    votes: 18,
    createdAt: '2026-12-26',
    replies: [],
  },
  {
    id: 'p-2',
    communitySlug: 'kunzite',
    author: 'Sample review template',
    title: 'Check your exact region code before asking about updates',
    body: 'Use the Model & Build Decoder in Tools to inspect MI (Global), EU (EEA), RU (Russia), IN (India) or CN (China) letters in your build string.',
    tag: 'Tip',
    build: 'OS3.0.301.0.WPQRUXM',
    rating: 4,
    votes: 7,
    createdAt: '2026-12-27',
    replies: [],
  },
];

export const INTERNAL_WATCHLIST = [
  { codename: 'rothko', name: 'Xiaomi 14T Pro', branch: 'Global / EEA / China', status: 'Watching internal & beta builds' },
  { codename: 'corot', name: 'Xiaomi 13T Pro / Redmi K60 Ultra', branch: 'Global / EEA / China', status: 'Watching internal & beta builds' },
];
