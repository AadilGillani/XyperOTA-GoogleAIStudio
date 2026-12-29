import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  FileDiff,
  FileUp,
  GitCompare,
  KeyRound,
  Languages,
  Radar,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { inspectBinaryFile, type ApkInspectionResult } from '../../lib/dexParser';
import { quickMd5 } from '../../lib/hashFile';
import {
  Card,
  GroupDivider,
  InfoRow,
  OutlineButton,
  PrimaryButton,
  SearchInput,
  SectionHeader,
  SegmentedToggle,
  StatusTag,
  WarningBanner,
} from '../ui/Primitives';

/* -------------------- K. HyperOS Intelligence (101–107) -------------------- */

const HYPEROS_FLAGS = [
  { key: 'persist.sys.miui_animator_sched', title: 'Animation scheduler', level: 'Read-only', note: 'Controls HyperOS app-launch/folder animation curve priority.' },
  { key: 'ro.product.mod_device', title: 'Model region suffix', level: 'Identity', note: 'Identifies Global (_global), China, EEA, or India firmware branch.' },
  { key: 'persist.vendor.display.enable_optimize_refresh', title: 'Adaptive refresh rate', level: 'Display', note: 'Enables dynamic LTPO/60–120Hz switching for battery savings.' },
  { key: 'persist.sys.debug.multi_window', title: 'Freeform floating windows', level: 'Multitasking', note: 'Allows resizable floating windows on supported HyperOS builds.' },
  { key: 'ro.miui.ui.version.name', title: 'HyperOS / MIUI branch tag', level: 'Identity', note: 'Reports OS major series tag for system compatibility.' },
  { key: 'ro.boot.flash.locked', title: 'Bootloader lock state', level: 'Security', note: '1 = locked (safe for Play Integrity/banking), 0 = unlocked.' },
  { key: 'ro.boot.hwc', title: 'Hardware country code', level: 'Identity', note: 'Factory hardware region (CN / Global / IN) independent of flashed ROM.' },
  { key: 'persist.sys.background_blur_supported', title: 'Real-time blur engine', level: 'Display', note: 'Controls Control Center & folder live Gaussian blur on higher-tier GPUs.' },
];

const REGION_RISKS: Record<string, string[]> = {
  'Global→China': ['Google Play Services / Android Auto require manual setup', 'Some LTE/5G global bands (e.g. B20) may be absent or disabled', 'Contactless NFC banking / Wallet may fail checks'],
  'China→Global': ['Requires unlocked bootloader (do NOT re-lock on mismatched hardware!)', 'Re-locking a CN phone on Global ROM hard-bricks the device', 'Call recording switches from Mi Dialer to regional Google Phone rules'],
  'Global→EEA': ['Stricter EU volume cap & privacy defaults', 'Different OTA channel code (MI → EU); local updater rejects cross-region zips'],
  'Global→India': ['India region ROMs omit certain EU/Global NFC options depending on model', 'Different carrier VoLTE/5G aggregation configs'],
};

const BOOTLOADER_STEPS = [
  'Mi Account is older than 30 days and active on this phone.',
  'SIM card inserted with mobile data enabled (Wi-Fi off when binding).',
  'All photos, WhatsApp chats, and local files backed up externally.',
  'Developer Options → Mi Unlock Status account binding checked via official route.',
  'Understood banking/Play Integrity and OTA impact before proceeding.',
];

