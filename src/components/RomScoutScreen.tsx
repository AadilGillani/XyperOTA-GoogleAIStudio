import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FileSearch,
  History,
  Radar,
  Server,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { inspectBinaryFile, type ApkInspectionResult } from '../lib/dexParser';
import { quickMd5 } from '../lib/hashFile';
import { isRomScoutApiConfigured, ROM_SCOUT_API_URL } from '../lib/publicConfig';
import type { DiscoveryCategory, DiscoveryCandidate, DiscoveryVerdict } from '../types/xyper';
import {
  Card,
  GroupDivider,
  Modal,
  OutlineButton,
  PrimaryButton,
  ScreenTitle,
  SearchInput,
  SectionHeader,
  SegmentedToggle,
  SettingRow,
  StatusTag,
  WarningBanner,
} from './ui/Primitives';

type ScoutTab = 'home' | 'scan' | 'jobs' | 'discoveries' | 'known' | 'history' | 'settings';

function downloadText(filename: string, content: string, mime = 'application/json') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function RomScoutScreen() {
  const {
    device,
    data,
    discoveries,
    setDiscoveryVerdict,
    romJobs,
    queueRomJob,
    scanHistory,
    addScanHistory,
    ownerSignedIn,
    openTool,
    toast,
    copyText,
    t,
  } = useApp();

  const [subTab, setSubTab] = useState<ScoutTab>('home');
  const [catFilter, setCatFilter] = useState<'all' | 'possible_new' | 'weak_lead' | 'known'>('all');
  const [hideNoise, setHideNoise] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState<DiscoveryCandidate | null>(null);
  const [knownQuery, setKnownQuery] = useState('');

  // Local APK/DEX scan state
  const fileRef = useRef<HTMLInputElement>(null);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ApkInspectionResult | null>(null);

  // Queue ROM job state
  const [selectedRomIdx, setSelectedRomIdx] = useState(0);
  const [customUrl, setCustomUrl] = useState('');
  const [customNote, setCustomNote] = useState('');

  const filteredDiscoveries = useMemo(() => {
    return discoveries.filter((d) => {
      if (hideNoise && d.verdict === 'noise') return false;
      if (catFilter !== 'all' && d.category !== catFilter) return false;
      return true;
    });
  }, [discoveries, catFilter, hideNoise]);

  const possibleNewCount = discoveries.filter((d) => d.category === 'possible_new').length;
  const weakLeadCount = discoveries.filter((d) => d.category === 'weak_lead').length;
  const onHoldCount = discoveries.filter((d) => d.verdict === 'on_hold').length;

  const knownCodes = useMemo(() => {
    const entries = Array.from(data.codesMap.values()).filter((e) => e.used);
    const q = knownQuery.trim().toLowerCase();
    if (!q) return entries.slice(0, 40);
    return entries
      .filter(
        (e) =>
          e.code.toLowerCase().includes(q) ||
          e.codenames?.some((c) => c.toLowerCase().includes(q)) ||
          e.devices?.some((d) => d.toLowerCase().includes(q)),
      )
      .slice(0, 60);
  }, [data.codesMap, knownQuery]);

  async function handleFileScan(file: File | undefined) {
    if (!file) return;
    setScanning(true);
    try {
      const md5 = await quickMd5(file);
      const res = await inspectBinaryFile(file, md5);
      setScanResult(res);
      addScanHistory({
        id: `scan_${Date.now()}`,
        time: new Date().toISOString().slice(0, 16).replace('T', ' '),
        mode: 'file',
        target: `${res.fileName} (${(res.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB)`,
        stringsCount: res.totalStrings,
        codenameHits: res.codenameHits,
        trackerHits: res.trackerHits.map((x) => x.name),
        permissionHits: res.permissionHits,
      });
      toast(`Scanned ${res.fileName}: ${res.codenameHits.length} codename hit(s).`);
    } catch {
      toast('Could not inspect that file in browser memory.');
    } finally {
      setScanning(false);
    }
  }

  function exportDiscoveryReport(format: 'json' | 'md') {
    if (format === 'json') {
      downloadText('xyperota-rom-scout-discoveries.json', JSON.stringify(discoveries, null, 2));
    } else {
      const md = [
        '# XyperOTA ROM Scout — Discovery Candidates',
        '',
        '> Unreleased codenames remain hedged until verified by two independent public sources.',
        '> `meteor` is ON HOLD (already known).',
        '',
        ...discoveries.map(
          (d) =>
            `- **${d.token}** — \`${d.category}\` · confidence ${d.confidence}% · verdict: \`${d.verdict}\`\n  - ${d.summary}`,
        ),
      ].join('\n');
      downloadText('xyperota-rom-scout-discoveries.md', md, 'text/markdown');
    }
    toast(`Exported discoveries (${format.toUpperCase()}).`);
  }

  function handleQueueJob() {
    const releases = data.roms?.releases ?? [];
    const chosen = releases[selectedRomIdx];
    const url = customUrl.trim();
    if (!chosen && !url) {
      toast('Select a ROM build or provide a source URL.');
      return;
    }
    queueRomJob({
      romName: chosen ? `${chosen.device} (${chosen.region})` : 'Custom firmware URL',
      build: chosen?.version ?? 'Custom',
      codename: chosen?.codename ?? 'unknown',
      sourceUrl: url || `pending://official-ota/${chosen?.codename}/${chosen?.version}`,
      note: customNote.trim() || undefined,
    });
    setCustomUrl('');
    setCustomNote('');
  }

  const categoryTone = (c: DiscoveryCategory): 'amber' | 'blue' | 'muted' | 'green' => {
    if (c === 'possible_new') return 'blue';
    if (c === 'weak_lead') return 'amber';
    if (c === 'known') return 'muted';
    return 'green';
  };

  const verdictTone = (v: DiscoveryVerdict): 'amber' | 'blue' | 'muted' | 'green' => {
    if (v === 'confirmed') return 'green';
    if (v === 'on_hold') return 'amber';
    if (v === 'noise') return 'muted';
    return 'blue';
  };

  return (
    <div className="space-y-4">
      <ScreenTitle
        title={t('nav_romscout')}
        subtitle="Built-in codename scanner & evidence-backed discovery module (Tier A/B/C)"
      />

      <div className="overflow-x-auto no-scrollbar pb-1">
        <div className="inline-flex gap-1.5 min-w-max">
          {(
            [
              ['home', 'Home'],
              ['scan', 'Scan'],
              ['discoveries', `Leads (${discoveries.length})`],
              ['jobs', `Jobs (${romJobs.length})`],
              ['known', 'Known DB'],
              ['history', 'History'],
              ['settings', 'API'],
            ] as Array<[ScoutTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`min-h-[40px] px-3.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === id
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--card)] border border-[var(--stroke)] text-[var(--text-dim)] hover:text-[var(--text)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'home' && (
        <div className="space-y-4">
          <Card hero className="p-5">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-[14px] flex items-center justify-center bg-[var(--accent)] text-white shrink-0">
                <Radar className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-[18px] font-display font-bold text-[var(--text)]">One app, built-in ROM Scout</h2>
                  <StatusTag label="Pre-release module" tone="blue" />
                </div>
                <p className="text-sm text-[var(--text-dim)] mt-1 leading-relaxed">
                  Scan APKs, DEX files, or firmware strings directly inside the browser without uploading files. Full multi-APK server dumps run on the owner worker once configured.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5 mt-4">
              <PrimaryButton onClick={() => setSubTab('scan')} icon={<FileSearch className="w-4 h-4" />}>
                Scan a file
              </PrimaryButton>
              <OutlineButton onClick={() => setSubTab('discoveries')} icon={<Sparkles className="w-4 h-4" />}>
                View leads
              </OutlineButton>
              <OutlineButton onClick={() => setSubTab('jobs')} icon={<Server className="w-4 h-4" />}>
                Queue ROM dump
              </OutlineButton>
            </div>
          </Card>

          <div className="grid grid-cols-3 gap-2.5">
            <Card className="p-3.5 text-center cursor-pointer" onClick={() => { setCatFilter('possible_new'); setSubTab('discoveries'); }}>
              <div className="text-2xl font-display font-bold text-[var(--accent)] tabular-nums">{possibleNewCount}</div>
              <div className="text-[11px] text-[var(--text-dim)] mt-0.5">Possible new</div>
            </Card>
            <Card className="p-3.5 text-center cursor-pointer" onClick={() => { setCatFilter('weak_lead'); setSubTab('discoveries'); }}>
              <div className="text-2xl font-display font-bold text-[var(--amber)] tabular-nums">{weakLeadCount}</div>
              <div className="text-[11px] text-[var(--text-dim)] mt-0.5">Weak leads</div>
            </Card>
            <Card className="p-3.5 text-center cursor-pointer" onClick={() => { setCatFilter('known'); setSubTab('discoveries'); }}>
              <div className="text-2xl font-display font-bold text-[var(--text)] tabular-nums">{onHoldCount}</div>
              <div className="text-[11px] text-[var(--text-dim)] mt-0.5">On hold</div>
            </Card>
          </div>

          <WarningBanner
            tone="amber"
            title="Strict hedging rule"
            body="Unconfirmed codenames (bianzhong, yongan, taian, springcm, dallas, chengde, kyanite, crest) are never claimed as confirmed phones. 'meteor' is already known and remains ON HOLD."
          />

          <SectionHeader title="Active device context" />
          <Card>
            <SettingRow
              icon={<ShieldCheck className="w-4 h-4" />}
              iconBg="#2f7bff"
              title={device.name}
              subtitle={`${device.codename} · ${device.build}`}
              value={`Android ${device.android}`}
            />
            <GroupDivider />
            <SettingRow
              icon={<History className="w-4 h-4" />}
              iconBg="#14a9e0"
              title="Local scan history"
              subtitle={scanHistory.length ? `Last scan: ${scanHistory[0].time}` : 'No scans recorded yet'}
              value={`${scanHistory.length}`}
              onClick={() => setSubTab('history')}
            />
            <GroupDivider />
            <SettingRow
              icon={<Database className="w-4 h-4" />}
              iconBg="#6366f1"
              title="Bundled public codename DB"
              subtitle="Cross-checks strings against real device_codes.json"
              value={`${Array.from(data.codesMap.values()).filter((x) => x.used).length} used`}
              onClick={() => setSubTab('known')}
            />
          </Card>
        </div>
      )}

      {subTab === 'scan' && (
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="text-base font-display font-semibold text-[var(--text)]">Client-side APK / DEX / ZIP scanner</h2>
            <p className="text-sm text-[var(--text-dim)] mt-1 leading-relaxed">
              Pick a local <span className="font-mono-data text-xs">.apk</span>, <span className="font-mono-data text-xs">.dex</span>, or <span className="font-mono-data text-xs">.zip</span> file to scan printable strings, codename watchwords, tracker SDK signatures, and permissions locally in your browser. Nothing is uploaded.
            </p>
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              accept=".apk,.dex,.zip,.jar,.bin,.txt,.xml,.json"
              onChange={(e) => handleFileScan(e.target.files?.[0])}
            />
            <div className="flex flex-wrap gap-2.5 mt-4">
              <PrimaryButton
                disabled={scanning}
                onClick={() => fileRef.current?.click()}
                icon={<Upload className="w-4 h-4" />}
              >
                {scanning ? 'Scanning…' : 'Choose file to scan'}
              </PrimaryButton>
              <OutlineButton onClick={() => openTool('apk_inspector')}>
                Full APK inspector
              </OutlineButton>
            </div>
            <p className="text-xs text-[var(--text-faint)] mt-3">
              Note: On Android builds (Tier A/B), ROM Scout scans installed system apps via PackageManager. Web browsers cannot read other apps’ APKs without a file picker.
            </p>
          </Card>

          {scanResult && (
            <Card className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="text-base font-semibold text-[var(--text)]">{scanResult.fileName}</h3>
                  <div className="text-xs text-[var(--text-dim)] font-mono-data mt-0.5">
                    {scanResult.magicType} · {(scanResult.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB · {scanResult.totalStrings.toLocaleString()} strings
                  </div>
                </div>
                <OutlineButton
                  onClick={() => {
                    downloadText(`scan-${scanResult.fileName}.json`, JSON.stringify(scanResult, null, 2));
                    toast('Exported scan report JSON.');
                  }}
                  icon={<Download className="w-4 h-4" />}
                >
                  Export JSON
                </OutlineButton>
              </div>

              <div className="grid sm:grid-cols-3 gap-2.5">
                <div className="rounded-2xl bg-[var(--card-high)] p-3">
                  <div className="text-xs text-[var(--text-dim)]">Codename hits</div>
                  <div className="text-xl font-bold text-[var(--accent)] tabular-nums mt-0.5">{scanResult.codenameHits.length}</div>
                </div>
                <div className="rounded-2xl bg-[var(--card-high)] p-3">
                  <div className="text-xs text-[var(--text-dim)]">Tracker signatures</div>
                  <div className="text-xl font-bold text-[var(--amber)] tabular-nums mt-0.5">{scanResult.trackerHits.length}</div>
                </div>
                <div className="rounded-2xl bg-[var(--card-high)] p-3">
                  <div className="text-xs text-[var(--text-dim)]">Permissions</div>
                  <div className="text-xl font-bold text-[var(--text)] tabular-nums mt-0.5">{scanResult.permissionHits.length}</div>
                </div>
              </div>

              {scanResult.codenameHits.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-[var(--text-dim)] mb-1.5">Matched codenames</div>
                  <div className="flex flex-wrap gap-1.5">
                    {scanResult.codenameHits.map((cn) => (
                      <StatusTag key={cn} label={cn === 'meteor' ? 'meteor (ON HOLD)' : cn} tone={cn === 'meteor' ? 'amber' : 'blue'} />
                    ))}
                  </div>
                </div>
              )}

              {scanResult.trackerHits.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-[var(--text-dim)] mb-1.5">Tracker SDKs detected</div>
                  <div className="flex flex-wrap gap-1.5">
                    {scanResult.trackerHits.map((tr) => (
                      <StatusTag key={tr.pattern} label={tr.name} tone="amber" />
                    ))}
                  </div>
                </div>
              )}

              <div className="text-xs font-mono-data text-[var(--text-dim)] space-y-1 break-all">
                <div>MD5: {scanResult.md5}</div>
                <div>SHA-256: {scanResult.sha256}</div>
              </div>
            </Card>
          )}
        </div>
      )}

      {subTab === 'discoveries' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SegmentedToggle
              value={catFilter}
              onChange={setCatFilter}
              options={[
                { value: 'all', label: 'All' },
                { value: 'possible_new', label: 'Possible new' },
                { value: 'weak_lead', label: 'Weak' },
                { value: 'known', label: 'Known/Hold' },
              ]}
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setHideNoise((v) => !v)}
                className="min-h-[38px] px-3 rounded-full text-xs font-semibold bg-[var(--card)] border border-[var(--stroke)] text-[var(--text-dim)] hover:text-[var(--text)] cursor-pointer"
              >
                {hideNoise ? 'Noise hidden' : 'Showing noise'}
              </button>
              <OutlineButton className="!min-h-[38px] !px-3 !text-xs" onClick={() => exportDiscoveryReport('md')}>
                Export MD
              </OutlineButton>
            </div>
          </div>

          <Card>
            {filteredDiscoveries.length === 0 ? (
              <div className="p-6 text-center text-sm text-[var(--text-dim)]">No discoveries match this filter.</div>
            ) : (
              filteredDiscoveries.map((d, idx) => (
                <div key={d.id}>
                  {idx > 0 && <GroupDivider />}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedCandidate(d)}
                    onKeyDown={(e) => e.key === 'Enter' && setSelectedCandidate(d)}
                    className="p-4 flex items-start justify-between gap-3 hover:bg-[var(--card-high)]/60 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono-data font-semibold text-[15px] text-[var(--text)]">{d.token}</span>
                        <StatusTag label={d.category.replace('_', ' ')} tone={categoryTone(d.category)} />
                        <StatusTag label={d.verdict.replace('_', ' ')} tone={verdictTone(d.verdict)} />
                      </div>
                      <p className="text-[13px] text-[var(--text-dim)] mt-1 leading-relaxed">{d.summary}</p>
                      <div className="text-[11px] text-[var(--text-faint)] mt-1.5 tabular-nums">
                        Confidence {d.confidence}% · First seen {d.firstSeen} · {d.evidence.length} evidence item(s)
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </Card>

          <div className="flex gap-2">
            <OutlineButton onClick={() => exportDiscoveryReport('json')} icon={<Download className="w-4 h-4" />}>
              Export JSON
            </OutlineButton>
          </div>
        </div>
      )}

      {subTab === 'jobs' && (
        <div className="space-y-4">
          {!ownerSignedIn && (
            <WarningBanner
              tone="blue"
              title={isRomScoutApiConfigured ? 'Owner backend endpoint configured' : 'Owner server worker required'}
              body={
                isRomScoutApiConfigured
                  ? `Connected endpoint: ${ROM_SCOUT_API_URL}. Full ROM downloading and extraction still require authenticated owner access on the backend worker; jobs queued here stay stored locally until live auth is linked.`
                  : 'Full ROM downloading, extraction, and APK scanning run on your own backend worker configured via VITE_ROM_SCOUT_API_URL. Jobs queued here are stored locally as a pending queue preview.'
              }
            />
          )}

          <Card className="p-5 space-y-3">
            <h2 className="text-base font-display font-semibold text-[var(--text)]">Queue ROM dump job</h2>
            <label className="block text-xs text-[var(--text-dim)]">Pick from bundled public builds ({data.roms?.releases.length ?? 0})</label>
            <select
              value={selectedRomIdx}
              onChange={(e) => setSelectedRomIdx(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]"
            >
              {(data.roms?.releases ?? []).map((r, i) => (
                <option key={`${r.codename}-${r.version}-${i}`} value={i}>
                  {r.device} · {r.region} · {r.version} ({r.codename})
                </option>
              ))}
            </select>

            <label className="block text-xs text-[var(--text-dim)] pt-1">Or custom official ROM URL (optional)</label>
            <input
              type="url"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="https://..."
              className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]"
            />
            <input
              type="text"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="Optional note (e.g. focus on camera/settings strings)"
              className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]"
            />
            <PrimaryButton onClick={handleQueueJob} icon={<Server className="w-4 h-4" />}>
              Queue dump job
            </PrimaryButton>
          </Card>

          <SectionHeader title="Queued jobs" count={romJobs.length} />
          <Card>
            {romJobs.length === 0 ? (
              <div className="p-6 text-center text-sm text-[var(--text-dim)]">No ROM dump jobs queued yet.</div>
            ) : (
              romJobs.map((j, idx) => (
                <div key={j.id}>
                  {idx > 0 && <GroupDivider />}
                  <div className="p-4 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm text-[var(--text)]">{j.romName}</span>
                      <StatusTag label={j.stage} tone={j.stage === 'done' ? 'green' : j.stage === 'failed' ? 'red' : 'amber'} />
                    </div>
                    <div className="text-xs font-mono-data text-[var(--text-dim)]">{j.build} · {j.codename}</div>
                    <div className="text-xs text-[var(--text-faint)]">{j.createdAt} — {j.note}</div>
                  </div>
                </div>
              ))
            )}
          </Card>
        </div>
      )}

      {subTab === 'known' && (
        <div className="space-y-4">
          <SearchInput
            value={knownQuery}
            onChange={setKnownQuery}
            placeholder="Search 676 device codes, codenames, or phones"
          />
          <Card>
            {knownCodes.map((entry, idx) => (
              <div key={entry.code}>
                {idx > 0 && <GroupDivider />}
                <div className="p-3.5 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] flex items-center justify-center font-mono-data font-bold text-sm text-[var(--accent)] shrink-0">
                    {entry.code}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-[var(--text)]">{entry.devices?.join(', ') || entry.status}</div>
                    <div className="text-xs text-[var(--text-dim)] font-mono-data mt-0.5">
                      {entry.codenames?.join(', ') || 'No codename listed'}
                    </div>
                  </div>
                  {entry.reused && <StatusTag label="Reused" tone="amber" />}
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {subTab === 'history' && (
        <Card>
          {scanHistory.length === 0 ? (
            <div className="p-6 text-center text-sm text-[var(--text-dim)]">
              No local scans yet. Open the Scan tab to inspect an APK, DEX, or ZIP file.
            </div>
          ) : (
            scanHistory.map((h, idx) => (
              <div key={h.id}>
                {idx > 0 && <GroupDivider />}
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm text-[var(--text)]">{h.target}</span>
                    <span className="text-xs text-[var(--text-faint)] tabular-nums">{h.time}</span>
                  </div>
                  <div className="text-xs text-[var(--text-dim)] mt-1">
                    {h.stringsCount.toLocaleString()} strings · {h.codenameHits.length} codename hit(s) · {h.trackerHits.length} tracker(s)
                  </div>
                </div>
              </div>
            ))
          )}
        </Card>
      )}

      {subTab === 'settings' && (
        <div className="space-y-4">
          <Card className="p-5 space-y-3">
            <h2 className="text-base font-display font-semibold text-[var(--text)]">Backend API contract (Tier C)</h2>
            <p className="text-sm text-[var(--text-dim)] leading-relaxed">
              {isRomScoutApiConfigured ? (
                <>
                  Configured backend endpoint: <span className="font-mono-data text-xs text-[var(--text)]">{ROM_SCOUT_API_URL}</span> (set via <span className="font-mono-data text-xs">VITE_ROM_SCOUT_API_URL</span>, no tokens or secrets in client code).
                </>
              ) : (
                <>
                  ROM Scout ships as a single module inside XyperOTA. Connect your authenticated dump worker by setting <span className="font-mono-data text-xs">VITE_ROM_SCOUT_API_URL</span> in your environment (no tokens or secrets in client code).
                </>
              )}
            </p>
            <div className="rounded-xl bg-[var(--card-high)] p-3 font-mono-data text-xs text-[var(--text-dim)] space-y-1.5 overflow-x-auto">
              <div>POST /api/rom-scout/jobs        — Queue a ROM dump job (owner auth)</div>
              <div>GET  /api/rom-scout/jobs        — List stage, bytes, files scanned</div>
              <div>GET  /api/rom-scout/discoveries — Hedged leads + evidence JSON</div>
              <div>PATCH /api/rom-scout/discoveries/:id — Update owner verdict</div>
            </div>
            <OutlineButton
              onClick={() =>
                copyText(
                  isRomScoutApiConfigured ? ROM_SCOUT_API_URL : 'VITE_ROM_SCOUT_API_URL=',
                  isRomScoutApiConfigured ? 'Copied backend endpoint URL' : 'Copied env variable placeholder',
                )
              }
            >
              {isRomScoutApiConfigured ? 'Copy backend URL' : 'Copy env key name'}
            </OutlineButton>
          </Card>

          <Card className="p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
              <CheckCircle2 className="w-4 h-4 text-[var(--green)]" />
              Status in this web preview
            </div>
            <p className="text-xs text-[var(--text-dim)] leading-relaxed">
              File scanning (APK/DEX/ZIP string & codename extraction, MD5/SHA-256), discovery review, hedging enforcement, known-code lookup, and JSON/Markdown exports run fully client-side.
            </p>
          </Card>
        </div>
      )}

      <Modal
        open={Boolean(selectedCandidate)}
        onClose={() => setSelectedCandidate(null)}
        title={selectedCandidate ? `Lead: ${selectedCandidate.token}` : ''}
      >
        {selectedCandidate && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <StatusTag label={selectedCandidate.category.replace('_', ' ')} tone={categoryTone(selectedCandidate.category)} />
              <StatusTag label={`${selectedCandidate.confidence}% confidence`} tone="muted" />
              <StatusTag label={selectedCandidate.verdict.replace('_', ' ')} tone={verdictTone(selectedCandidate.verdict)} />
            </div>

            {selectedCandidate.token === 'meteor' && (
              <div className="rounded-xl p-3 bg-[var(--amber)]/10 border border-[var(--amber)]/35 flex gap-2 text-xs text-[var(--amber)]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Already known — keep ON HOLD and never claim as a new unreleased discovery.</span>
              </div>
            )}

            <p className="text-sm text-[var(--text)] leading-relaxed">{selectedCandidate.summary}</p>
            <div className="text-xs text-[var(--text-dim)]">
              <strong className="text-[var(--text)]">Prior art:</strong> {selectedCandidate.priorArt}
            </div>

            <div>
              <div className="text-xs font-semibold text-[var(--text-dim)] mb-2">Evidence</div>
              <div className="space-y-2">
                {selectedCandidate.evidence.map((ev, i) => (
                  <div key={i} className="rounded-xl bg-[var(--card-high)] p-3 text-xs space-y-1">
                    <div className="font-medium text-[var(--text)]">{ev.rom} · {ev.app}</div>
                    <div className="text-[var(--text-dim)]">{ev.source} ({ev.version})</div>
                    <div className="font-mono-data text-[var(--accent)] break-all">{ev.snippet}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[var(--text-dim)] mb-2">Owner verdict</div>
              <div className="grid grid-cols-2 gap-2">
                {(['watching', 'confirmed', 'on_hold', 'noise'] as DiscoveryVerdict[]).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => {
                      setDiscoveryVerdict(selectedCandidate.id, v);
                      setSelectedCandidate({ ...selectedCandidate, verdict: v });
                    }}
                    className={`min-h-[42px] rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                      selectedCandidate.verdict === v
                        ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                        : 'bg-[var(--card-high)] text-[var(--text)] border-[var(--stroke)] hover:border-[var(--accent)]/60'
                    }`}
                  >
                    {v.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
