import { useMemo, useState } from 'react';
import {
  Activity,
  BatteryCharging,
  Bell,
  BookOpen,
  CalendarClock,
  Camera,
  CheckSquare,
  Cpu,
  Download,
  FileCheck2,
  Flame,
  FolderOpen,
  Gauge,
  Grid2X2,
  HardDrive,
  Hash,
  History,
  Lock,
  MegaphoneOff,
  Newspaper,
  Phone,
  RotateCcw,
  Search,
  Settings2,
  Shield,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ToolPageId } from '../types/xyper';
import { Card, GroupDivider, ScreenTitle, SearchInput, SectionHeader, SettingRow } from './ui/Primitives';
import {
  AntiRollbackTool,
  BeforeUpdateTool,
  FlashingGuidesTool,
  NewsTool,
  RolloutAlertsTool,
  RomBrowserTool,
  UpcomingUpdatesTool,
  UpdateDoctorTool,
  VerifyRomTool,
} from './tools/RomTools';
import {
  CodenameExplorerTool,
  DecoderTool,
  DeviceCodesTool,
  EolListTool,
  GcamFinderTool,
  PhonesLibraryTool,
  SecretCodesTool,
  SpecsTool,
  SupportTool,
  UpcomingPhonesTool,
} from './tools/XiaomiLibrary';
import {
  AdsWizardTool,
  AppChangesTool,
  AutoStartTool,
  BatteryTool,
  DebloaterTool,
  DebloatProfilesTool,
  DeviceCheckTool,
  DialerTool,
  FileWorkshopTool,
  HardwareTestsTool,
  HeatTestTool,
  HiddenSettingsTool,
  NotificationFixerTool,
  PermissionsTool,
  RecentsTool,
  RollbackAppTool,
  UndoLogTool,
} from './tools/SystemTools';
import { DumpsBrowserTool, InternalTrackerTool } from './tools/OwnerPrivateTools';
import { ApkWorkshopProTool, HyperOSIntelTool, RomScoutProTool } from './tools/V2HyperOSTools';
import { FileManagerProTool, PerformanceGamingProTool, PrivacySecurityProTool } from './tools/V2PowerTools';
import { DailyAccessibilityProTool, EcosystemHubTool } from './tools/V2DailyEcosystemTools';
import { AppsScreen } from './AppsScreen';

interface ToolItem {
  id: ToolPageId;
  title: string;
  desc: string;
  icon: React.ReactNode;
  bg: string;
}

