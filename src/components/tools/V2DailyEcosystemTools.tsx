import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Accessibility,
  Compass,
  Download,
  Layers,
  ListChecks,
  Smartphone,
  Timer,
  Trash2,
  Upload,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEVICE_PROFILES } from '../../data/staticData';
import { V2_ROADMAP_FEATURES, type RoadmapStatus } from '../../data/v2Roadmap';
import { getBridgeMode, getNativeCapabilities } from '../../lib/nativeBridge';
import { isRomScoutApiConfigured } from '../../lib/publicConfig';
import { isSupabaseConfigured } from '../../lib/supabaseConfig';
import {
  Card,
  GroupDivider,
  InfoRow,
  Modal,
  OutlineButton,
  PrimaryButton,
  SearchInput,
  SectionHeader,
  SegmentedToggle,
  StatusTag,
  WarningBanner,
} from '../ui/Primitives';

/* -------------------- Q. Daily & Accessibility Pro (161–170) -------------------- */

const QIBLA_CITIES = [
  { name: 'Islamabad, PK', lat: 33.6844, lon: 73.0479 },
  { name: 'Lahore, PK', lat: 31.5204, lon: 74.3587 },
  { name: 'Karachi, PK', lat: 24.8607, lon: 67.0011 },
  { name: 'Peshawar, PK', lat: 34.0151, lon: 71.5249 },
  { name: 'Quetta, PK', lat: 30.1798, lon: 66.975 },
  { name: 'Dubai, UAE', lat: 25.2048, lon: 55.2708 },
  { name: 'Istanbul, TR', lat: 41.0082, lon: 28.9784 },
  { name: 'London, UK', lat: 51.5072, lon: -0.1276 },
];

