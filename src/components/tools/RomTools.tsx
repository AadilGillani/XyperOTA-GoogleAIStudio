import { useMemo, useRef, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Copy,
  FileCheck2,
  Newspaper,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BEFORE_UPDATE_CHECKLIST } from '../../data/staticData';
import { hashFileMd5AndSha256 } from '../../lib/hashFile';
import {
  Card,
  GroupDivider,
  OutlineButton,
  PrimaryButton,
  SearchInput,
  SectionHeader,
  SegmentedToggle,
  StatusTag,
  ToggleSwitch,
  WarningBanner,
} from '../ui/Primitives';

export function RomBrowserTool() {
  const { data, device, rolloutRegions, copyText } = useApp();
  const [tab, setTab] = useState<'all' | 'rollout' | 'mine'>('all');
  const [region, setRegion] = useState('All');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const releases = data.roms?.releases ?? [];
  const regions = useMemo(() => {
    const s = new Set<string>(['All']);
    releases.forEach((r) => { if (r.region) s.add(r.region); });
    return Array.from(s);
  }, [releases]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return releases.filter((r) => {
      if (tab === 'mine' && r.codename.toLowerCase() !== device.codename.toLowerCase()) return false;
      if (tab === 'rollout' && !rolloutRegions.some((reg) => r.region.toLowerCase().includes(reg.toLowerCase()))) return false;
      if (region !== 'All' && r.region !== region) return false;
      if (!q) return true;
      return (
        r.device.toLowerCase().includes(q) ||
        r.codename.toLowerCase().includes(q) ||
        r.version.toLowerCase().includes(q) ||
        r.region.toLowerCase().includes(q)
      );
    });
  }, [releases, tab, region, query, device.codename, rolloutRegions]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedToggle
          value={tab}
          onChange={setTab}
          options={[
            { value: 'all', label: `All (${releases.length})` },
            { value: 'rollout', label: 'Rollout' },
            { value: 'mine', label: device.codename },
          ]}
        />
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="min-h-[38px] px-3 rounded-full bg-[var(--card)] border border-[var(--stroke)] text-xs font-semibold text-[var(--text)]"
        >
          {regions.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      <SearchInput value={query} onChange={setQuery} placeholder="Search device, codename, or build version" />

      <div className="text-xs text-[var(--text-faint)] px-1">
        Real bundled dataset: {releases.length} releases{data.roms?.updated ? ` · updated ${data.roms.updated}` : ''}. No external mirrors linked here.
      </div>

      <Card>
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-sm text-[var(--text-dim)]">No ROM builds match your filters.</div>
        ) : (
          filtered.map((r, i) => {
            const key = `${r.codename}-${r.version}-${r.region}-${i}`;
            const isOpen = expanded === key;
            return (
              <div key={key}>
                {i > 0 && <GroupDivider />}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setExpanded(isOpen ? null : key)}
                  onKeyDown={(e) => e.key === 'Enter' && setExpanded(isOpen ? null : key)}
                  className="p-4 cursor-pointer hover:bg-[var(--card-high)]/60 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-[15px] text-[var(--text)]">{r.device}</div>
                      <div className="text-xs font-mono-data text-[var(--accent)] mt-0.5 break-all">{r.version}</div>
                      <div className="text-xs text-[var(--text-dim)] mt-1">
                        {r.codename} · {r.region} · {r.type}{r.android ? ` · Android ${r.android}` : ''}{r.size ? ` · ${r.size}` : ''}
                      </div>
                    </div>
                    {r.date && <span className="text-[11px] text-[var(--text-faint)] tabular-nums shrink-0">{r.date}</span>}
                  </div>
                  {isOpen && (
                    <div className="mt-3 pt-3 border-t border-[var(--stroke)]/60 space-y-2.5 text-xs">
                      {r.md5 && (
                        <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--card-high)] p-2.5">
                          <span className="font-mono-data text-[var(--text-dim)] break-all">MD5: {r.md5}</span>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); copyText(r.md5!, 'MD5 copied'); }}
                            className="p-1.5 text-[var(--accent)] hover:bg-[var(--card)] rounded-lg shrink-0 cursor-pointer"
                            aria-label="Copy MD5"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                      {r.changelog && r.changelog.length > 0 && (
                        <ul className="space-y-1 text-[var(--text-dim)] list-disc ps-4">
                          {r.changelog.map((line, li) => (
                            <li key={li}>{line}</li>
                          ))}
                        </ul>
                      )}
                      <div className="text-[11px] text-[var(--text-faint)]">
                        Download status: check official Xiaomi OTA updater or XyperOTA server channel. No third-party mirror redirects.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </Card>
    </div>
  );
}

export function UpcomingUpdatesTool() {
  const { trackerAlerts, setTrackerAlerts, device } = useApp();
  const tracks = [
    { name: 'HyperOS 4 (Android 17)', status: 'Expected late 2026 / 2027', note: 'Eligibility depends on each phone’s official OS upgrade commitment.' },
    { name: `${device.name} (${device.codename})`, status: device.eolDate >= '2029' ? 'Likely eligible' : 'Check support window', note: `Current build: ${device.build} · EOL window ${device.eolDate}` },
    { name: 'Xiaomi 15 & 15 Ultra', status: 'Flagship priority track', note: 'Long-term OS and security patch window.' },
    { name: 'Xiaomi 14T Pro (rothko)', status: 'Watched in Tracker', note: 'Monitor Global / EEA / China stable & beta lines.' },
  ];
  return (
    <div className="space-y-4">
      <Card className="p-4 flex items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-sm text-[var(--text)]">Tracker rollout alerts</div>
          <div className="text-xs text-[var(--text-dim)]">Save preference for upcoming HyperOS 4 notifications</div>
        </div>
        <ToggleSwitch checked={trackerAlerts} onChange={setTrackerAlerts} label="Rollout alerts" />
      </Card>
      <Card>
        {tracks.map((tr, idx) => (
          <div key={tr.name}>
            {idx > 0 && <GroupDivider />}
            <div className="p-4 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-sm text-[var(--text)]">{tr.name}</span>
                <StatusTag label={tr.status} tone="blue" />
              </div>
              <p className="text-xs text-[var(--text-dim)]">{tr.note}</p>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

export function VerifyRomTool() {
  const { data, toast, copyText } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState(0);
  const [hashing, setHashing] = useState(false);
  const [result, setResult] = useState<{ name: string; md5: string; sha256: string; size: number } | null>(null);
  const [expectedMd5, setExpectedMd5] = useState('');

  const matchFromRoms = useMemo(() => {
    const md5 = (result?.md5 || expectedMd5).trim().toLowerCase();
    if (!md5) return null;
    return data.roms?.releases.find((r) => r.md5?.toLowerCase() === md5) ?? null;
  }, [result, expectedMd5, data.roms]);

  async function onPick(file: File | undefined) {
    if (!file) return;
    setHashing(true);
    setProgress(0);
    try {
      const hashes = await hashFileMd5AndSha256(file, (f) => setProgress(f));
      setResult({ name: file.name, md5: hashes.md5, sha256: hashes.sha256, size: file.size });
      toast('Checksum computed locally.');
    } catch {
      toast('Failed to hash file.');
    } finally {
      setHashing(false);
    }
  }

  const compareOk =
    result && expectedMd5.trim()
      ? result.md5.toLowerCase() === expectedMd5.trim().toLowerCase()
      : null;

  return (
    <div className="space-y-4">
      <Card className="p-5 space-y-3">
        <div className="flex items-center gap-2 font-display font-semibold text-base text-[var(--text)]">
          <FileCheck2 className="w-5 h-5 text-[var(--accent)]" />
          Verify ROM / APK checksum (MD5 + SHA-256)
        </div>
        <p className="text-xs text-[var(--text-dim)] leading-relaxed">
          Runs completely in your browser with chunked SparkMD5 + Web Crypto SHA-256. Never uploads your firmware file.
        </p>
        <input
          type="text"
          value={expectedMd5}
          onChange={(e) => setExpectedMd5(e.target.value)}
          placeholder="Optional: paste expected MD5 to compare"
          className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-xs font-mono-data text-[var(--text)]"
        />
        <input ref={fileRef} type="file" className="hidden" onChange={(e) => onPick(e.target.files?.[0])} />
        <PrimaryButton disabled={hashing} onClick={() => fileRef.current?.click()} icon={<Upload className="w-4 h-4" />}>
          {hashing ? `Hashing… ${Math.round(progress * 100)}%` : 'Select file to verify'}
        </PrimaryButton>
      </Card>

      {result && (
        <Card className="p-5 space-y-3">
          <div className="text-sm font-semibold text-[var(--text)]">{result.name}</div>
          <div className="rounded-xl bg-[var(--card-high)] p-3 font-mono-data text-xs space-y-2 break-all">
            <div className="flex items-center justify-between gap-2">
              <span>MD5: {result.md5}</span>
              <button type="button" onClick={() => copyText(result.md5, 'MD5 copied')} className="text-[var(--accent)] cursor-pointer shrink-0">Copy</button>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>SHA-256: {result.sha256}</span>
              <button type="button" onClick={() => copyText(result.sha256, 'SHA-256 copied')} className="text-[var(--accent)] cursor-pointer shrink-0">Copy</button>
            </div>
          </div>
          {compareOk !== null && (
            <StatusTag label={compareOk ? 'Matches expected MD5' : 'Mismatch — do not flash'} tone={compareOk ? 'green' : 'red'} />
          )}
        </Card>
      )}

      {matchFromRoms && (
        <Card className="p-4 border border-[var(--green)]/40">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--green)]">
            <CheckCircle2 className="w-4 h-4" /> Matched published release in roms.json
          </div>
          <div className="text-xs text-[var(--text-dim)] mt-1">
            {matchFromRoms.device} · {matchFromRoms.region} · <span className="font-mono-data">{matchFromRoms.version}</span>
          </div>
        </Card>
      )}
    </div>
  );
}

export function AntiRollbackTool() {
  const [script, setScript] = useState('');
  const [deviceAnti, setDeviceAnti] = useState('1');

  const romAnti = useMemo(() => {
    const m = script.match(/CURRENT_ANTI_VER\s*=\s*(\d+)/i);
    return m ? Number(m[1]) : null;
  }, [script]);

  const phoneAnti = Number(deviceAnti);
  const safe = romAnti !== null && !Number.isNaN(phoneAnti) ? romAnti >= phoneAnti : null;

  return (
    <div className="space-y-4">
      <WarningBanner
        tone="red"
        title="Hard-brick warning"
        body="Flashing a fastboot ROM whose CURRENT_ANTI_VER is lower than your device's anti index (from `fastboot getvar anti`) can hard-brick Xiaomi phones."
      />
      <Card className="p-5 space-y-3">
        <label className="block text-xs text-[var(--text-dim)]">Your phone’s `fastboot getvar anti` value</label>
        <input
          type="number"
          min="0"
          value={deviceAnti}
          onChange={(e) => setDeviceAnti(e.target.value)}
          className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm font-mono-data text-[var(--text)]"
        />
        <label className="block text-xs text-[var(--text-dim)] pt-1">Paste `flash_all.bat` or `flash_all.sh` text</label>
        <textarea
          value={script}
          onChange={(e) => setScript(e.target.value)}
          rows={5}
          placeholder="set CURRENT_ANTI_VER=1"
          className="w-full p-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-xs font-mono-data text-[var(--text)]"
        />
        {romAnti !== null ? (
          <div className="pt-1 flex items-center gap-2">
            <StatusTag label={`ROM anti = ${romAnti}`} tone="blue" />
            <StatusTag label={safe ? 'Safe (equal or newer)' : 'UNSAFE — lower anti index!'} tone={safe ? 'green' : 'red'} />
          </div>
        ) : (
          <div className="text-xs text-[var(--text-faint)]">No CURRENT_ANTI_VER line detected yet.</div>
        )}
      </Card>
    </div>
  );
}

export function FlashingGuidesTool() {
  const guides = [
    { title: 'Official OTA update (Safest)', risk: 'Low', steps: 'Settings › About phone › HyperOS version › Download and install. Keep 50%+ battery and 5 GB free.' },
    { title: 'Choose update package (Recovery ZIP)', risk: 'Low–Medium', steps: 'Verify region letters match your phone using Decoder and check MD5 first. Never cross-flash China ↔ Global on a locked bootloader.' },
    { title: 'Fastboot flash (Unlocked bootloader)', risk: 'High', steps: 'Always run the Anti-Rollback check first. Choose flash_all.bat carefully — avoid flash_all_lock.bat on cross-region ROMs.' },
    { title: 'Bootloader unlock notes', risk: 'High', steps: 'Requires Xiaomi Community permission on HyperOS. Unlocking wipes all user data and may break banking/Play Integrity checks.' },
  ];
  return (
    <div className="space-y-3">
      {guides.map((g) => (
        <Card key={g.title} className="p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-sm text-[var(--text)]">{g.title}</h3>
            <StatusTag label={g.risk} tone={g.risk === 'Low' ? 'green' : g.risk === 'High' ? 'red' : 'amber'} />
          </div>
          <p className="text-xs text-[var(--text-dim)] leading-relaxed">{g.steps}</p>
        </Card>
      ))}
    </div>
  );
}

export function BeforeUpdateTool() {
  const [done, setDone] = useState<Record<number, boolean>>({});
  const count = Object.values(done).filter(Boolean).length;
  return (
    <div className="space-y-4">
      <Card className="p-4 flex items-center justify-between">
        <span className="text-sm font-medium text-[var(--text)]">Checklist progress</span>
        <span className="text-sm font-bold text-[var(--accent)] tabular-nums">{count} / {BEFORE_UPDATE_CHECKLIST.length}</span>
      </Card>
      <Card>
        {BEFORE_UPDATE_CHECKLIST.map((item, idx) => (
          <div key={idx}>
            {idx > 0 && <GroupDivider />}
            <label className="flex items-start gap-3 p-4 cursor-pointer hover:bg-[var(--card-high)]/50">
              <input
                type="checkbox"
                checked={Boolean(done[idx])}
                onChange={() => setDone((p) => ({ ...p, [idx]: !p[idx] }))}
                className="mt-1 accent-[var(--accent)] w-4 h-4 shrink-0"
              />
              <span className={`text-sm leading-relaxed ${done[idx] ? 'line-through text-[var(--text-faint)]' : 'text-[var(--text)]'}`}>
                {item}
              </span>
            </label>
          </div>
        ))}
      </Card>
    </div>
  );
}

export function UpdateDoctorTool() {
  const { device, openTool } = useApp();
  return (
    <div className="space-y-4">
      <Card className="p-5 space-y-2">
        <div className="flex items-center gap-2 font-semibold text-base text-[var(--text)]">
          <ShieldAlert className="w-5 h-5 text-[var(--accent)]" />
          Why haven’t I received an update?
        </div>
        <p className="text-xs text-[var(--text-dim)] leading-relaxed">
          Active profile: <strong className="text-[var(--text)]">{device.name}</strong> ({device.build}). Xiaomi rolls out updates in staged waves — Pilot/Mi Pilot testers first, then partial Global/EEA/RU/IN batches, then public release.
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          <OutlineButton onClick={() => openTool('decoder')}>Decode my build</OutlineButton>
          <OutlineButton onClick={() => openTool('roms')}>Check ROM releases</OutlineButton>
        </div>
      </Card>
    </div>
  );
}

export function RolloutAlertsTool() {
  const { rolloutRegions, toggleRolloutRegion, trackerAlerts, setTrackerAlerts } = useApp();
  const allRegions = ['Global', 'EEA', 'China', 'India', 'Russia', 'Indonesia', 'Turkey', 'Taiwan', 'Japan'];
  return (
    <div className="space-y-4">
      <Card className="p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Bell className="w-5 h-5 text-[var(--accent)]" />
          <div>
            <div className="text-sm font-medium text-[var(--text)]">Enable rollout filter alerts</div>
            <div className="text-xs text-[var(--text-dim)]">Saved locally in your browser</div>
          </div>
        </div>
        <ToggleSwitch checked={trackerAlerts} onChange={setTrackerAlerts} label="Rollout alerts" />
      </Card>
      <SectionHeader title="Watched regions" />
      <Card>
        {allRegions.map((reg, i) => (
          <div key={reg}>
            {i > 0 && <GroupDivider />}
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-[var(--text)]">{reg}</span>
              <ToggleSwitch
                checked={rolloutRegions.includes(reg)}
                onChange={() => toggleRolloutRegion(reg)}
                label={`Watch ${reg}`}
              />
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

export function NewsTool() {
  const { data } = useApp();
  return (
    <div className="space-y-4">
      <SectionHeader title="XyperOTA News" count={data.newsPosts.length} />
      <div className="space-y-3">
        {data.newsPosts.map((post, i) => (
          <Card key={i} className="p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <StatusTag label={post.tag || 'Update'} tone="blue" />
              <span className="text-[11px] text-[var(--text-faint)] tabular-nums">{post.date}</span>
            </div>
            <h3 className="font-semibold text-[15px] text-[var(--text)] flex items-center gap-1.5">
              <Newspaper className="w-4 h-4 text-[var(--accent)] shrink-0" />
              {post.title}
            </h3>
            <p className="text-xs text-[var(--text-dim)] leading-relaxed">{post.body}</p>
          </Card>
        ))}
      </div>
      <SectionHeader title="Latest build sightings (roms.json)" count={Math.min(6, data.roms?.releases.length ?? 0)} />
      <Card>
        {(data.roms?.releases ?? []).slice(0, 6).map((r, i) => (
          <div key={i}>
            {i > 0 && <GroupDivider />}
            <div className="p-3.5 text-xs">
              <div className="font-medium text-[var(--text)]">{r.device} · {r.region}</div>
              <div className="font-mono-data text-[var(--accent)] mt-0.5">{r.version}</div>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