const TOOL_GROUPS: Array<{ title: string; items: ToolItem[] }> = [
  {
    title: 'Updates & Tracker',
    items: [
      { id: 'roms', title: 'ROM Browser', desc: '44 real HyperOS & MIUI builds', icon: <Download className="w-4 h-4" />, bg: '#2f7bff' },
      { id: 'upcoming_updates', title: 'HyperOS 4 Rollout', desc: 'Eligibility & update tracker', icon: <CalendarClock className="w-4 h-4" />, bg: '#14a9e0' },
      { id: 'rollout_alerts', title: 'Rollout Alerts', desc: 'Watched regions & preferences', icon: <Bell className="w-4 h-4" />, bg: '#6366f1' },
      { id: 'update_doctor', title: 'Update Doctor', desc: 'Why your phone hasn’t received OTA', icon: <ShieldAlert className="w-4 h-4" />, bg: '#0ea5e9' },
      { id: 'before_update', title: 'Before You Update', desc: '7-step safety checklist', icon: <CheckSquare className="w-4 h-4" />, bg: '#22b573' },
      { id: 'news', title: 'News & Releases', desc: 'Announcements & build sightings', icon: <Newspaper className="w-4 h-4" />, bg: '#4f8cff' },
    ],
  },
  {
    title: 'ROMs & Flashing',
    items: [
      { id: 'verify', title: 'Verify ROM (MD5/SHA-256)', desc: 'Client-side checksum matcher', icon: <FileCheck2 className="w-4 h-4" />, bg: '#22b573' },
      { id: 'anti_rollback', title: 'Anti-Rollback Check', desc: 'Parse flash_all CURRENT_ANTI_VER', icon: <ShieldAlert className="w-4 h-4" />, bg: '#ef4444' },
      { id: 'flashing', title: 'Flashing Guides', desc: 'OTA, recovery & fastboot safety', icon: <BookOpen className="w-4 h-4" />, bg: '#6366f1' },
    ],
  },
  {
    title: 'Fixes & Tweaks',
    items: [
      { id: 'ads_wizard', title: 'Turn Off System Ads', desc: '12-step MSA & recommendations guide', icon: <MegaphoneOff className="w-4 h-4" />, bg: '#f5a700' },
      { id: 'notif_fixer', title: 'Notification Fixer', desc: 'Stop HyperOS killing chat apps', icon: <Bell className="w-4 h-4" />, bg: '#2f7bff' },
      { id: 'hidden_settings', title: 'Hidden Settings', desc: 'Searchable HyperOS shortcuts', icon: <Settings2 className="w-4 h-4" />, bg: '#14a9e0' },
      { id: 'auto_start', title: 'Autostart Manager', desc: 'Keep background apps alive', icon: <Activity className="w-4 h-4" />, bg: '#22b573' },
      { id: 'dialer', title: 'Mi Dialer Guide', desc: 'Google Phone vs Mi Dialer notes', icon: <Phone className="w-4 h-4" />, bg: '#4f8cff' },
      { id: 'recents', title: 'Recents Layout', desc: 'Vertical & horizontal styles', icon: <Grid2X2 className="w-4 h-4" />, bg: '#8b5cf6' },
    ],
  },
  {
    title: 'Debloat & Safety',
    items: [
      { id: 'debloat', title: 'HyperOS Debloater', desc: 'Safe list & ADB command generator', icon: <Trash2 className="w-4 h-4" />, bg: '#ef4444' },
      { id: 'debloat_profiles', title: 'Debloat Profiles', desc: 'Export/import JSON lists', icon: <Download className="w-4 h-4" />, bg: '#6366f1' },
      { id: 'undo_log', title: 'Undo Log', desc: 'Revert recorded changes', icon: <RotateCcw className="w-4 h-4" />, bg: '#14a9e0' },
      { id: 'rollback_app', title: 'Roll Back System App', desc: 'Safely uninstall updates', icon: <History className="w-4 h-4" />, bg: '#f5a700' },
      { id: 'app_changes', title: 'App Change Tracker', desc: 'Version snapshot info', icon: <Activity className="w-4 h-4" />, bg: '#22b573' },
    ],
  },
  {
    title: 'Health & Hardware',
    items: [
      { id: 'device_check', title: 'Device Check', desc: 'Quick readiness score', icon: <Gauge className="w-4 h-4" />, bg: '#22b573' },
      { id: 'battery', title: 'Battery Status', desc: 'Capacity & browser Battery API', icon: <BatteryCharging className="w-4 h-4" />, bg: '#22b573' },
      { id: 'hardware_tests', title: 'Hardware Tests', desc: 'Screen colours, touch grid, tone', icon: <Smartphone className="w-4 h-4" />, bg: '#2f7bff' },
      { id: 'heat_test', title: 'CPU Heat Check', desc: 'Timed JS stress throughput graph', icon: <Flame className="w-4 h-4" />, bg: '#f5a700' },
      { id: 'permissions', title: 'Permission Audit', desc: 'Inspect APKs for trackers & perms', icon: <Shield className="w-4 h-4" />, bg: '#6366f1' },
    ],
  },
  {
    title: 'File & APK Workshop',
    items: [
      { id: 'apk_inspector', title: 'APK / DEX Inspector', desc: 'Strings, smali preview, hex, hashes', icon: <Cpu className="w-4 h-4" />, bg: '#2f7bff' },
      { id: 'file_workshop', title: 'File Diff Workshop', desc: 'Side-by-side config comparison', icon: <FolderOpen className="w-4 h-4" />, bg: '#14a9e0' },
    ],
  },
  {
    title: 'Xiaomi Library',
    items: [
      { id: 'phones', title: 'Phones Library', desc: '22 phones + 3-way compare', icon: <Smartphone className="w-4 h-4" />, bg: '#2f7bff' },
      { id: 'upcoming_phones', title: 'Upcoming Phones', desc: '14 upcoming, paused & rumours', icon: <CalendarClock className="w-4 h-4" />, bg: '#6366f1' },
      { id: 'decoder', title: 'Model & Build Decoder', desc: 'Interactive tappable segments', icon: <Sparkles className="w-4 h-4" />, bg: '#14a9e0' },
      { id: 'device_codes', title: '676 Device Codes', desc: 'Full AA–ZZ allocation grid', icon: <Grid2X2 className="w-4 h-4" />, bg: '#4f8cff' },
      { id: 'codenames', title: 'Codename Explorer', desc: 'Search Xiaomi codenames', icon: <Search className="w-4 h-4" />, bg: '#22b573' },
      { id: 'secret_codes', title: 'Secret Dialer Codes', desc: 'Factory & CIT codes with warnings', icon: <Hash className="w-4 h-4" />, bg: '#f5a700' },
      { id: 'eol_list', title: 'End-of-Support (EOL)', desc: 'Security window tracker', icon: <CalendarClock className="w-4 h-4" />, bg: '#ef4444' },
      { id: 'gcam', title: 'GCam Notes', desc: 'Snapdragon & Dimensity guidance', icon: <Camera className="w-4 h-4" />, bg: '#8b5cf6' },
      { id: 'specs', title: 'Active Phone Specs', desc: 'Current profile details', icon: <Smartphone className="w-4 h-4" />, bg: '#0ea5e9' },
      { id: 'support', title: 'Support & AER', desc: 'Enterprise & EOL status', icon: <Shield className="w-4 h-4" />, bg: '#22b573' },
    ],
  },
  {
    title: 'Private Owner Areas',
    items: [
      { id: 'internal_tracker', title: 'Internal Tracker', desc: 'Auth-gated noindex owner feed', icon: <Lock className="w-4 h-4" />, bg: '#f5a700' },
      { id: 'dumps_browser', title: 'Firmware Dumps', desc: 'Owner-only tree & dump queue', icon: <HardDrive className="w-4 h-4" />, bg: '#6366f1' },
    ],
  },
  {
    title: 'v2.0 Pro Suites (K–R)',
    items: [
      { id: 'hyperos_intel', title: 'HyperOS Intelligence (K)', desc: 'App version diff, flags, region & bootloader diary', icon: <Sparkles className="w-4 h-4" />, bg: '#2f7bff' },
      { id: 'rom_scout_pro', title: 'ROM Scout Pro (L)', desc: 'ROM diff, evidence graph, SoC & model Pro', icon: <Search className="w-4 h-4" />, bg: '#14a9e0' },
      { id: 'apk_workshop_pro', title: 'APK Workshop Pro (M)', desc: 'Packer scan, .so ELF, DEX diff, ARSC & signing lab', icon: <Cpu className="w-4 h-4" />, bg: '#6366f1' },
      { id: 'file_manager_pro', title: 'File Manager Pro (N)', desc: 'Dual-pane, checksum lab, code editor & trash', icon: <FolderOpen className="w-4 h-4" />, bg: '#0ea5e9' },
      { id: 'privacy_pro', title: 'Privacy & Security Pro (O)', desc: 'EXIF cleaner, link check, audit grade & scratchpad', icon: <Shield className="w-4 h-4" />, bg: '#22b573' },
      { id: 'gaming_pro', title: 'Performance & Gaming Pro (P)', desc: 'Live FPS meter, ping/jitter, bench & freeze lists', icon: <Gauge className="w-4 h-4" />, bg: '#f5a700' },
      { id: 'daily_a11y_pro', title: 'Daily & Accessibility Pro (Q)', desc: 'Focus timer, Qibla, recharge tracker & Simple Mode', icon: <Activity className="w-4 h-4" />, bg: '#8b5cf6' },
      { id: 'ecosystem_hub', title: 'Roadmap, Backup & APK Bridge (R)', desc: '180-feature tracker, multi-device, JSON backup & bridge', icon: <HardDrive className="w-4 h-4" />, bg: '#4f8cff' },
    ],
  },
];

