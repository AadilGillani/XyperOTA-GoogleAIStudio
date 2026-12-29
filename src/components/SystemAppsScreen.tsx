import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Info,
  Share2,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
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

type RegionFilter = 'ALL' | 'Global' | 'China' | 'Universal / China';

const RECENT_CUTOFF = '2026-12-15';

function formatSize(sizeMb: number | null): string {
  return typeof sizeMb === 'number' ? `${sizeMb.toFixed(2)} MB` : 'Size TBA';
}

function getCanonicalAppUrl(pkg: string) {
  return `https://xyperota.app/system-apps/${encodeURIComponent(pkg)}`;
}

function getCanonicalVersionUrl(pkg: string, version: string) {
  return `https://xyperota.app/system-apps/${encodeURIComponent(pkg)}/${encodeURIComponent(version)}`;
}

export function SystemAppsScreen() {
  const { data, copyText, toast, t } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('ALL');
  const [sortBy, setSortBy] = useState<'latest' | 'name' | 'versions'>('latest');
  const [selectedApp, setSelectedApp] = useState<SystemAppItem | null>(null);
  const [selectedVerIdx, setSelectedVerIdx] = useState<number | null>(null);
  const [indexingNotice, setIndexingNotice] = useState<string | null>(null);
  const [deepLinkChecked, setDeepLinkChecked] = useState(false);

  const dataset = data.systemApps;
  const allApps = dataset?.apps ?? [];

  // Handle legacy query URLs (?package=...&version=...) and clean routes (/system-apps/:pkg/:ver)
  useEffect(() => {
    if (deepLinkChecked || !allApps.length) return;
    setDeepLinkChecked(true);
    try {
      const url = new URL(window.location.href);
      let pkg = url.searchParams.get('package') || '';
      let ver = url.searchParams.get('version') || '';

      if (!pkg && url.pathname.startsWith('/system-apps/')) {
        const parts = url.pathname.replace(/^\/system-apps\/?/, '').split('/').filter(Boolean);
        if (parts[0] && !parts[0].endsWith('.html')) {
          pkg = decodeURIComponent(parts[0]);
          if (parts[1]) ver = decodeURIComponent(parts[1]);
        }
      }
      if (!pkg) return;
      const foundApp = allApps.find((a) => a.packageName.toLowerCase() === pkg.toLowerCase());
      if (!foundApp) return;
      setSelectedApp(foundApp);
      if (ver) {
        const idx = foundApp.versions.findIndex((v) => v.version === ver);
        if (idx >= 0) {
          setSelectedVerIdx(idx);
          setIndexingNotice(null);
        } else {
          setSelectedVerIdx(null);
          setIndexingNotice(`Version "${ver}" is being indexed for ${foundApp.name}. Showing the latest tracked versions below.`);
        }
      }
    } catch {
      // ignore invalid URLs
    }
  }, [allApps, deepLinkChecked]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(allApps.map((a) => a.category))).sort()],
    [allApps],
  );

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allApps
      .map((app) => {
        const matchingVersions =
          regionFilter === 'ALL'
            ? app.versions
            : app.versions.filter((v) => {
                if (regionFilter === 'China') return v.region === 'China' || v.region === 'Universal / China';
                return v.region === regionFilter;
              });
        return { app, matchingVersions };
      })
      .filter(({ app, matchingVersions }) => {
        if (category !== 'All' && app.category !== category) return false;
        if (regionFilter !== 'ALL' && matchingVersions.length === 0 && app.versions.length > 0) return false;
        if (q && !app.name.toLowerCase().includes(q) && !app.packageName.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.app.name.localeCompare(b.app.name);
        if (sortBy === 'versions') return b.matchingVersions.length - a.matchingVersions.length;
        const dateA = a.matchingVersions[0]?.date ?? '';
        const dateB = b.matchingVersions[0]?.date ?? '';
        return dateB.localeCompare(dateA) || a.app.name.localeCompare(b.app.name);
      });
  }, [allApps, query, category, regionFilter, sortBy]);

  const openApp = (app: SystemAppItem) => {
    setSelectedApp(app);
    setSelectedVerIdx(null);
    setIndexingNotice(null);
  };

  const selectedVersion: SystemAppVersion | null =
    selectedApp && selectedVerIdx !== null ? (selectedApp.versions[selectedVerIdx] ?? null) : null;

  const shareText = (app: SystemAppItem, ver?: SystemAppVersion) =>
    ver ? `${app.name} ${ver.version} (${ver.region}) on XyperOTA` : `${app.name} HyperOS system app updates on XyperOTA`;

  const shareUrl = (app: SystemAppItem, ver?: SystemAppVersion) =>
    ver ? getCanonicalVersionUrl(app.packageName, ver.version) : getCanonicalAppUrl(app.packageName);

  const universalCount = dataset?.regionCounts['Universal / China'] ?? 0;
  const chinaCount = dataset?.regionCounts['China'] ?? 0;
  const globalCount = dataset?.regionCounts['Global'] ?? 0;

  return (
    <div className="space-y-4">
      <ScreenTitle
        title={t('system_apks_title')}
        subtitle="HyperOS 2–4 system app APKs · own-server delivery only"
      />

      {/* Exact dataset summary */}
      <Card hero className="p-5">
        <div className="flex items-start gap-4">
          <div
            className="w-14 h-14 rounded-[18px] flex items-center justify-center font-display text-2xl font-bold text-white shrink-0 tabular-nums"
            style={{ background: 'linear-gradient(135deg, var(--accent), #1a4fd6)' }}
          >
            {allApps.length || '—'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="text-[17px] font-display font-bold text-[var(--text)]">
                {allApps.length} apps · {dataset?.totalVersions ?? 0} versions
              </div>
              {dataset?.updated && <StatusTag label={`Updated ${dataset.updated}`} tone="blue" />}
            </div>
            <div className="text-[12px] text-[var(--text-dim)] mt-1 tabular-nums">
              Universal / China: {universalCount} · China: {chinaCount} · Global: {globalCount}
            </div>
            <p className="text-[12px] text-[var(--text-faint)] mt-2 leading-relaxed">
              Every download uses XyperOTA’s own route (<span className="font-mono-data">xyperota.app/system-apps/download/&lt;pkg&gt;/&lt;ver&gt;.apk</span>). No external APK mirrors or redirects are linked. Files show an honest pending state until verified hosted on our server.
            </p>
          </div>
        </div>
      </Card>

      {/* Search & filters */}
      <div className="space-y-2.5">
        <SearchInput value={query} onChange={setQuery} placeholder="Search app name or package (e.g. com.miui.home)…" />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="overflow-x-auto no-scrollbar max-w-full">
            <SegmentedToggle<RegionFilter>
              value={regionFilter}
              onChange={setRegionFilter}
              options={[
                { value: 'ALL', label: 'All' },
                { value: 'Global', label: `Global (${globalCount})` },
                { value: 'China', label: `China (${chinaCount + universalCount})` },
                { value: 'Universal / China', label: 'Universal' },
              ]}
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'latest' | 'name' | 'versions')}
            aria-label="Sort system apps"
            className="min-h-[38px] bg-[var(--card)] border border-[var(--stroke)] text-[var(--text)] text-xs font-semibold rounded-full px-3 focus:outline-none focus:border-[var(--accent)] shrink-0 cursor-pointer"
          >
            <option value="latest">Sort: Latest update</option>
            <option value="name">Sort: Name (A–Z)</option>
            <option value="versions">Sort: Version count</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[34px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--card)] text-[var(--text-dim)] border border-[var(--stroke)] hover:text-[var(--text)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* App directory */}
      <SectionHeader title="Tracked system apps" count={filteredApps.length} />

      {data.loading && !allApps.length ? (
        <Card className="p-8 text-center text-sm text-[var(--text-dim)]">Loading system-apps.json…</Card>
      ) : filteredApps.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[var(--text-dim)]">No system apps match your current filters.</Card>
      ) : (
        <div className="space-y-2.5">
          {filteredApps.map(({ app, matchingVersions }) => {
            const latest = matchingVersions[0] ?? app.versions[0] ?? null;
            const isRecent = Boolean(latest?.date && latest.date >= RECENT_CUTOFF);
            return (
              <Card
                key={app.packageName}
                onClick={() => openApp(app)}
                className="p-3.5 flex items-center gap-3.5"
              >
                <AppAvatar name={app.iconLetter || app.name} pkg={app.packageName} size={46} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[15px] font-semibold text-[var(--text)] truncate">{app.name}</span>
                    <StatusTag label={app.category} tone="muted" />
                    {isRecent && <StatusTag label="Recent" tone="green" />}
                    {app.versions.length === 0 && <StatusTag label="Indexing" tone="amber" />}
                  </div>
                  <div className="text-[12px] font-mono-data text-[var(--text-dim)] truncate mt-0.5">
                    {app.packageName}
                  </div>
                  <div className="text-[12px] text-[var(--text-faint)] mt-0.5 truncate tabular-nums">
                    {latest
                      ? `${latest.version} · ${latest.region} · ${latest.date} · ${formatSize(latest.sizeMb)}`
                      : 'No versions indexed yet — check back soon'}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-xs font-bold text-[var(--accent)] tabular-nums">
                    {matchingVersions.length} ver
                  </span>
                  <ChevronRight className="w-4 h-4 text-[var(--text-faint)] rtl:rotate-180" />
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* App detail modal */}
      <Modal
        open={Boolean(selectedApp) && selectedVerIdx === null}
        onClose={() => setSelectedApp(null)}
        title={selectedApp ? selectedApp.name : ''}
      >
        {selectedApp && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <AppAvatar name={selectedApp.iconLetter || selectedApp.name} pkg={selectedApp.packageName} size={52} />
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-mono-data text-[var(--text-dim)] break-all">
                  {selectedApp.packageName}
                </div>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <StatusTag label={selectedApp.category} tone="blue" />
                  <span className="text-xs text-[var(--text-faint)] tabular-nums">
                    {selectedApp.versions.length} version{selectedApp.versions.length === 1 ? '' : 's'}
                  </span>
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

            {indexingNotice && (
              <WarningBanner title="Version being indexed" body={indexingNotice} tone="amber" />
            )}

            <p className="text-sm text-[var(--text-dim)] leading-relaxed">{selectedApp.description}</p>

            {selectedApp.versions.length === 0 ? (
              <WarningBanner
                title="No versions indexed yet"
                body="This package is tracked in XyperOTA’s system-app catalog. Version entries will appear here once verified and indexed."
                tone="blue"
              />
            ) : (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-semibold text-[var(--text-dim)]">
                    Version history (newest first)
                  </h4>
                  <button
                    type="button"
                    onClick={() => setSelectedVerIdx(0)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Open latest
                  </button>
                </div>
                <div className="space-y-2 max-h-[46vh] overflow-y-auto pe-1">
                  {selectedApp.versions.map((ver, idx) => (
                    <Card
                      key={`${ver.version}-${idx}`}
                      onClick={() => setSelectedVerIdx(idx)}
                      className={`p-3.5 border ${idx === 0 ? 'border-[var(--accent)]/45' : 'border-[var(--stroke)]'}`}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-mono-data text-sm font-semibold text-[var(--text)] break-all">
                          {ver.version}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {idx === 0 && <StatusTag label="Latest" tone="green" />}
                          <StatusTag label={ver.region} tone="blue" />
                        </div>
                      </div>
                      <div className="text-xs text-[var(--text-dim)] mt-1 tabular-nums">
                        {ver.date || 'Date TBA'} · {formatSize(ver.sizeMb)}
                        {ver.minAndroid ? ` · Android ${ver.minAndroid}` : ''}
                        {ver.arch ? ` · ${ver.arch}` : ''}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <OutlineButton
                onClick={() => copyText(getCanonicalAppUrl(selectedApp.packageName), 'Copied XyperOTA app link')}
                className="flex-1"
                icon={<Share2 className="w-4 h-4" />}
              >
                Copy page link
              </OutlineButton>
            </div>
          </div>
        )}
      </Modal>

      {/* Version detail modal */}
      <Modal
        open={Boolean(selectedApp && selectedVersion)}
        onClose={() => setSelectedVerIdx(null)}
        title={selectedApp && selectedVersion ? `${selectedApp.name}` : ''}
      >
        {selectedApp && selectedVersion && selectedVerIdx !== null && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setSelectedVerIdx(null)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> All {selectedApp.versions.length} versions
              </button>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={selectedVerIdx <= 0}
                  onClick={() => setSelectedVerIdx((i) => (i !== null && i > 0 ? i - 1 : i))}
                  className="min-h-[32px] px-2.5 rounded-full bg-[var(--card-high)] border border-[var(--stroke)] text-[11px] font-semibold disabled:opacity-40 cursor-pointer"
                >
                  Newer
                </button>
                <button
                  type="button"
                  disabled={selectedVerIdx >= selectedApp.versions.length - 1}
                  onClick={() => setSelectedVerIdx((i) => (i !== null && i < selectedApp.versions.length - 1 ? i + 1 : i))}
                  className="min-h-[32px] px-2.5 rounded-full bg-[var(--card-high)] border border-[var(--stroke)] text-[11px] font-semibold disabled:opacity-40 cursor-pointer"
                >
                  Older
                </button>
              </div>
            </div>

            <Card className="border border-[var(--stroke)] py-1 overflow-hidden">
              <InfoRow label="Package" value={selectedApp.packageName} mono />
              <GroupDivider />
              <InfoRow label="Version" value={selectedVersion.version} mono />
              <GroupDivider />
              <InfoRow label="Region" value={selectedVersion.region} />
              <GroupDivider />
              <InfoRow label="Date" value={selectedVersion.date || 'TBA'} mono />
              <GroupDivider />
              <InfoRow label="File size" value={formatSize(selectedVersion.sizeMb)} />
              <GroupDivider />
              <InfoRow label="Min Android" value={selectedVersion.minAndroid ?? 'Not listed yet'} />
              <GroupDivider />
              <InfoRow label="Architecture" value={selectedVersion.arch ?? 'Not listed yet'} mono />
              <GroupDivider />
              <InfoRow label="SHA-256" value={selectedVersion.sha256 ?? 'Pending server verification'} mono />
            </Card>

            {selectedVersion.changelog.length > 0 && (
              <div className="space-y-1 text-xs text-[var(--text-dim)]">
                <div className="font-semibold text-[var(--text)]">Changelog</div>
                <ul className="list-disc ps-4 space-y-0.5">
                  {selectedVersion.changelog.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>
            )}

            {selectedVersion.downloadUrl && selectedVersion.status === 'hosted' ? (
              <PrimaryButton
                onClick={() => {
                  window.open(selectedVersion.downloadUrl!, '_blank', 'noopener,noreferrer');
                  toast('Opening XyperOTA server download…');
                }}
                className="w-full"
                icon={<Download className="w-4 h-4" />}
              >
                Download from XyperOTA server
              </PrimaryButton>
            ) : (
              <WarningBanner
                title="Download coming to XyperOTA servers"
                body={`Own-server target: ${selectedVersion.ownDownloadUrl}. ${dataset?.note ?? 'Pending own server deployment.'} No external third-party mirrors are linked.`}
                tone="blue"
              />
            )}

            <div className="flex items-start gap-2.5 text-xs text-[var(--text-faint)] leading-relaxed">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[var(--amber)]" />
              <span>
                Safe install guide: Android only installs system-app updates signed with the same Xiaomi key and compatible HyperOS branch. Use Xiaomi File Manager if prompted on HyperOS.
              </span>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-[var(--text-dim)] flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5" /> Share official xyperota.app page
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <OutlineButton
                  onClick={() => copyText(shareUrl(selectedApp, selectedVersion), 'Copied xyperota.app link')}
                  className="!min-h-[38px] !px-2 !text-xs"
                  icon={<Copy className="w-3.5 h-3.5" />}
                >
                  Copy link
                </OutlineButton>
                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl(selectedApp, selectedVersion))}&text=${encodeURIComponent(shareText(selectedApp, selectedVersion))}`}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[38px] px-2 rounded-full bg-[var(--card-high)] border border-[var(--stroke)] text-[var(--text)] text-xs font-semibold inline-flex items-center justify-center gap-1 hover:border-[var(--accent)]/60"
                >
                  Telegram <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={`https://x.com/intent/tweet?text=${encodeURIComponent(shareText(selectedApp, selectedVersion))}&url=${encodeURIComponent(shareUrl(selectedApp, selectedVersion))}`}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[38px] px-2 rounded-full bg-[var(--card-high)] border border-[var(--stroke)] text-[var(--text)] text-xs font-semibold inline-flex items-center justify-center gap-1 hover:border-[var(--accent)]/60"
                >
                  X <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${shareText(selectedApp, selectedVersion)} ${shareUrl(selectedApp, selectedVersion)}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[38px] px-2 rounded-full bg-[var(--card-high)] border border-[var(--stroke)] text-[var(--text)] text-xs font-semibold inline-flex items-center justify-center gap-1 hover:border-[var(--accent)]/60"
                >
                  WhatsApp <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