function computeQiblaBearing(latDeg: number, lonDeg: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const phi1 = toRad(latDeg);
  const phi2 = toRad(21.4225); // Kaaba latitude
  const dLon = toRad(39.8262 - lonDeg); // Kaaba longitude
  const y = Math.sin(dLon) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

interface RechargeEntry {
  id: string;
  label: string;
  amount: number;
  expiry: string;
}

export function DailyAccessibilityProTool() {
  const { toast, language } = useApp();
  const [sub, setSub] = useState<'focus' | 'qibla' | 'recharge' | 'a11y'>('focus');

  // Q164: Elder / Simple Mode real root class toggle
  const [simpleMode, setSimpleMode] = useState(() => document.documentElement.classList.contains('simple-mode'));
  const toggleSimpleMode = () => {
    const next = !simpleMode;
    setSimpleMode(next);
    document.documentElement.classList.toggle('simple-mode', next);
    localStorage.setItem('xyper:simpleMode', next ? '1' : '0');
    toast(next ? 'Elder / Simple Mode enabled (larger text).' : 'Standard text scale restored.');
  };

  // Q165: Exam / Focus Timer
  const [focusMins, setFocusMins] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      toast('Focus session complete!');
      try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        osc.frequency.value = 528;
        osc.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } catch {
        // Audio optional
      }
      return;
    }
    const id = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [timerRunning, secondsLeft, toast]);

  // Q166: Qibla Compass
  const [cityIdx, setCityIdx] = useState(0);
  const city = QIBLA_CITIES[cityIdx];
  const bearing = Math.round(computeQiblaBearing(city.lat, city.lon));

  // Q167: Recharge / Expense Tracker Lite (localStorage)
  const [recharges, setRecharges] = useState<RechargeEntry[]>(() => {
    try { return JSON.parse(localStorage.getItem('xyper:recharges') || '[]'); } catch { return []; }
  });
  const [recLabel, setRecLabel] = useState('');
  const [recAmt, setRecAmt] = useState('');
  const [recExp, setRecExp] = useState('');

  const addRecharge = () => {
    const amount = Number(recAmt);
    if (!recLabel.trim() || !Number.isFinite(amount) || amount <= 0) {
      toast('Enter a package name and valid amount.');
      return;
    }
    const next = [{ id: `r_${Date.now()}`, label: recLabel.trim(), amount, expiry: recExp || '—' }, ...recharges];
    setRecharges(next);
    localStorage.setItem('xyper:recharges', JSON.stringify(next));
    setRecLabel('');
    setRecAmt('');
    setRecExp('');
  };

  const totalSpent = useMemo(() => recharges.reduce((s, r) => s + r.amount, 0), [recharges]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const isRtl = document.documentElement.dir === 'rtl';

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto no-scrollbar pb-1">
        <SegmentedToggle
          value={sub}
          onChange={setSub}
          options={[
            { value: 'focus', label: 'Focus Timer' },
            { value: 'qibla', label: 'Qibla' },
            { value: 'recharge', label: 'Recharge' },
            { value: 'a11y', label: 'Accessibility' },
          ]}
        />
      </div>

      {sub === 'focus' && (
        <Card className="p-5 text-center space-y-4">
          <div className="text-xs text-[var(--text-dim)] flex items-center justify-center gap-1.5">
            <Timer className="w-4 h-4 text-[var(--accent)]" /> Exam & Focus Mode Timer (Q165)
          </div>
          <div className="text-5xl font-mono-data font-bold text-[var(--text)] tabular-nums">
            {mm}:{ss}
          </div>
          <div className="flex justify-center gap-2">
            {[15, 25, 45, 60].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => { setTimerRunning(false); setFocusMins(m); setSecondsLeft(m * 60); }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  focusMins === m ? 'bg-[var(--accent)] text-white' : 'bg-[var(--card-high)] text-[var(--text-dim)]'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>
          <div className="flex justify-center gap-2">
            <PrimaryButton onClick={() => setTimerRunning((r) => !r)}>
              {timerRunning ? 'Pause' : 'Start focus'}
            </PrimaryButton>
            <OutlineButton onClick={() => { setTimerRunning(false); setSecondsLeft(focusMins * 60); }}>Reset</OutlineButton>
          </div>
        </Card>
      )}

      {sub === 'qibla' && (
        <Card className="p-5 space-y-4 text-center">
          <div className="text-sm font-semibold text-[var(--text)] flex items-center justify-center gap-1.5">
            <Compass className="w-4 h-4 text-[var(--accent)]" /> Qibla Direction Calculator (Q166)
          </div>
          <select
            value={cityIdx}
            onChange={(e) => setCityIdx(Number(e.target.value))}
            className="w-full max-w-xs mx-auto min-h-[42px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]"
          >
            {QIBLA_CITIES.map((c, i) => <option key={c.name} value={i}>{c.name}</option>)}
          </select>
          <div className="relative w-40 h-40 mx-auto rounded-full border-2 border-[var(--stroke)] bg-[var(--card-high)] flex items-center justify-center">
            <span className="absolute top-2 text-[10px] font-bold text-[var(--text-faint)]">N</span>
            <span className="absolute bottom-2 text-[10px] font-bold text-[var(--text-faint)]">S</span>
            <span className="absolute left-2 text-[10px] font-bold text-[var(--text-faint)]">W</span>
            <span className="absolute right-2 text-[10px] font-bold text-[var(--text-faint)]">E</span>
            <div
              className="w-1 h-16 rounded-full origin-bottom absolute bottom-1/2"
              style={{
                background: 'linear-gradient(to top, var(--accent), #38d6f5)',
                transform: `rotate(${bearing}deg)`,
              }}
            />
            <div className="w-3 h-3 rounded-full bg-[var(--text)] z-10" />
          </div>
          <div className="text-lg font-mono-data font-bold text-[var(--text)]">{bearing}° from True North</div>
          <div className="text-xs text-[var(--text-dim)]">Offline spherical calculation toward Makkah (21.4225° N, 39.8262° E).</div>
        </Card>
      )}

      {sub === 'recharge' && (
        <div className="space-y-3">
          <Card className="p-4 space-y-2.5">
            <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
              <Wallet className="w-4 h-4 text-[var(--accent)]" /> Recharge & Package Tracker (Q167 — private)
            </div>
            <input value={recLabel} onChange={(e) => setRecLabel(e.target.value)} placeholder="Package / carrier (e.g. Jazz Monthly)" className="w-full min-h-[40px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" value={recAmt} onChange={(e) => setRecAmt(e.target.value)} placeholder="Amount (PKR)" className="min-h-[40px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]" />
              <input type="date" value={recExp} onChange={(e) => setRecExp(e.target.value)} className="min-h-[40px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]" />
            </div>
            <PrimaryButton onClick={addRecharge}>Add entry</PrimaryButton>
          </Card>

          <Card className="p-4 flex items-center justify-between">
            <span className="text-xs text-[var(--text-dim)]">Total logged</span>
            <span className="text-base font-mono-data font-bold text-[var(--text)]">{totalSpent.toLocaleString()}</span>
          </Card>

          {recharges.length > 0 && (
            <Card>
              {recharges.map((r, i) => (
                <div key={r.id}>
                  {i > 0 && <GroupDivider />}
                  <div className="p-3.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-semibold text-[var(--text)]">{r.label}</div>
                      <div className="text-[var(--text-faint)]">Expires: {r.expiry}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-data font-semibold text-[var(--text)]">{r.amount}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = recharges.filter((x) => x.id !== r.id);
                          setRecharges(next);
                          localStorage.setItem('xyper:recharges', JSON.stringify(next));
                        }}
                        className="text-[var(--red)] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </Card>
          )}
        </div>
      )}

      {sub === 'a11y' && (
        <div className="space-y-3">
          <Card className="p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
                <Accessibility className="w-4 h-4 text-[var(--accent)]" /> Elder / Simple Mode (Q164)
              </div>
              <div className="text-xs text-[var(--text-dim)] mt-0.5">Increases global text size and touch comfort immediately.</div>
            </div>
            <PrimaryButton className="!min-h-[38px] !px-4 !text-xs" onClick={toggleSimpleMode}>
              {simpleMode ? 'On' : 'Off'}
            </PrimaryButton>
          </Card>
          <Card>
            <InfoRow label="Active language" value={language.toUpperCase()} mono />
            <GroupDivider />
            <InfoRow label="Text direction" value={isRtl ? 'RTL (Right-to-left)' : 'LTR (Left-to-right)'} />
            <GroupDivider />
            <InfoRow label="Reduced motion preference" value={reducedMotion ? 'Enabled by OS' : 'Standard'} />
            <GroupDivider />
            <InfoRow label="Touch target target" value="40–48px minimum across controls" />
          </Card>
        </div>
      )}
    </div>
  );
}

/* -------------------- R. Ecosystem, Backup, Bridge & 180-Feature Roadmap -------------------- */

export function EcosystemHubTool() {
  const { toast } = useApp();
  const [sub, setSub] = useState<'roadmap' | 'devices' | 'backup' | 'bridge'>('roadmap');
  const [roadQuery, setRoadQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | RoadmapStatus>('all');
  const [showWipeConfirm, setShowWipeConfirm] = useState(false);
  const restoreRef = useRef<HTMLInputElement>(null);

  const capabilities = useMemo(
    () => getNativeCapabilities(isRomScoutApiConfigured, isSupabaseConfigured),
    [],
  );

  const filteredRoadmap = useMemo(() => {
    const q = roadQuery.trim().toLowerCase();
    return V2_ROADMAP_FEATURES.filter((f) => {
      if (statusFilter !== 'all' && f.status !== statusFilter) return false;
      if (!q) return true;
      return (
        f.id.toLowerCase().includes(q) ||
        f.title.toLowerCase().includes(q) ||
        f.suite.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q)
      );
    });
  }, [roadQuery, statusFilter]);

  const counts = useMemo(() => ({
    total: V2_ROADMAP_FEATURES.length,
    live: V2_ROADMAP_FEATURES.filter((f) => f.status === 'live').length,
    web_bridge: V2_ROADMAP_FEATURES.filter((f) => f.status === 'web_bridge').length,
    server_api: V2_ROADMAP_FEATURES.filter((f) => f.status === 'server_api').length,
    native_apk: V2_ROADMAP_FEATURES.filter((f) => f.status === 'native_apk').length,
  }), []);

  const exportAllData = () => {
    const dump: Record<string, string | null> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('xyper')) dump[k] = localStorage.getItem(k);
    }
    const blob = new Blob([JSON.stringify({ app: 'XyperOTA', exportedAt: new Date().toISOString(), data: dump }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `xyperota-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Downloaded full local JSON backup.');
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const parsed = JSON.parse(await f.text()) as { data?: Record<string, string | null> };
      if (!parsed.data || typeof parsed.data !== 'object') throw new Error('Invalid format');
      let restored = 0;
      for (const [k, v] of Object.entries(parsed.data)) {
        if (k.startsWith('xyper') && typeof v === 'string') {
          localStorage.setItem(k, v);
          restored++;
        }
      }
      toast(`Restored ${restored} setting(s). Reload page to apply all changes.`);
    } catch {
      toast('Invalid backup JSON file.');
    }
    e.target.value = '';
  };

  const wipeLocalData = () => {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('xyper')) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
    setShowWipeConfirm(false);
    toast(`Cleared ${keys.length} local item(s). Reload to start fresh.`);
  };

  const statusTone = (s: RoadmapStatus) =>
    s === 'live' ? 'green' : s === 'web_bridge' ? 'blue' : s === 'server_api' ? 'amber' : 'muted';

  const statusLabel = (s: RoadmapStatus) =>
    s === 'live' ? 'Live' : s === 'web_bridge' ? 'Web Bridge' : s === 'server_api' ? 'Server API' : 'Native APK';

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto no-scrollbar pb-1">
        <SegmentedToggle
          value={sub}
          onChange={setSub}
          options={[
            { value: 'roadmap', label: `Roadmap (${counts.total})` },
            { value: 'devices', label: 'Devices' },
            { value: 'backup', label: 'Backup' },
            { value: 'bridge', label: 'APK Bridge' },
          ]}
        />
      </div>

      {sub === 'roadmap' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Card className="p-3 text-center">
              <div className="text-lg font-display font-bold text-[var(--green)] tabular-nums">{counts.live}</div>
              <div className="text-[11px] text-[var(--text-dim)]">Live in web</div>
            </Card>
            <Card className="p-3 text-center">
              <div className="text-lg font-display font-bold text-[var(--accent)] tabular-nums">{counts.web_bridge}</div>
              <div className="text-[11px] text-[var(--text-dim)]">Web Bridge</div>
            </Card>
            <Card className="p-3 text-center">
              <div className="text-lg font-display font-bold text-[var(--amber)] tabular-nums">{counts.server_api}</div>
              <div className="text-[11px] text-[var(--text-dim)]">Server API</div>
            </Card>
            <Card className="p-3 text-center">
              <div className="text-lg font-display font-bold text-[var(--text)] tabular-nums">{counts.native_apk}</div>
              <div className="text-[11px] text-[var(--text-dim)]">Native APK</div>
            </Card>
          </div>

          <SearchInput value={roadQuery} onChange={setRoadQuery} placeholder="Search all v1.5 (100) + v2.0 (101–180) features…" />
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {(['all', 'live', 'web_bridge', 'server_api', 'native_apk'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === st ? 'bg-[var(--accent)] text-white' : 'bg-[var(--card-high)] text-[var(--text-dim)]'
                }`}
              >
                {st === 'all' ? 'All' : statusLabel(st)}
              </button>
            ))}
          </div>

          <SectionHeader title="Feature registry" count={filteredRoadmap.length} />
          <Card>
            {filteredRoadmap.map((f, i) => (
              <div key={f.id}>
                {i > 0 && <GroupDivider />}
                <div className="p-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono-data font-bold text-[var(--accent)]">{f.id}</span>
                      <span className="text-sm font-semibold text-[var(--text)]">{f.title}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <StatusTag label={f.version} tone="muted" />
                      <StatusTag label={statusLabel(f.status)} tone={statusTone(f.status)} />
                    </div>
                  </div>
                  <div className="text-[11px] text-[var(--text-faint)]">{f.suite} · Platform: {f.platform}</div>
                  <p className="text-xs text-[var(--text-dim)]">{f.summary}</p>
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {sub === 'devices' && (
        <div className="space-y-3">
          <SectionHeader title="Multi-Device Dashboard (R178)" count={DEVICE_PROFILES.length} />
          <div className="grid sm:grid-cols-2 gap-3">
            {DEVICE_PROFILES.map((d) => (
              <Card key={d.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-semibold text-sm text-[var(--text)] flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-[var(--accent)]" /> {d.name}
                  </div>
                  <StatusTag label={d.isAer ? 'AER' : 'Standard'} tone={d.isAer ? 'green' : 'muted'} />
                </div>
                <div className="text-xs font-mono-data text-[var(--text-dim)]">{d.codename} · {d.model}</div>
                <div className="text-xs font-mono-data text-[var(--accent)]">{d.build}</div>
                <div className="text-[11px] text-[var(--text-faint)]">
                  Android {d.android} · Patch {d.securityPatch} · EOL {d.eolDate}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {sub === 'backup' && (
        <Card className="p-4 space-y-3">
          <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[var(--accent)]" /> Backup, Data Export & Deletion (AC-07 / AC-08 / R177)
          </div>
          <p className="text-xs text-[var(--text-dim)] leading-relaxed">
            Download all local XyperOTA preferences, debloat lists, scan history, bootloader diary, and recharge records as JSON — or restore from a previous backup.
          </p>
          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={exportAllData} icon={<Download className="w-4 h-4" />}>Export JSON backup</PrimaryButton>
            <input ref={restoreRef} type="file" accept=".json" className="hidden" onChange={handleRestore} />
            <OutlineButton onClick={() => restoreRef.current?.click()} icon={<Upload className="w-4 h-4" />}>Restore JSON</OutlineButton>
            <OutlineButton onClick={() => setShowWipeConfirm(true)} icon={<Trash2 className="w-4 h-4" />}>Clear local data</OutlineButton>
          </div>
        </Card>
      )}

      {sub === 'bridge' && (
        <div className="space-y-3">
          <WarningBanner
            tone="blue"
            title={`Runtime bridge: ${getBridgeMode() === 'native_android' ? 'Native Android' : 'Web Preview'}`}
            body="This web app compiles via Vite. Production signed APKs (com.aadil.turboenhancer / .full) are built via Capacitor/Gradle + .github/workflows/release-apk.yml on GitHub Actions using owner-only GitHub Secrets."
          />
          <Card>
            {capabilities.map((c, i) => (
              <div key={c.id}>
                {i > 0 && <GroupDivider />}
                <div className="p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text)]">{c.label}</div>
                    <p className="text-xs text-[var(--text-dim)] mt-0.5">{c.detail}</p>
                  </div>
                  <StatusTag label={c.available ? 'Active' : c.requires.replace('_', ' ')} tone={c.available ? 'green' : 'amber'} />
                </div>
              </div>
            ))}
          </Card>
          <Card className="p-4 text-xs text-[var(--text-dim)] flex items-center gap-2">
            <ListChecks className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <span>See <span className="font-mono-data text-[var(--text)]">docs/RELEASE_WORKFLOW.md</span> for signing secrets & pre-release tag steps.</span>
          </Card>
        </div>
      )}

      <Modal open={showWipeConfirm} onClose={() => setShowWipeConfirm(false)} title="Clear all local XyperOTA data?">
        <p className="text-sm text-[var(--text-dim)] mb-4">
          This removes your locally saved settings, debloat lists, scan history, focus logs, and community drafts from this browser. Export a backup first if you want to keep them.
        </p>
        <div className="flex justify-end gap-2">
          <OutlineButton onClick={() => setShowWipeConfirm(false)}>Cancel</OutlineButton>
          <PrimaryButton onClick={wipeLocalData}>Delete local data</PrimaryButton>
        </div>
      </Modal>
    </div>
  );
}