export const TOOL_TITLES: Record<ToolPageId, string> = Object.fromEntries(
  TOOL_GROUPS.flatMap((g) => g.items.map((i) => [i.id, i.title])),
) as Record<ToolPageId, string>;

export function ToolHost({ page }: { page: ToolPageId }) {
  switch (page) {
    case 'roms': return <RomBrowserTool />;
    case 'upcoming_updates': return <UpcomingUpdatesTool />;
    case 'rollout_alerts': return <RolloutAlertsTool />;
    case 'update_doctor': return <UpdateDoctorTool />;
    case 'before_update': return <BeforeUpdateTool />;
    case 'verify': return <VerifyRomTool />;
    case 'anti_rollback': return <AntiRollbackTool />;
    case 'flashing': return <FlashingGuidesTool />;
    case 'news': return <NewsTool />;
    case 'phones': return <PhonesLibraryTool />;
    case 'upcoming_phones': return <UpcomingPhonesTool />;
    case 'eol_list': return <EolListTool />;
    case 'decoder': return <DecoderTool />;
    case 'device_codes': return <DeviceCodesTool />;
    case 'codenames': return <CodenameExplorerTool />;
    case 'secret_codes': return <SecretCodesTool />;
    case 'gcam': return <GcamFinderTool />;
    case 'specs': return <SpecsTool />;
    case 'support': return <SupportTool />;
    case 'debloat': return <DebloaterTool />;
    case 'debloat_profiles': return <DebloatProfilesTool />;
    case 'undo_log': return <UndoLogTool />;
    case 'ads_wizard': return <AdsWizardTool />;
    case 'hidden_settings': return <HiddenSettingsTool />;
    case 'hardware_tests': return <HardwareTestsTool />;
    case 'heat_test': return <HeatTestTool />;
    case 'device_check': return <DeviceCheckTool />;
    case 'battery': return <BatteryTool />;
    case 'file_workshop': return <FileWorkshopTool />;
    case 'notif_fixer': return <NotificationFixerTool />;
    case 'dialer': return <DialerTool />;
    case 'auto_start': return <AutoStartTool />;
    case 'permissions': return <PermissionsTool />;
    case 'app_changes': return <AppChangesTool />;
    case 'rollback_app': return <RollbackAppTool />;
    case 'recents': return <RecentsTool />;
    case 'apk_inspector': return <AppsScreen />;
    case 'internal_tracker': return <InternalTrackerTool />;
    case 'dumps_browser': return <DumpsBrowserTool />;
    case 'hyperos_intel': return <HyperOSIntelTool />;
    case 'rom_scout_pro': return <RomScoutProTool />;
    case 'apk_workshop_pro': return <ApkWorkshopProTool />;
    case 'file_manager_pro': return <FileManagerProTool />;
    case 'privacy_pro': return <PrivacySecurityProTool />;
    case 'gaming_pro': return <PerformanceGamingProTool />;
    case 'daily_a11y_pro': return <DailyAccessibilityProTool />;
    case 'ecosystem_hub': return <EcosystemHubTool />;
    default: return <RomBrowserTool />;
  }
}

