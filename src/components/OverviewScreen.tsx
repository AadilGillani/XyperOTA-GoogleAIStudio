import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Cpu,
  Download,
  FileSearch,
  Globe,
  History,
  LayoutGrid,
  Newspaper,
  Radar,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BrandWordmark,
  Card,
  GroupDivider,
  InfoRow,
  LogoMark,
  OutlineButton,
  PrimaryButton,
  ProgressRing,
  SectionHeader,
  SettingRow,
  StatusTag,
} from './ui/Primitives';
import { compareVersions, parseRomBuild } from '../lib/decoder';
import { APP_BUILD_NOTE, APP_VERSION, LEGAL_NOTICE, SYSTEM_APPS_CATALOG } from '../data/staticData';

export function OverviewScreen() {
  const {
    device,
    setShowDevicePicker,
    data,
    setTab,
    openTool,
    uiStyle,
    t,
    toast,
    channel,
    discoveries,
  } = useApp();

  const [checking, setChecking] = useState(false);

  const parsedCurrent = useMemo(() => parseRomBuild(device.build), [device.build]);

  // Match real builds from public/data/roms.json for this device's codename
  const deviceBuilds = useMemo(() => {
    const releases = data.roms?.releases ?? [];
    return releases
      .filter((r) => r.codename.toLowerCase() === device.codename.toLowerCase())
      .map((r) => ({ row: r, parsed: parseRomBuild(r.version) }))
      .sort((a, b) => compareVersions(b.parsed.numbers, a.parsed.numbers));
  }, [data.roms, device.codename]);

  const latestForBranch = useMemo(() => {
    return deviceBuilds.find(
      (b) => b.parsed.isStable && b.parsed.regionCode === parsedCurrent.regionCode,
    ) ?? null;
  }, [deviceBuilds, parsedCurrent.regionCode]);

  const newestAnywhere = deviceBuilds.find((b) => b.parsed.isStable) ?? deviceBuilds[0] ?? null;

  const updateAvailable = useMemo(() => {
    if (!latestForBranch || !parsedCurrent.isValid) return false;
    return compareVersions(latestForBranch.parsed.numbers, parsedCurrent.numbers) > 0;
  }, [latestForBranch, parsedCurrent]);

  const systemAppUpdatesCount = useMemo(() => {
    return SYSTEM_APPS_CATALOG.filter((app) => {
      const target = channel === 'GL' ? app.latestGlobal : app.latestChina;
      return target !== app.installedVersion;
    }).length;
  }, [channel]);

  const handleCheckUpdates = () => {
    setChecking(true);
    window.setTimeout(() => {
      setChecking(false);
      toast(
        updateAvailable && latestForBranch
          ? `Found newer build: ${latestForBranch.row.version}`
          : `Checked ${deviceBuilds.length} indexed build${deviceBuilds.length === 1 ? '' : 's'} for ${device.codename}.`,
      );
    }, 650);
  };

  const eolYearsLeft = useMemo(() => {
    const end = new Date(device.eolDate).getTime();
    const diffDays = Math.round((end - Date.now()) / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) return 'Ended';
    const yrs = Math.floor(diffDays / 365);
    const mos = Math.floor((diffDays % 365) / 30);
    if (yrs > 0) return `${yrs}y ${mos}m left`;
    return `${mos}m left`;
  }, [device.eolDate]);

  const possibleNewCount = discoveries.filter((d) => d.category === 'possible_new').length;

  return (
    <div className="relative">
      {/* Subtle blue glow at the top (HyperOS About phone / XyperOTA blue identity) */}
      <div className="xyper-hero-glow absolute inset-x-0 top-0 h-[340px] pointer-events-none" />

      <div className="relative px-4 pb-8 max-w-4xl mx-auto">
        {/* Top bar controls */}
        <div className="flex items-center justify-between pt-3 pb-1">
          <div className="flex items-center gap-2.5">
            {uiStyle === 'classic' && <LogoMark size={36} />}
            <span className="text-xs font-medium text-[var(--text-dim)]">
              XyperOTA {APP_VERSION} · {APP_BUILD_NOTE}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowDevicePicker(true)}
              className="min-h-[38px] px-3.5 rounded-full bg-[var(--card)] border border-[var(--stroke)] text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]/60 transition-colors cursor-pointer"
            >
              {t('switch_device')}
            </button>
            <button
              type="button"
              onClick={handleCheckUpdates}
              aria-label="Refresh update check"
              className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[var(--text)] hover:bg-[var(--card-high)] cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Hero identity */}
        {uiStyle === 'hyperos' ? (
          <div className="flex flex-col items-center text-center pt-6 pb-6">
            <BrandWordmark size="xl" />
            <p className="text-[14px] text-[var(--text-dim)] mt-2 font-mono-data">
              {device.build.replace(/^OS/, '') || parsedCurrent.osLabel}
            </p>
            <p className="text-[13px] text-[var(--text-faint)] mt-1">{t('tagline')}</p>
          </div>
        ) : (
          <Card hero className="p-5 mt-3 mb-4">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold tracking-wider text-[var(--text-dim)] mb-1">
                  ACTIVE DEVICE
                </div>
                <h1 className="text-[22px] font-display font-bold text-[var(--text)] leading-snug">
                  {device.name}
                </h1>
                <div className="text-[13px] font-mono-data text-[var(--text-dim)] mt-0.5 truncate">
                  {device.codename} · {device.model}
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  <StatusTag label={`Android ${device.android}`} tone="green" />
                  <StatusTag label={parsedCurrent.regionName} tone="blue" />
                </div>
              </div>
              <ProgressRing fraction={0.78} size={88} stroke={8} color="var(--accent)">
                <span className="text-[18px] font-display font-bold text-[var(--text)] tabular-nums">
                  {parsedCurrent.numbers.slice(0, 2).join('.') || '?'}
                </span>
                <span className="text-[10px] text-[var(--text-dim)]">HyperOS</span>
              </ProgressRing>
            </div>
          </Card>
        )}

        {/* HyperOS About phone card */}
        <Card className="overflow-hidden">
          <div
            onClick={() => openTool('specs')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter') openTool('specs'); }}
            className="flex items-center gap-4 px-4 py-4 cursor-pointer hover:bg-[var(--card-high)]/60 transition-colors"
          >
            <div className="w-[52px] h-[68px] rounded-[12px] bg-[var(--card-high)] flex items-center justify-center shrink-0 border border-[var(--stroke)]/60">
              <Smartphone className="w-7 h-7 text-[var(--accent)]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[12px] text-[var(--text-dim)]">{t('device_name')}</div>
              <div className="text-[18px] font-display font-semibold text-[var(--text)] leading-snug truncate">
                {device.name}
              </div>
              <div className="text-[12px] font-mono-data text-[var(--text-dim)] truncate">
                {device.codename} · {device.model}
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-faint)] shrink-0 rtl:rotate-180" />
          </div>
          <GroupDivider />
          <InfoRow label={t('storage')} value={`${device.storageUsedGb.toFixed(1)} GB / ${device.storageTotalGb} GB`} />
          <GroupDivider />
          <InfoRow label={t('os_version')} value={device.build.replace(/^OS/, '')} mono />
          <GroupDivider />
          <InfoRow label={t('android_version')} value={`Android ${device.android} (API ${device.sdk})`} />
          <GroupDivider />
          <InfoRow label={t('security_update')} value={device.securityPatch} mono />
        </Card>

        {/* Update status banner */}
        <div className="flex flex-col items-center text-center pt-6 pb-4">
          <div className="inline-flex items-center gap-2 text-[16px] font-display font-semibold text-[var(--text)]">
            {checking ? (
              <RefreshCw className="w-4 h-4 animate-spin text-[var(--accent)]" />
            ) : (
              <CheckCircle2
                className="w-5 h-5"
                style={{ color: updateAvailable ? 'var(--accent)' : latestForBranch ? 'var(--green)' : 'var(--amber)' }}
              />
            )}
            <span>
              {checking
                ? t('checking')
                : updateAvailable
                  ? t('update_available')
                  : latestForBranch
                    ? t('up_to_date')
                    : t('no_data_branch')}
            </span>
          </div>
          <p className="text-[13px] text-[var(--text-dim)] mt-1 max-w-md">
            {checking
              ? `Scanning indexed releases for ${device.codename}`
              : updateAvailable && latestForBranch
                ? `${latestForBranch.parsed.osLabel} · ${latestForBranch.row.version}`
                : newestAnywhere
                  ? `Newest indexed: ${newestAnywhere.row.version} (${newestAnywhere.row.region})`
                  : `Browse all ${data.roms?.releases.length ?? 0} indexed builds inside All Builds.`}
          </p>
        </div>

        {/* Main CTA */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <PrimaryButton
            onClick={handleCheckUpdates}
            disabled={checking}
            className="flex-1"
            icon={<RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />}
          >
            {checking ? t('checking') : t('check_updates')}
          </PrimaryButton>
          <OutlineButton
            onClick={() => openTool('roms')}
            className="flex-1 sm:flex-none"
            icon={<Globe className="w-4 h-4" />}
          >
            All builds ({data.roms?.releases.length ?? 0})
          </OutlineButton>
        </div>

        {/* Prominent System APKs & ROM Scout quick strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
          <Card
            onClick={() => setTab('updates')}
            className="p-4 flex items-center gap-3.5 border border-[var(--accent)]/25"
          >
            <div className="w-11 h-11 rounded-[14px] flex items-center justify-center text-white shrink-0" style={{ background: 'linear-gradient(135deg, var(--accent), #1a4fd6)' }}>
              <Download className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[15px] font-semibold text-[var(--text)]">System APKs</div>
              <div className="text-[12px] text-[var(--text-dim)] truncate">
                {systemAppUpdatesCount} newer versions tracked · own-server delivery
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-faint)] shrink-0 rtl:rotate-180" />
          </Card>

          <Card
            onClick={() => setTab('romscout')}
            className="p-4 flex items-center gap-3.5 border border-[var(--accent)]/25"
          >
            <div className="w-11 h-11 rounded-[14px] flex items-center justify-center text-white shrink-0" style={{ background: 'linear-gradient(135deg, #14a9e0, var(--accent))' }}>
              <Radar className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[15px] font-semibold text-[var(--text)]">ROM Scout</div>
              <div className="text-[12px] text-[var(--text-dim)] truncate">
                {possibleNewCount} hedged leads · Tier A/B built-in
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-faint)] shrink-0 rtl:rotate-180" />
          </Card>
        </div>

        {/* System updates section */}
        <SectionHeader title={t('system_updates')} />
        <Card className="overflow-hidden">
          <SettingRow
            icon={<Globe className="w-4 h-4" />}
            iconBg="#2f7bff"
            title={`Latest for ${parsedCurrent.regionName}`}
            subtitle={latestForBranch?.row.version ?? 'Not indexed yet — browse all regions'}
            value={latestForBranch?.parsed.osLabel}
            onClick={() => openTool('roms')}
          />
          <GroupDivider />
          <SettingRow
            icon={<Sparkles className="w-4 h-4" />}
            iconBg="#6366f1"
            title="HyperOS 4 & upcoming updates"
            subtitle="Eligibility, regional rollout tracker and upcoming devices"
            onClick={() => openTool('upcoming_updates')}
          />
          <GroupDivider />
          <SettingRow
            icon={<Search className="w-4 h-4" />}
            iconBg="#14a9e0"
            title="Model and build decoder"
            subtitle="Interactive pill breakdown for any build or model number"
            onClick={() => openTool('decoder')}
          />
          <GroupDivider />
          <SettingRow
            icon={<FileSearch className="w-4 h-4" />}
            iconBg="#16a35a"
            title="ROM download verifier"
            subtitle="Real browser MD5 & SHA-256 checksum verification"
            onClick={() => openTool('verify')}
          />
        </Card>

        {/* What's next estimates */}
        <SectionHeader title={t('whats_next')} />
        <Card className="overflow-hidden">
          <div className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-[var(--text-dim)]">Next security patch</div>
                <div className="text-[15px] font-semibold text-[var(--text)] mt-0.5">
                  Bi-monthly / quarterly cadence
                </div>
                <div className="text-xs text-[var(--text-faint)] mt-0.5">
                  Current patch: {device.securityPatch}. Xiaomi does not announce exact rollout dates.
                </div>
              </div>
              <StatusTag label="Estimate" tone="amber" />
            </div>
            <div className="h-px bg-[var(--stroke)]/60" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-[var(--text-dim)]">Support window</div>
                <div className="text-[15px] font-semibold text-[var(--text)] mt-0.5">
                  Until {device.eolDate} ({eolYearsLeft})
                </div>
                <div className="text-xs text-[var(--text-faint)] mt-0.5">
                  Android Enterprise Recommended: {device.isAer ? 'Listed' : 'Not listed'}
                </div>
              </div>
              <StatusTag label={eolYearsLeft === 'Ended' ? 'Ended' : 'Supported'} tone={eolYearsLeft === 'Ended' ? 'red' : 'green'} />
            </div>
          </div>
        </Card>

        {/* Your phone section */}
        <SectionHeader title={t('your_phone')} />
        <Card className="overflow-hidden">
          <SettingRow
            icon={<Cpu className="w-4 h-4" />}
            iconBg="#2f7bff"
            title="Phones, specs & rankings"
            subtitle={`${data.phones.length || 22} devices with side-by-side comparison`}
            onClick={() => openTool('phones')}
          />
          <GroupDivider />
          <SettingRow
            icon={<ShieldCheck className="w-4 h-4" />}
            iconBg="#16a35a"
            title="Support and end of life"
            subtitle={`Security patch ${device.securityPatch}`}
            value={eolYearsLeft}
            onClick={() => openTool('support')}
          />
          <GroupDivider />
          <SettingRow
            icon={<Newspaper className="w-4 h-4" />}
            iconBg="#0ea5e9"
            title="News & release notes"
            subtitle="XyperOTA posts and latest indexed ROM sightings"
            onClick={() => openTool('news')}
          />
        </Card>

        {/* App updates section */}
        <SectionHeader title={t('app_updates')} />
        <Card className="overflow-hidden">
          <SettingRow
            icon={<Download className="w-4 h-4" />}
            iconBg="#2f7bff"
            title="System apps"
            subtitle="HyperOS & MIUI apps with own-server download status"
            value={`${systemAppUpdatesCount} updates`}
            onClick={() => setTab('updates')}
          />
          <GroupDivider />
          <SettingRow
            icon={<LayoutGrid className="w-4 h-4" />}
            iconBg="#6366f1"
            title="All apps & inspector"
            subtitle="Permissions, trackers, manifest and DEX analyzer"
            onClick={() => setTab('apps')}
          />
          <GroupDivider />
          <SettingRow
            icon={<History className="w-4 h-4" />}
            iconBg="#64748b"
            title="File & APK Workshop"
            subtitle="Dual-pane explorer, hex preview, ZIP & DEX strings"
            onClick={() => openTool('file_workshop')}
          />
          <GroupDivider />
          <SettingRow
            icon={<Wrench className="w-4 h-4" />}
            iconBg="#14a9e0"
            title="All tools"
            subtitle="Debloater, ads wizard, secret codes, hardware tests"
            onClick={() => setTab('tools')}
          />
        </Card>

        {/* Your ROM summary */}
        <SectionHeader title={t('your_rom')} />
        <Card className="overflow-hidden py-1">
          <InfoRow label="Build" value={device.build} mono />
          <GroupDivider />
          <InfoRow label="System" value={parsedCurrent.osLabel} />
          <GroupDivider />
          <InfoRow label="Branch" value={`${parsedCurrent.regionName} ${parsedCurrent.isStable ? 'Stable' : 'Beta / Special'}`} />
          <GroupDivider />
          <InfoRow label="Android" value={`${device.android} (API ${device.sdk})`} />
          <GroupDivider />
          <InfoRow label="Codename" value={device.codename} mono />
          {parsedCurrent.deviceCode && (
            <>
              <GroupDivider />
              <InfoRow label="Device code" value={parsedCurrent.deviceCode} mono />
            </>
          )}
        </Card>

        {/* Legal notice & ecosystem attribution */}
        <p className="text-[11px] text-[var(--text-faint)] leading-relaxed px-2 pt-5">
          {LEGAL_NOTICE} Public build archive counts are preserved as shipped in the repository dataset.
        </p>
      </div>
    </div>
  );
}
