import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Info,
  Share2,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SYSTEM_APPS_CATALOG } from '../data/staticData';
import type { SystemAppItem, SystemAppVersion } from '../types/xyper';
import {
  AppAvatar,
  Card,
  GroupDivider,
  InfoRow,
  Modal,
  OutlineButton,
  PrimaryButton,
  ScreenTitle,
  SearchInput,
  SectionHeader,
  SegmentedToggle,
  StatusTag,
  WarningBanner,
} from './ui/Primitives';

export function SystemAppsScreen() {
  const { channel, setChannel, copyText, toast, t } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'latest' | 'name' | 'versions'>('latest');
  const [expandedPkg, setExpandedPkg] = useState<string | null>(null);
  const [selectedApp, setSelectedApp] = useState<SystemAppItem | null>(null);
  const [selectedVersion, setSelectedVersion] = useState<{ app: SystemAppItem; ver: SystemAppVersion } | null>(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(SYSTEM_APPS_CATALOG.map((a) => a.category)))],
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SYSTEM_APPS_CATALOG.filter((app) => {
      if (category !== 'All' && app.category !== category) return false;
      if (q && !app.name.toLowerCase().includes(q) && !app.packageName.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'versions') return b.versions.length - a.versions.length;
      const dateA = a.versions[0]?.date ?? '';
      const dateB = b.versions[0]?.date ?? '';
      return dateB.localeCompare(dateA);
    });
  }, [query, category, sortBy]);

  const updatesReady = filtered.filter((app) => {
    const target = channel === 'GL' ? app.latestGlobal : app.latestChina;
    return target !== app.installedVersion;
  });
  const upToDate = filtered.filter((app) => {
    const target = channel === 'GL' ? app.latestGlobal : app.latestChina;
    return target === app.installedVersion;
  });

  const handleShare = (app: SystemAppItem, ver?: SystemAppVersion) => {
    const url = ver
      ? `https://xyperota.app/system-apps/${app.packageName}/${encodeURIComponent(ver.version)}`
      : `https://xyperota.app/system-apps/${app.packageName}`;
    copyText(url, `Copied XyperOTA link`);
  };

  return (
    <div className="px-4 pb-10 max-w-4xl mx-auto">
      <ScreenTitle
        title={t('system_apks_title')}
        subtitle={t('system_apks_sub')}
        action={
          <SegmentedToggle
            value={channel}
            onChange={setChannel}
            options={[
              { value: 'GL', label: t('global') },
              { value: 'CN', label: t('china') },
            ]}
          />
        }
      />

      {/* Summary card */}
      <Card hero className="p-5 mb-4">
        <div className="flex items-center gap-4">
          <div
            className="w-14 h-14 rounded-[18px] flex items-center justify-center font-display text-2xl font-bold text-white shrink-0 tabular-nums"
            style={{ background: 'linear-gradient(135deg, var(--accent), #1a4fd6)' }}
          >
            {updatesReady.length}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[17px] font-display font-bold text-[var(--text)]">
              {updatesReady.length === 0
                ? 'All tracked apps up to date'
                : `${updatesReady.length} newer version${updatesReady.length === 1 ? '' : 's'} tracked`}
            </div>
            <div className="text-[13px] text-[var(--text-dim)] mt-0.5">
              {SYSTEM_APPS_CATALOG.length} featured system apps · {channel === 'GL' ? 'Global' : 'China'} branch · own-server delivery
            </div>
          </div>
        </div>
        <p className="text-[12px] text-[var(--text-faint)] mt-3 leading-relaxed">
          System APK downloads use XyperOTA’s own URL scheme (<span className="font-mono-data">xyperota.app/system-apps/download/&lt;pkg&gt;/&lt;ver&gt;.apk</span>).
          No external third-party APK mirrors or redirects are linked. Files show an honest pending status until verified hosted on our server.
        </p>
      </Card>

      {/* Filters */}
      <div className="space-y-2.5 mb-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Search app name or package…" />
        <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar pb-1">
          <div className="flex items-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-[var(--card)] text-[var(--text-dim)] border border-[var(--stroke)] hover:text-[var(--text)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'latest' | 'name' | 'versions')}
            aria-label="Sort apps"
            className="bg-[var(--card)] border border-[var(--stroke)] text-[var(--text)] text-xs font-medium rounded-full px-3 py-1.5 focus:outline-none focus:border-[var(--accent)] shrink-0 cursor-pointer"
          >
            <option value="latest">Latest date</option>
            <option value="name">Name (A–Z)</option>
            <option value="versions">Version count</option>
          </select>
        </div>
      </div>

      {/* Updates ready list */}
      {updatesReady.length > 0 && (
        <>
          <SectionHeader title="Newer version available" count={updatesReady.length} />
          <div className="space-y-2.5">
            {updatesReady.map((app) => {
              const targetVer = channel === 'GL' ? app.latestGlobal : app.latestChina;
              const isOpen = expandedPkg === app.packageName;
              const latestObj = app.versions.find((v) => v.version === targetVer) ?? app.versions[0];
              return (
                <Card key={app.packageName} className="overflow-hidden">
                  <div
                    onClick={() => setExpandedPkg(isOpen ? null : app.packageName)}
                    className="flex items-center gap-3 p-3.5 cursor-pointer hover:bg-[var(--card-high)]/50 transition-colors"
                  >
                    <div className="w-1 self-stretch rounded-full bg-[var(--accent)] shrink-0" />
                    <AppAvatar name={app.name} pkg={app.packageName} size={44} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[15px] font-semibold text-[var(--text)] truncate">{app.name}</span>
                        {app.isProtected && <StatusTag label="Core" tone="amber" />}
                      </div>
                      <div className="text-[12px] font-mono-data text-[var(--text-dim)] truncate mt-0.5">
                        {app.installedVersion} → <span className="text-[var(--accent)] font-semibold">{targetVer}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedApp(app);
                      }}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0 cursor-pointer"
                      style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
                      aria-label={`View ${app.name} versions`}
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[var(--text-faint)] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[var(--text-faint)] shrink-0" />
                    )}
                  </div>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-2 border-t border-[var(--stroke)]/60 space-y-3">
                      <p className="text-[13px] text-[var(--text-dim)] leading-relaxed">{app.shortDesc}</p>
                      <div className="text-[12px] text-[var(--text-faint)]">
                        <span className="font-semibold text-[var(--text)]">Latest entry:</span>{' '}
                        {latestObj.date} · {latestObj.sizeMb} · {latestObj.minAndroid} · {latestObj.arch}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <PrimaryButton
                          onClick={() => setSelectedVersion({ app, ver: latestObj })}
                          className="min-h-[40px] text-xs px-4"
                        >
                          Version details
                        </PrimaryButton>
                        <OutlineButton
                          onClick={() => setSelectedApp(app)}
                          className="min-h-[40px] text-xs px-4"
                        >
                          All versions ({app.versions.length})
                        </OutlineButton>
                        <OutlineButton
                          onClick={() => handleShare(app, latestObj)}
                          className="min-h-[40px] text-xs px-4"
                          icon={<Share2 className="w-3.5 h-3.5" />}
                        >
                          Share
                        </OutlineButton>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Up to date */}
      {upToDate.length > 0 && (
        <>
          <SectionHeader title="Up to date on selected branch" count={upToDate.length} />
          <div className="space-y-2">
            {upToDate.map((app) => (
              <Card
                key={app.packageName}
                onClick={() => setSelectedApp(app)}
                className="flex items-center gap-3 p-3.5"
              >
                <AppAvatar name={app.name} pkg={app.packageName} size={42} />
                <div className="flex-1 min-w-0">
                  <div className="text-[15px] font-semibold text-[var(--text)] truncate">{app.name}</div>
                  <div className="text-[12px] font-mono-data text-[var(--text-dim)] truncate">
                    {app.installedVersion}
                  </div>
                </div>
                <CheckCircle2 className="w-5 h-5 text-[var(--green)] shrink-0" />
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Per-app modal */}
      <Modal
        open={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={selectedApp ? selectedApp.name : ''}
      >
        {selectedApp && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <AppAvatar name={selectedApp.name} pkg={selectedApp.packageName} size={52} />
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-mono-data text-[var(--text-dim)] break-all">
                  {selectedApp.packageName}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <StatusTag label={selectedApp.category} tone="blue" />
                  <button
                    type="button"
                    onClick={() => copyText(selectedApp.packageName, 'Package copied')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] cursor-pointer"
                  >
                    <Copy className="w-3 h-3" /> Copy
                  </button>
                </div>
              </div>
            </div>

            <p className="text-sm text-[var(--text-dim)] leading-relaxed">{selectedApp.shortDesc}</p>

            <WarningBanner
              title="If disabled"
              body={selectedApp.ifOff}
              tone={selectedApp.isProtected ? 'red' : 'amber'}
            />

            <div>
              <h4 className="text-xs font-semibold text-[var(--text-dim)] mb-2">Version history</h4>
              <div className="space-y-2">
                {selectedApp.versions.map((ver) => (
                  <Card
                    key={ver.version}
                    onClick={() => setSelectedVersion({ app: selectedApp, ver })}
                    className="p-3.5 border border-[var(--stroke)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-data text-sm font-semibold text-[var(--text)]">{ver.version}</span>
                      <StatusTag label={ver.region} tone="blue" />
                    </div>
                    <div className="text-xs text-[var(--text-dim)] mt-1">
                      {ver.date} · {ver.sizeMb} · {ver.minAndroid} · {ver.arch}
                    </div>
                    <div className="text-xs text-[var(--text-faint)] mt-1">{ver.changelog}</div>
                  </Card>
                ))}
              </div>
            </div>

            <OutlineButton
              onClick={() => handleShare(selectedApp)}
              className="w-full"
              icon={<Share2 className="w-4 h-4" />}
            >
              Copy xyperota.app page link
            </OutlineButton>
          </div>
        )}
      </Modal>

      {/* Per-version modal */}
      <Modal
        open={Boolean(selectedVersion)}
        onClose={() => setSelectedVersion(null)}
        title={selectedVersion ? `${selectedVersion.app.name} ${selectedVersion.ver.version}` : ''}
      >
        {selectedVersion && (
          <div className="space-y-4">
            <Card className="border border-[var(--stroke)] py-1 overflow-hidden">
              <InfoRow label="Package" value={selectedVersion.app.packageName} mono />
              <GroupDivider />
              <InfoRow label="Version" value={selectedVersion.ver.version} mono />
              <GroupDivider />
              <InfoRow label="Region" value={selectedVersion.ver.region} />
              <GroupDivider />
              <InfoRow label="Release date" value={selectedVersion.ver.date} mono />
              <GroupDivider />
              <InfoRow label="File size" value={selectedVersion.ver.sizeMb} />
              <GroupDivider />
              <InfoRow label="Minimum Android" value={selectedVersion.ver.minAndroid} />
              <GroupDivider />
              <InfoRow label="Architecture" value={selectedVersion.ver.arch} mono />
              <GroupDivider />
              <InfoRow label="SHA-256" value={selectedVersion.ver.sha256 ?? 'Not yet verified on server'} mono />
            </Card>

            <div className="text-sm text-[var(--text-dim)]">
              <div className="font-semibold text-[var(--text)] mb-1">Notes</div>
              {selectedVersion.ver.changelog}
            </div>

            {selectedVersion.ver.status === 'pending_own_server' ? (
              <WarningBanner
                title="Download pending XyperOTA server verification"
                body={`Target own-server route: ${selectedVersion.ver.ownDownloadUrl}. Downloads are served strictly from XyperOTA servers once verified; no external third-party links are shown.`}
                tone="blue"
              />
            ) : (
              <PrimaryButton
                onClick={() => toast('Downloading from XyperOTA server…')}
                className="w-full"
                icon={<Download className="w-4 h-4" />}
              >
                Download APK
              </PrimaryButton>
            )}

            <div className="flex items-start gap-2.5 text-xs text-[var(--text-faint)] leading-relaxed">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[var(--amber)]" />
              <span>
                Safe install check: Android only updates system apps when signed with the same Xiaomi key and compatible major HyperOS line. On HyperOS, install via Xiaomi File Manager if prompted.
              </span>
            </div>

            <div className="flex gap-2">
              <OutlineButton
                onClick={() => copyText(selectedVersion.ver.ownDownloadUrl, 'Target URL copied')}
                className="flex-1"
                icon={<Copy className="w-4 h-4" />}
              >
                Copy URL
              </OutlineButton>
              <OutlineButton
                onClick={() => handleShare(selectedVersion.app, selectedVersion.ver)}
                className="flex-1"
                icon={<Share2 className="w-4 h-4" />}
              >
                Share page
              </OutlineButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