export function HyperOSIntelTool() {
  const { data, device, toast } = useApp();
  const [sub, setSub] = useState<'diff' | 'flags' | 'region' | 'bootloader' | 'cloud'>('diff');

  // K102: Real System-App Changelog Diff using 32 apps / 503 versions
  const apps = data.systemApps?.apps ?? [];
  const [selectedPkg, setSelectedPkg] = useState('com.miui.home');
  const activeApp = useMemo(
    () => apps.find((a) => a.packageName === selectedPkg && a.versions.length > 0) ?? apps.find((a) => a.versions.length > 1) ?? apps[0],
    [apps, selectedPkg],
  );
  const [verAIdx, setVerAIdx] = useState(0);
  const [verBIdx, setVerBIdx] = useState(1);

  const verA = activeApp?.versions[Math.min(verAIdx, Math.max(0, (activeApp?.versions.length ?? 1) - 1))];
  const verB = activeApp?.versions[Math.min(verBIdx, Math.max(0, (activeApp?.versions.length ?? 1) - 1))];

  // K103: Region conversion checker
  const [srcRegion, setSrcRegion] = useState('Global');
  const [dstRegion, setDstRegion] = useState('China');
  const riskKey = `${srcRegion}→${dstRegion}`;
  const regionWarnings = REGION_RISKS[riskKey] ?? (srcRegion === dstRegion
    ? ['Same firmware region selected — standard OTA updates apply safely.']
    : [`Cross-region move (${srcRegion} → ${dstRegion}) requires checking anti-rollback, bootloader lock rules, NFC/bands, and backup before any official service operation. Never re-lock the bootloader on mismatched hardware region.`]);

  // K104: Bootloader readiness diary (localStorage)
  const [blChecks, setBlChecks] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('xyper:blChecks') || '[]'); } catch { return []; }
  });
  const [blBindDate, setBlBindDate] = useState(() => localStorage.getItem('xyper:blBindDate') || '');

  const toggleBlCheck = (label: string) => {
    setBlChecks((prev) => {
      const next = prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label];
      localStorage.setItem('xyper:blChecks', JSON.stringify(next));
      return next;
    });
  };

  const daysSinceBind = blBindDate
    ? Math.max(0, Math.floor((Date.now() - new Date(blBindDate).getTime()) / 86400000))
    : null;

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto no-scrollbar pb-1">
        <SegmentedToggle
          value={sub}
          onChange={setSub}
          options={[
            { value: 'diff', label: 'App Diff' },
            { value: 'flags', label: 'Flags' },
            { value: 'region', label: 'Region Risk' },
            { value: 'bootloader', label: 'Bootloader' },
            { value: 'cloud', label: 'Cloud / Space' },
          ]}
        />
      </div>

      {sub === 'diff' && (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <div className="text-sm font-semibold text-[var(--text)]">System-App Version Diff (K102)</div>
            <select
              value={activeApp?.packageName ?? ''}
              onChange={(e) => { setSelectedPkg(e.target.value); setVerAIdx(0); setVerBIdx(1); }}
              className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]"
            >
              {apps.filter((a) => a.versions.length > 0).map((a) => (
                <option key={a.packageName} value={a.packageName}>
                  {a.name} ({a.versions.length} versions)
                </option>
              ))}
            </select>
            {activeApp && activeApp.versions.length > 1 ? (
              <div className="grid sm:grid-cols-2 gap-2.5">
                <select
                  value={verAIdx}
                  onChange={(e) => setVerAIdx(Number(e.target.value))}
                  className="min-h-[40px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-xs font-mono-data text-[var(--text)]"
                >
                  {activeApp.versions.map((v, i) => (
                    <option key={`${v.version}-a-${i}`} value={i}>A: {v.version} ({v.date})</option>
                  ))}
                </select>
                <select
                  value={verBIdx}
                  onChange={(e) => setVerBIdx(Number(e.target.value))}
                  className="min-h-[40px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-xs font-mono-data text-[var(--text)]"
                >
                  {activeApp.versions.map((v, i) => (
                    <option key={`${v.version}-b-${i}`} value={i}>B: {v.version} ({v.date})</option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="text-xs text-[var(--text-dim)]">Select an app with at least 2 indexed versions to compare.</div>
            )}
          </Card>

          {verA && verB && (
            <Card>
              <InfoRow label="Version" value={`${verA.version}  →  ${verB.version}`} mono />
              <GroupDivider />
              <InfoRow label="Region" value={`${verA.region}  →  ${verB.region}`} />
              <GroupDivider />
              <InfoRow label="Release date" value={`${verA.date}  →  ${verB.date}`} mono />
              <GroupDivider />
              <InfoRow
                label="Size (MB)"
                value={`${verA.sizeMb ?? '—'}  →  ${verB.sizeMb ?? '—'}`}
                mono
              />
              <GroupDivider />
              <InfoRow label="Min Android" value={`${verA.minAndroid ?? '—'}  →  ${verB.minAndroid ?? '—'}`} />
              <GroupDivider />
              <InfoRow label="Architecture" value={`${verA.arch ?? '—'}  →  ${verB.arch ?? '—'}`} mono />
            </Card>
          )}
        </div>
      )}

      {sub === 'flags' && (
        <div className="space-y-3">
          <WarningBanner
            tone="blue"
            title="Read-only HyperOS flag explainer (K101)"
            body={`Showing explained HyperOS properties relevant to ${device.name} (${device.build}). Browser preview cannot read live getprop values — copy any property name to verify via ADB shell getprop.`}
          />
          <Card>
            {HYPEROS_FLAGS.map((f, i) => (
              <div key={f.key}>
                {i > 0 && <GroupDivider />}
                <div className="p-4 space-y-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-[var(--text)]">{f.title}</span>
                    <StatusTag label={f.level} tone="blue" />
                  </div>
                  <div className="text-[11px] font-mono-data text-[var(--accent)] break-all">{f.key}</div>
                  <p className="text-xs text-[var(--text-dim)] leading-relaxed">{f.note}</p>
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {sub === 'region' && (
        <div className="space-y-4">
          <WarningBanner
            tone="amber"
            title="Guide only — no flashing or unlock bypass (K103)"
            body="Re-locking a bootloader after flashing a different hardware region ROM (e.g. Global ROM on China hardware) can permanently brick a Xiaomi phone."
          />
          <Card className="p-4 grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--text-dim)] block mb-1">Current region</label>
              <select value={srcRegion} onChange={(e) => setSrcRegion(e.target.value)} className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]">
                {['Global', 'China', 'EEA', 'India', 'Russia'].map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-[var(--text-dim)] block mb-1">Target region</label>
              <select value={dstRegion} onChange={(e) => setDstRegion(e.target.value)} className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]">
                {['Global', 'China', 'EEA', 'India', 'Russia'].map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
          </Card>
          <Card className="p-4 space-y-2">
            <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[var(--amber)]" />
              Checklist for {srcRegion} → {dstRegion}
            </div>
            <ul className="space-y-2 text-xs text-[var(--text-dim)] leading-relaxed list-disc ps-5">
              {regionWarnings.map((w, i) => <li key={i}>{w}</li>)}
            </ul>
          </Card>
        </div>
      )}

      {sub === 'bootloader' && (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <div className="text-sm font-semibold text-[var(--text)]">Readiness Diary (K104 — official steps only)</div>
            <label className="block text-xs text-[var(--text-dim)]">Account binding date (saved locally)</label>
            <input
              type="date"
              value={blBindDate}
              onChange={(e) => {
                setBlBindDate(e.target.value);
                localStorage.setItem('xyper:blBindDate', e.target.value);
              }}
              className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]"
            />
            {daysSinceBind !== null && (
              <div className="text-xs text-[var(--accent)] font-semibold">
                {daysSinceBind} day(s) elapsed since recorded bind date.
              </div>
            )}
          </Card>
          <Card>
            {BOOTLOADER_STEPS.map((step, i) => {
              const checked = blChecks.includes(step);
              return (
                <div key={step}>
                  {i > 0 && <GroupDivider />}
                  <button
                    type="button"
                    onClick={() => toggleBlCheck(step)}
                    className="w-full p-4 flex items-start gap-3 text-start cursor-pointer"
                  >
                    <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${checked ? 'text-[var(--green)]' : 'text-[var(--text-faint)]'}`} />
                    <span className={`text-sm ${checked ? 'text-[var(--text-faint)] line-through' : 'text-[var(--text)]'}`}>{step}</span>
                  </button>
                </div>
              );
            })}
          </Card>
        </div>
      )}

      {sub === 'cloud' && (
        <Card className="p-4 space-y-3 text-xs text-[var(--text-dim)] leading-relaxed">
          <div className="text-sm font-semibold text-[var(--text)]">Mi Account, Cloud & Second Space Checklist (K105 / K107)</div>
          <p>• <strong className="text-[var(--text)]">Find Device:</strong> Keep enabled in Settings › Mi Account › Xiaomi Cloud before any system update.</p>
          <p>• <strong className="text-[var(--text)]">Dual Apps storage audit:</strong> Cloned apps store a separate data copy under user profile 999. Review unused clones under Settings › Apps › Dual apps.</p>
          <p>• <strong className="text-[var(--text)]">Second Space:</strong> Uses extra RAM and storage; delete unused spaces after exporting photos to your primary space.</p>
          <OutlineButton onClick={() => toast('Checklist reviewed — verify live toggles inside HyperOS Settings.')}>
            Mark reviewed
          </OutlineButton>
        </Card>
      )}
    </div>
  );
}

/* -------------------- L. ROM Scout Pro (111–115) -------------------- */

const SOC_REFERENCE: Array<{ match: RegExp; chip: string; gpu: string; vendor: string; note: string }> = [
  { match: /SM8750/i, chip: 'Snapdragon 8 Elite', gpu: 'Adreno 830', vendor: 'Qualcomm', note: 'Flagship 3nm Oryon platform' },
  { match: /SM8650/i, chip: 'Snapdragon 8 Gen 3', gpu: 'Adreno 750', vendor: 'Qualcomm', note: '2024 flagship platform' },
  { match: /SM8635/i, chip: 'Snapdragon 8s Gen 3', gpu: 'Adreno 735', vendor: 'Qualcomm', note: 'Upper mid-range flagship' },
  { match: /SM8550/i, chip: 'Snapdragon 8 Gen 2', gpu: 'Adreno 740', vendor: 'Qualcomm', note: '2023 flagship platform' },
  { match: /SM7635/i, chip: 'Snapdragon 7s Gen 3', gpu: 'Adreno 810', vendor: 'Qualcomm', note: 'Mid-range 5G platform' },
  { match: /MT6991/i, chip: 'Dimensity 9400', gpu: 'Immortalis-G925', vendor: 'MediaTek', note: '2024/2025 flagship SoC' },
  { match: /MT6989/i, chip: 'Dimensity 9300 / 9300+', gpu: 'Immortalis-G720', vendor: 'MediaTek', note: 'All-big-core flagship SoC' },
  { match: /MT6985/i, chip: 'Dimensity 9200 / 9200+', gpu: 'Immortalis-G715', vendor: 'MediaTek', note: 'Flagship platform (e.g. corot)' },
  { match: /MT6897/i, chip: 'Dimensity 8300-Ultra', gpu: 'Mali-G615 MC6', vendor: 'MediaTek', note: 'Upper mid-range gaming SoC' },
  { match: /MT6878/i, chip: 'Dimensity 7300 / 7300-Ultra', gpu: 'Mali-G615 MC2', vendor: 'MediaTek', note: 'Efficient mid-range 5G SoC' },
];

export function RomScoutProTool() {
  const { data, discoveries } = useApp();
  const [sub, setSub] = useState<'romdiff' | 'graph' | 'soc' | 'modelpro'>('romdiff');
  const releases = data.roms?.releases ?? [];
  const [romAIdx, setRomAIdx] = useState(0);
  const [romBIdx, setRomBIdx] = useState(Math.min(1, Math.max(0, releases.length - 1)));
  const [socInput, setSocInput] = useState('SM8750');
  const [modelInput, setModelInput] = useState('25098RA98G');

  const romA = releases[romAIdx];
  const romB = releases[romBIdx];

  const socMatch = useMemo(
    () => SOC_REFERENCE.find((s) => s.match.test(socInput.trim())),
    [socInput],
  );

  const phonesUsingSoc = useMemo(() => {
    const q = socInput.trim().toLowerCase();
    if (!q) return [];
    const targetName = socMatch?.chip.toLowerCase() ?? q;
    return (data.phones ?? []).filter((p) => (p.chip ?? '').toLowerCase().includes(targetName) || (p.chip ?? '').toLowerCase().includes(q));
  }, [data.phones, socInput, socMatch]);

  const modelDecoded = useMemo(() => {
    const m = modelInput.trim().toUpperCase();
    const match = m.match(/^(\d{2})(\d{2})([A-Z0-9]{2,5})([GCIEJR])$/);
    if (!match) return null;
    const [, yy, mm, middle, suffix] = match;
    const regionMap: Record<string, string> = {
      G: 'Global',
      C: 'China',
      I: 'India',
      E: 'EEA / Europe',
      J: 'Japan',
      R: 'Regional / Carrier',
    };
    const monthNum = Number(mm);
    const validMonth = monthNum >= 1 && monthNum <= 12;
    return {
      year: `20${yy}`,
      month: validMonth ? `${mm}` : 'Unknown',
      code: middle,
      region: regionMap[suffix] ?? 'Unknown suffix',
      confidence: validMonth ? 'High (standard YYMM + suffix format)' : 'Moderate (non-standard month digits)',
    };
  }, [modelInput]);

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto no-scrollbar pb-1">
        <SegmentedToggle
          value={sub}
          onChange={setSub}
          options={[
            { value: 'romdiff', label: 'ROM Diff' },
            { value: 'graph', label: 'Evidence Graph' },
            { value: 'soc', label: 'SoC Decoder' },
            { value: 'modelpro', label: 'Model Pro' },
          ]}
        />
      </div>

      {sub === 'romdiff' && (
        <div className="space-y-4">
          <Card className="p-4 space-y-2.5">
            <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-[var(--accent)]" />
              ROM Diff Visualizer (L111 — {releases.length} real builds)
            </div>
            <select value={romAIdx} onChange={(e) => setRomAIdx(Number(e.target.value))} className="w-full min-h-[40px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-xs text-[var(--text)]">
              {releases.map((r, i) => <option key={`a-${i}`} value={i}>A: {r.device} · {r.region} · {r.version}</option>)}
            </select>
            <select value={romBIdx} onChange={(e) => setRomBIdx(Number(e.target.value))} className="w-full min-h-[40px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-xs text-[var(--text)]">
              {releases.map((r, i) => <option key={`b-${i}`} value={i}>B: {r.device} · {r.region} · {r.version}</option>)}
            </select>
          </Card>

          {romA && romB && (
            <Card>
              <InfoRow label="Device" value={`${romA.device}  vs  ${romB.device}`} />
              <GroupDivider />
              <InfoRow label="Codename" value={`${romA.codename}  vs  ${romB.codename}`} mono />
              <GroupDivider />
              <InfoRow label="Build" value={`${romA.version}  →  ${romB.version}`} mono />
              <GroupDivider />
              <InfoRow label="Android" value={`${romA.android ?? '—'}  →  ${romB.android ?? '—'}`} mono />
              <GroupDivider />
              <InfoRow label="Size" value={`${romA.size ?? '—'}  →  ${romB.size ?? '—'}`} mono />
              <GroupDivider />
              <InfoRow label="Region" value={`${romA.region}  →  ${romB.region}`} />
              <GroupDivider />
              <InfoRow label="MD5 A" value={romA.md5 ?? '—'} mono />
              <GroupDivider />
              <InfoRow label="MD5 B" value={romB.md5 ?? '—'} mono />
            </Card>
          )}
        </div>
      )}

      {sub === 'graph' && (
        <div className="space-y-3">
          <WarningBanner
            tone="amber"
            title="Hedged evidence graph (L112)"
            body="Unconfirmed leads stay hedged. 'meteor' is already known and strictly remains ON HOLD — never report it as a new discovery."
          />
          {discoveries.map((d) => (
            <Card key={d.id} className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <Radar className="w-4 h-4 text-[var(--accent)]" />
                  <span className="font-mono-data font-bold text-sm text-[var(--text)]">{d.token}</span>
                  <StatusTag label={d.category.replace('_', ' ')} tone={d.token === 'meteor' ? 'amber' : 'blue'} />
                </div>
                <StatusTag label={d.verdict.replace('_', ' ')} tone={d.verdict === 'on_hold' ? 'amber' : 'muted'} />
              </div>
              <div className="text-xs text-[var(--text-dim)]">{d.summary}</div>
              <div className="space-y-1 pt-1 border-t border-[var(--stroke)]/50">
                {d.evidence.map((ev, idx) => (
                  <div key={idx} className="text-[11px] font-mono-data text-[var(--text-faint)]">
                    {ev.rom} → {ev.app} ({ev.source}) → "{ev.snippet}"
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {sub === 'soc' && (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <div className="text-sm font-semibold text-[var(--text)]">SoC / Chipset Decoder (L114)</div>
            <SearchInput value={socInput} onChange={setSocInput} placeholder="Enter SM8750, MT6991, Snapdragon, Dimensity…" />
            <div className="flex flex-wrap gap-1.5">
              {['SM8750', 'SM8650', 'MT6991', 'MT6989', 'MT6897'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setSocInput(code)}
                  className="px-2.5 py-1 rounded-full text-[11px] font-mono-data bg-[var(--card-high)] border border-[var(--stroke)] text-[var(--text)] cursor-pointer"
                >
                  {code}
                </button>
              ))}
            </div>
          </Card>

          {socMatch ? (
            <Card>
              <InfoRow label="Marketing name" value={socMatch.chip} />
              <GroupDivider />
              <InfoRow label="Vendor" value={socMatch.vendor} />
              <GroupDivider />
              <InfoRow label="GPU" value={socMatch.gpu} />
              <GroupDivider />
              <InfoRow label="Note" value={socMatch.note} />
            </Card>
          ) : (
            <Card className="p-4 text-xs text-[var(--text-dim)]">No exact SM/MT reference match — searching bundled phone specs below.</Card>
          )}

          {phonesUsingSoc.length > 0 && (
            <>
              <SectionHeader title="Matching phones in library" count={phonesUsingSoc.length} />
              <Card>
                {phonesUsingSoc.map((p, i) => (
                  <div key={p.id}>
                    {i > 0 && <GroupDivider />}
                    <InfoRow label={p.name} value={p.chip ?? '—'} />
                  </div>
                ))}
              </Card>
            </>
          )}
        </div>
      )}

      {sub === 'modelpro' && (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <div className="text-sm font-semibold text-[var(--text)]">Model-Number Decoder Pro (L115)</div>
            <input
              type="text"
              value={modelInput}
              onChange={(e) => setModelInput(e.target.value)}
              placeholder="e.g. 25098RA98G or 2608BPX34C"
              className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm font-mono-data text-[var(--text)]"
            />
          </Card>
          {modelDecoded ? (
            <Card>
              <InfoRow label="Allocation year" value={modelDecoded.year} mono />
              <GroupDivider />
              <InfoRow label="Allocation month" value={modelDecoded.month} mono />
              <GroupDivider />
              <InfoRow label="Series segment" value={modelDecoded.code} mono />
              <GroupDivider />
              <InfoRow label="Region suffix" value={modelDecoded.region} />
              <GroupDivider />
              <InfoRow label="Confidence" value={modelDecoded.confidence} />
            </Card>
          ) : (
            <Card className="p-4 text-xs text-[var(--text-dim)]">
              Enter a standard Xiaomi 10-character model number (YYMM + code + region suffix G/C/I/E/J/R).
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

/* -------------------- M. APK Workshop Pro (121–130) -------------------- */

interface ElfInfo {
  valid: boolean;
  bits: string;
  endian: string;
  arch: string;
  type: string;
  sectionCount: number;
}

function parseElfHeader(buf: ArrayBuffer): ElfInfo | null {
  const bytes = new Uint8Array(buf);
  if (bytes.length < 52) return null;
  if (bytes[0] !== 0x7f || bytes[1] !== 0x45 || bytes[2] !== 0x4c || bytes[3] !== 0x46) return null;
  const view = new DataView(buf);
  const is64 = bytes[4] === 2;
  const little = bytes[5] === 1;
  const eType = view.getUint16(16, little);
  const eMachine = view.getUint16(18, little);
  const archMap: Record<number, string> = { 0x03: 'x86', 0x28: 'ARMv7 (32-bit)', 0x3e: 'x86_64', 0xb7: 'ARM64 (AArch64)' };
  const typeMap: Record<number, string> = { 1: 'Relocatable', 2: 'Executable', 3: 'Shared Object (.so)', 4: 'Core dump' };
  const shNumOffset = is64 ? 60 : 48;
  const sectionCount = bytes.length >= shNumOffset + 2 ? view.getUint16(shNumOffset, little) : 0;
  return {
    valid: true,
    bits: is64 ? '64-bit (ELF64)' : '32-bit (ELF32)',
    endian: little ? 'Little-endian' : 'Big-endian',
    arch: archMap[eMachine] ?? `Machine 0x${eMachine.toString(16)}`,
    type: typeMap[eType] ?? `Type ${eType}`,
    sectionCount,
  };
}

const PACKER_SIGNATURES = [
  { name: 'Qihoo 360 Jiagu', pattern: /libjiagu|qihoo/i },
  { name: 'Tencent Legu / Shell', pattern: /libshella|tencent\.StubShell/i },
  { name: 'Bangcle / SecNeo', pattern: /libsecexe|secneo/i },
  { name: 'Ijiami', pattern: /libexec\.so|ijiami/i },
  { name: 'DexGuard / R8 obfuscation hint', pattern: /dexguard|proguard/i },
  { name: 'Frida detection string', pattern: /frida-server|libfrida/i },
];

export function ApkWorkshopProTool() {
  const { toast } = useApp();
  const [sub, setSub] = useState<'elf' | 'diff' | 'arsc' | 'sign' | 'packer'>('packer');

  // M130: Packer & obfuscation detector
  const [packerRes, setPackerRes] = useState<{ file: string; hits: string[]; totalStrings: number } | null>(null);
  const packerRef = useRef<HTMLInputElement>(null);

  // M127: ELF .so inspector
  const [elfFile, setElfFile] = useState<string>('');
  const [elfInfo, setElfInfo] = useState<ElfInfo | null>(null);
  const elfRef = useRef<HTMLInputElement>(null);

  // M126: DEX/Binary compare
  const [resA, setResA] = useState<ApkInspectionResult | null>(null);
  const [resB, setResB] = useState<ApkInspectionResult | null>(null);
  const diffARef = useRef<HTMLInputElement>(null);
  const diffBRef = useRef<HTMLInputElement>(null);

  // M123: ARSC translation studio (XML/CSV key matcher)
  const [baseXml, setBaseXml] = useState('<string name="app_name">XyperOTA</string>\n<string name="check_update">Check update</string>\n<string name="cancel">Cancel</string>');
  const [targetXml, setTargetXml] = useState('<string name="app_name">XyperOTA</string>\n<string name="check_update">اپ ڈیٹ چیک کریں</string>');

  // M128: Expected signer SHA-256 comparator
  const [sigA, setSigA] = useState('');
  const [sigB, setSigB] = useState('');

  const handlePackerPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const md5 = await quickMd5(f);
    const insp = await inspectBinaryFile(f, md5);
    const haystack = [...insp.sampleStrings, ...insp.dexEntries].join('\n');
    const hits = PACKER_SIGNATURES.filter((p) => p.pattern.test(haystack)).map((p) => p.name);
    setPackerRes({ file: f.name, hits, totalStrings: insp.totalStrings });
    e.target.value = '';
  };

  const handleElfPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const buf = await f.slice(0, 128).arrayBuffer();
    const info = parseElfHeader(buf);
    setElfFile(f.name);
    setElfInfo(info);
    toast(info ? `Parsed ELF header for ${f.name}` : 'File is not a valid ELF (.so) binary.');
    e.target.value = '';
  };

  const handleDiffPick = (slot: 'A' | 'B') => async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const md5 = await quickMd5(f);
    const insp = await inspectBinaryFile(f, md5);
    if (slot === 'A') setResA(insp);
    else setResB(insp);
    e.target.value = '';
  };

  const diffStats = useMemo(() => {
    if (!resA || !resB) return null;
    const setA = new Set(resA.sampleStrings);
    const setB = new Set(resB.sampleStrings);
    const added = [...setB].filter((s) => !setA.has(s)).slice(0, 40);
    const removed = [...setA].filter((s) => !setB.has(s)).slice(0, 40);
    return {
      sizeDelta: resB.fileSizeBytes - resA.fileSizeBytes,
      added,
      removed,
      sameHash: resA.sha256 === resB.sha256,
    };
  }, [resA, resB]);

  const arscRows = useMemo(() => {
    const parse = (src: string) => {
      const map = new Map<string, string>();
      const re = /<string\s+name="([^"]+)">([\s\S]*?)<\/string>/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(src))) map.set(m[1], m[2]);
      return map;
    };
    const base = parse(baseXml);
    const tgt = parse(targetXml);
    return [...base.entries()].map(([key, val]) => ({
      key,
      base: val,
      target: tgt.get(key) ?? '',
      missing: !tgt.has(key),
    }));
  }, [baseXml, targetXml]);

  const exportCsv = () => {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const csv = ['key,base,target,status', ...arscRows.map((r) => `${esc(r.key)},${esc(r.base)},${esc(r.target)},${r.missing ? 'missing' : 'ok'}`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'xyperota-arsc-strings.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const normSig = (s: string) => s.replace(/[:\s]/g, '').toLowerCase();
  const sigMatch = sigA.trim() && sigB.trim() ? normSig(sigA) === normSig(sigB) : null;

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto no-scrollbar pb-1">
        <SegmentedToggle
          value={sub}
          onChange={setSub}
          options={[
            { value: 'packer', label: 'Packer Scan' },
            { value: 'elf', label: '.so ELF' },
            { value: 'diff', label: 'DEX Diff' },
            { value: 'arsc', label: 'ARSC Studio' },
            { value: 'sign', label: 'Signing Lab' },
          ]}
        />
      </div>

      {sub === 'packer' && (
        <Card className="p-4 space-y-3">
          <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" />
            APKiD-style Packer / Signal Detector (M130 — read-only)
          </div>
          <p className="text-xs text-[var(--text-dim)] leading-relaxed">
            Checks local APK/DEX entries and strings for common packer, obfuscator, or anti-tamper trust signals. No unpacking or DRM bypass.
          </p>
          <input ref={packerRef} type="file" accept=".apk,.dex,.zip" className="hidden" onChange={handlePackerPick} />
          <PrimaryButton onClick={() => packerRef.current?.click()} icon={<FileUp className="w-4 h-4" />}>
            Scan APK / DEX for packer signals
          </PrimaryButton>
          {packerRes && (
            <div className="rounded-xl bg-[var(--card-high)] p-3 space-y-2 text-xs">
              <div className="font-semibold text-[var(--text)]">{packerRes.file} ({packerRes.totalStrings} strings scanned)</div>
              {packerRes.hits.length === 0 ? (
                <div className="text-[var(--green)]">No known packer signatures matched in sample pool.</div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {packerRes.hits.map((h) => <StatusTag key={h} label={h} tone="amber" />)}
                </div>
              )}
            </div>
          )}
        </Card>
      )}

      {sub === 'elf' && (
        <Card className="p-4 space-y-3">
          <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[var(--accent)]" />
            Native .so ELF Header Inspector (M127)
          </div>
          <input ref={elfRef} type="file" accept=".so,.elf,.bin" className="hidden" onChange={handleElfPick} />
          <PrimaryButton onClick={() => elfRef.current?.click()} icon={<FileUp className="w-4 h-4" />}>
            Open local .so binary
          </PrimaryButton>
          {elfFile && (
            elfInfo ? (
              <Card className="border border-[var(--stroke)]">
                <InfoRow label="File" value={elfFile} mono />
                <GroupDivider />
                <InfoRow label="Class" value={elfInfo.bits} />
                <GroupDivider />
                <InfoRow label="Architecture" value={elfInfo.arch} mono />
                <GroupDivider />
                <InfoRow label="Endianness" value={elfInfo.endian} />
                <GroupDivider />
                <InfoRow label="Object type" value={elfInfo.type} />
                <GroupDivider />
                <InfoRow label="Section headers" value={`${elfInfo.sectionCount}`} mono />
              </Card>
            ) : (
              <div className="text-xs text-[var(--amber)] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> {elfFile} does not start with valid ELF magic bytes (7F 45 4C 46).
              </div>
            )
          )}
        </Card>
      )}

      {sub === 'diff' && (
        <div className="space-y-3">
          <Card className="p-4 space-y-3">
            <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
              <FileDiff className="w-4 h-4 text-[var(--accent)]" />
              DEX / APK Compare Lab (M126)
            </div>
            <div className="flex flex-wrap gap-2">
              <input ref={diffARef} type="file" className="hidden" onChange={handleDiffPick('A')} />
              <input ref={diffBRef} type="file" className="hidden" onChange={handleDiffPick('B')} />
              <OutlineButton onClick={() => diffARef.current?.click()}>
                {resA ? `A: ${resA.fileName}` : 'Pick File A'}
              </OutlineButton>
              <OutlineButton onClick={() => diffBRef.current?.click()}>
                {resB ? `B: ${resB.fileName}` : 'Pick File B'}
              </OutlineButton>
            </div>
          </Card>
          {diffStats && (
            <Card className="p-4 space-y-2 text-xs">
              <div className="flex flex-wrap gap-2">
                <StatusTag label={diffStats.sameHash ? 'IDENTICAL SHA-256' : 'DIFFERENT FILES'} tone={diffStats.sameHash ? 'green' : 'amber'} />
                <StatusTag label={`Delta: ${diffStats.sizeDelta >= 0 ? '+' : ''}${diffStats.sizeDelta} B`} tone="blue" />
              </div>
              <div className="text-[var(--green)]">+{diffStats.added.length} sample strings added · -{diffStats.removed.length} removed</div>
              {diffStats.added.length > 0 && (
                <pre className="max-h-36 overflow-auto rounded-lg bg-[#04060d] p-2.5 text-[11px] font-mono-data text-emerald-300">
                  {diffStats.added.map((s) => `+ ${s}`).join('\n')}
                </pre>
              )}
              {diffStats.removed.length > 0 && (
                <pre className="max-h-36 overflow-auto rounded-lg bg-[#04060d] p-2.5 text-[11px] font-mono-data text-rose-300">
                  {diffStats.removed.map((s) => `- ${s}`).join('\n')}
                </pre>
              )}
            </Card>
          )}
        </div>
      )}

      {sub === 'arsc' && (
        <Card className="p-4 space-y-3">
          <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
            <Languages className="w-4 h-4 text-[var(--accent)]" />
            ARSC / strings.xml Translation Studio (M123)
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            <textarea value={baseXml} onChange={(e) => setBaseXml(e.target.value)} rows={5} className="p-2.5 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-[11px] font-mono-data text-[var(--text)]" />
            <textarea value={targetXml} onChange={(e) => setTargetXml(e.target.value)} rows={5} className="p-2.5 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-[11px] font-mono-data text-[var(--text)]" />
          </div>
          <div className="space-y-1.5">
            {arscRows.map((r) => (
              <div key={r.key} className="flex items-center justify-between gap-2 text-xs px-3 py-2 rounded-lg bg-[var(--card-high)]">
                <span className="font-mono-data text-[var(--text)]">{r.key}</span>
                <StatusTag label={r.missing ? 'Missing' : 'Translated'} tone={r.missing ? 'amber' : 'green'} />
              </div>
            ))}
          </div>
          <OutlineButton onClick={exportCsv}>Export CSV</OutlineButton>
        </Card>
      )}

      {sub === 'sign' && (
        <Card className="p-4 space-y-3">
          <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[var(--accent)]" />
            Certificate & EXPECTED_SIGNER Lab (M128)
          </div>
          <p className="text-xs text-[var(--text-dim)]">
            Compare two public SHA-256 certificate fingerprints (with or without colons). Never enter private passwords here.
          </p>
          <input value={sigA} onChange={(e) => setSigA(e.target.value)} placeholder="Expected signer SHA-256" className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-xs font-mono-data text-[var(--text)]" />
          <input value={sigB} onChange={(e) => setSigB(e.target.value)} placeholder="APK apksigner SHA-256" className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-xs font-mono-data text-[var(--text)]" />
          {sigMatch !== null && (
            <StatusTag
              label={sigMatch ? 'SIGNER MATCH — SAFE TO UPGRADE' : 'SIGNER MISMATCH — DO NOT OVERWRITE'}
              tone={sigMatch ? 'green' : 'red'}
            />
          )}
          <div className="text-[11px] text-[var(--text-faint)] pt-1">
            Note: Full classes.dex → Smali → Java (JADX) decompilation, split/AAB merging, and keystore signing execute natively in Android/GitHub Actions (see <span className="font-mono-data">.github/workflows/release-apk.yml</span>).
          </div>
        </Card>
      )}
    </div>
  );
}