export function ToolsScreen() {
  const { openTool, recentTools, t } = useApp();
  const [query, setQuery] = useState('');

  const flatTools = useMemo(() => TOOL_GROUPS.flatMap((g) => g.items), []);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TOOL_GROUPS;
    return TOOL_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter(
        (i) => i.title.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q),
      ),
    })).filter((g) => g.items.length > 0);
  }, [query]);

  const recents = recentTools
    .map((id) => flatTools.find((x) => x.id === id))
    .filter((x): x is ToolItem => Boolean(x));

  return (
    <div className="space-y-2">
      <ScreenTitle title={t('nav_tools')} subtitle="Updates, decoders, ROM verification, debloat & Xiaomi library" />
      <SearchInput value={query} onChange={setQuery} placeholder="Search all tools…" />

      {!query && recents.length > 0 && (
        <>
          <SectionHeader title="Recently used" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {recents.map((item) => (
              <Card
                key={item.id}
                onClick={() => openTool(item.id)}
                className="p-3.5 flex flex-col gap-2"
              >
                <div
                  className="w-8 h-8 rounded-[10px] flex items-center justify-center text-white"
                  style={{ backgroundColor: item.bg }}
                >
                  {item.icon}
                </div>
                <div className="text-xs font-semibold text-[var(--text)] leading-snug">{item.title}</div>
              </Card>
            ))}
          </div>
        </>
      )}

      {filteredGroups.map((group) => (
        <div key={group.title}>
          <SectionHeader title={group.title} count={group.items.length} />
          <Card>
            {group.items.map((item, idx) => (
              <div key={item.id}>
                {idx > 0 && <GroupDivider />}
                <SettingRow
                  icon={item.icon}
                  iconBg={item.bg}
                  title={item.title}
                  subtitle={item.desc}
                  onClick={() => openTool(item.id)}
                />
              </div>
            ))}
          </Card>
        </div>
      ))}
    </div>
  );
}
