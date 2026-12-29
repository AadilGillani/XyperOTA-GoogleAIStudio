export type TabId =
  | 'overview'
  | 'updates'
  | 'apps'
  | 'romscout'
  | 'communities'
  | 'tools'
  | 'settings';

export type UiStyle = 'hyperos' | 'classic';
export type ThemeMode = 'system' | 'light' | 'dark' | 'amoled';
export type AccentId = 'hyper' | 'monet' | 'violet' | 'green' | 'amber' | 'rose' | 'aqua' | 'cobalt';
export type Channel = 'GL' | 'CN';
export type LanguageCode = 'system' | 'en' | 'ur' | 'hi' | 'zh' | 'tr' | 'ar';

export type ToolPageId =
  | 'roms'
  | 'upcoming_updates'
  | 'rollout_alerts'
  | 'update_doctor'
  | 'before_update'
  | 'app_changes'
  | 'rollback_app'
  | 'verify'
  | 'anti_rollback'
  | 'flashing'
  | 'notif_fixer'
  | 'ads_wizard'
  | 'hidden_settings'
  | 'dialer'
  | 'recents'
  | 'auto_start'
  | 'debloat'
  | 'debloat_profiles'
  | 'undo_log'
  | 'device_check'
  | 'battery'
  | 'hardware_tests'
  | 'heat_test'
  | 'permissions'
  | 'phones'
  | 'upcoming_phones'
  | 'eol_list'
  | 'decoder'
  | 'device_codes'
  | 'codenames'
  | 'secret_codes'
  | 'gcam'
  | 'specs'
  | 'support'
  | 'news'
  | 'file_workshop'
  | 'apk_inspector'
  | 'internal_tracker'
  | 'dumps_browser'
  | 'hyperos_intel'
  | 'rom_scout_pro'
  | 'apk_workshop_pro'
  | 'file_manager_pro'
  | 'privacy_pro'
  | 'gaming_pro'
  | 'daily_a11y_pro'
  | 'ecosystem_hub';

export interface RomRelease {
  post: string | null;
  date: string | null;
  device: string;
  region: string;
  codename: string;
  type: string;
  version: string;
  android: number | null;
  size: string | null;
  md5: string | null;
  changelog?: string[];
  link?: string | null;
}

export interface RomsDataset {
  source: string;
  updated: string | null;
  seed: boolean;
  releases: RomRelease[];
}

export interface PhoneSpec {
  id: string;
  name: string;
  brand: string;
  code: string | null;
  launch: string | null;
  os: string | null;
  chip: string | null;
  antutu: number | null;
  size: number | null;
  panel: string | null;
  hz: number | null;
  res: string | null;
  battery: number | null;
  wired: number | null;
  wireless: number | null;
  main: string | null;
  tele: string | null;
  uw: string | null;
  upgrades: number | null;
  security: number | null;
  source?: string;
}

export interface DeviceCodeEntry {
  code: string;
  status: string;
  used: boolean;
  reused?: boolean;
  notes?: string;
  devices?: string[];
  codenames?: string[];
  project_codes?: string[];
  project_code_hint?: string;
  android_versions?: string[];
  upcoming?: string[];
  estimate?: string;
}

export interface UpcomingDevice {
  id: string;
  upcoming: boolean;
  name: string;
  brand: string;
  series?: string;
  china_name?: string;
  global_names?: string[];
  codename?: string | null;
  project_code?: string | null;
  model_numbers?: Array<{ model: string; region?: string; note?: string }>;
  device_code?: string | null;
  expected_window?: string;
  confidence?: string;
  notes?: string;
  key_specs?: string;
}

export interface DeviceCodesDataset {
  title: string;
  built: string;
  how_to_read: string;
  android_letters: Record<string, string>;
  region_codes: Record<string, string>;
  build_tags: Record<string, string>;
  model_number_last_letter: Record<string, string>;
  model_number_series_letters: Record<string, string>;
  counts: Record<string, number>;
  note_on_free: string;
  codes: DeviceCodeEntry[];
  upcoming_devices: UpcomingDevice[];
  cancelled_or_paused: Array<{ id: string; name: string; status: string; notes: string }>;
  rumours_without_identifiers: Array<{ what: string; when?: string; confidence?: string }>;
  code_allocation_pattern?: { summary?: string };
}

export interface DecoderDataset {
  android_letters: Record<string, string>;
  regions: Record<string, [string, string]>;
  channels: Record<string, [string, string]>;
  model_regions: Record<string, string>;
  sota: string;
  cross_flash: string;
  series: Record<string, string>;
  jp_models: Record<string, [string, string]>;
}

export interface SecretCodeItem {
  code: string;
  what: string;
  detail?: string;
  warning?: string;
  danger?: boolean;
  works_on?: string;
}

export interface SecretCodesDataset {
  checked: string;
  groups: Array<{
    id: string;
    title: string;
    intro: string;
    danger?: boolean;
    codes: SecretCodeItem[];
  }>;
  other_brands: Array<[string, string]>;
  left_out: string[];
}

export interface NewsPost {
  date: string;
  tag: string;
  title: string;
  body: string;
  link?: string | null;
  codename?: string;
}

export interface DeviceProfile {
  id: string;
  name: string;
  brand: 'Xiaomi' | 'Redmi' | 'POCO';
  codename: string;
  model: string;
  build: string;
  android: string;
  sdk: number;
  securityPatch: string;
  regionName: string;
  storageUsedGb: number;
  storageTotalGb: number;
  ramGb: number;
  batteryMah: number;
  eolDate: string;
  isAer: boolean;
}

export interface SystemAppVersion {
  version: string;
  region: 'Global' | 'China' | 'Universal / China' | string;
  date: string;
  sizeMb: number | null;
  minAndroid: string | null;
  arch: string | null;
  downloadUrl: string | null;
  sha256: string | null;
  changelog: string[];
  ownDownloadUrl: string;
  status: 'pending_own_server' | 'hosted' | string;
}

export interface SystemAppItem {
  packageName: string;
  name: string;
  category: string;
  description: string;
  iconLetter: string;
  icon?: string | null;
  versions: SystemAppVersion[];
}

export interface SystemAppsDataset {
  updated: string | null;
  note: string | null;
  apps: SystemAppItem[];
  totalVersions: number;
  regionCounts: Record<string, number>;
}

export type DiscoveryVerdict = 'watching' | 'confirmed' | 'noise' | 'on_hold';
export type DiscoveryCategory = 'possible_new' | 'weak_lead' | 'known' | 'soc' | 'model' | 'build' | 'feature';

export interface DiscoveryCandidate {
  id: string;
  token: string;
  category: DiscoveryCategory;
  confidence: number; // 0-100
  verdict: DiscoveryVerdict;
  summary: string;
  evidence: Array<{
    rom: string;
    app: string;
    version: string;
    source: string;
    snippet: string;
  }>;
  firstSeen: string;
  priorArt: string;
  isHedged: boolean;
}

export type RomJobStage = 'queued' | 'downloading' | 'extracting' | 'scanning' | 'done' | 'failed';

export interface RomScoutJob {
  id: string;
  romName: string;
  build: string;
  codename: string;
  sourceUrl: string;
  stage: RomJobStage;
  bytesDone: number;
  bytesTotal: number;
  filesScanned: number;
  apksFound: number;
  findingsCount: number;
  createdAt: string;
  note: string;
}

export interface ScanHistoryItem {
  id: string;
  time: string;
  mode: 'file' | 'device';
  target: string;
  stringsCount: number;
  codenameHits: string[];
  trackerHits: string[];
  permissionHits: string[];
}

export interface UndoEntry {
  id: string;
  time: number;
  title: string;
  command: string;
  undoCommand: string | null;
  note?: string;
}

export interface DebloatProfile {
  format: 'turbo-enhancer-debloat-1';
  name: string;
  device: string;
  packages: string[];
}

export interface CommunityInfo {
  id: string;
  slug: string;
  name: string;
  kind: 'phone' | 'topic';
  codename?: string;
  description: string;
  memberCount: number | null; // intentionally nullable to honor member_count-safe contract
}

export interface CommunityPost {
  id: string;
  communitySlug: string;
  author: string;
  title: string;
  body: string;
  tag: string;
  build: string;
  rating?: number;
  votes: number;
  createdAt: string;
  replies: Array<{
    id: string;
    author: string;
    body: string;
    createdAt: string;
  }>;
}
