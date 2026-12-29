import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  BatteryCharging,
  CheckCircle2,
  Download,
  Flame,
  FolderOpen,
  History,
  RotateCcw,
  Shield,
  Star,
  Volume2,
  Vibrate,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ADS_WIZARD_PLACES,
  DEBLOAT_LIST,
  HIDDEN_SETTINGS_LIST,
  type DebloatSafety,
} from '../../data/staticData';
import type { DebloatProfile } from '../../types/xyper';
import {
  Card,
  GroupDivider,
  OutlineButton,
  PrimaryButton,
  ProgressRing,
  SearchInput,
  SectionHeader,
  SegmentedToggle,
  StatusTag,
  ToggleSwitch,
  WarningBanner,
} from '../ui/Primitives';

export function DebloaterTool() {
  const { debloatDisabled, toggleDebloatPkg, restoreAllDebloated, copyText } = useApp();
  const [filter, setFilter] = useState<'All' | DebloatSafety>('All');
  const [query, setQuery] = useState('');

  const items = DEBLOAT_LIST.filter((d) => {
    if (filter !== 'All' && d.safety !== filter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return d.name.toLowerCase().includes(q) || d.pkg.toLowerCase().includes(q);
  });

  const adbScript = debloatDisabled.map((p) => `adb shell pm disable-user --user 0 ${p}`).join('\n');

  return (
    <div className="space-y-4">
      <WarningBanner
        tone="blue"
        title="Web preview: generates real ADB commands"
        body="Browsers cannot run Shizuku directly. Mark apps here to build a safe, reversible pm disable-user list and copy the ADB commands or export a profile."
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedToggle
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'All', label: 'All' },
            { value: 'Recommended', label: 'Safe' },
            { value: 'Advanced', label: 'Adv' },
            { value: 'Expert', label: 'Expert' },
          ]}
        />
        {debloatDisabled.length > 0 && (
          <div className="flex gap-2">
            <OutlineButton className="!min-h-[38px] !px-3 !text-xs" onClick={() => copyText(adbScript, 'Copied ADB script')}>
              Copy ADB ({debloatDisabled.length})
            </OutlineButton>
            <OutlineButton className="!min-h-[38px] !px-3 !text-xs" onClick={restoreAllDebloated}>
              Restore all
            </OutlineButton>
          </div>
        )}
      </div>

      <SearchInput value={query} onChange={setQuery} placeholder="Search package or app name" />

      <Card>
        {items.map((item, idx) => {
          const disabled = debloatDisabled.includes(item.pkg);
          const tone = item.safety === 'Recommended' ? 'green' : item.safety === 'Unsafe' ? 'red' : 'amber';
          return (
            <div key={item.pkg}>
              {idx > 0 && <GroupDivider />}
              <div className="p-4 flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm text-[var(--text)]">{item.name}</span>
                    <StatusTag label={item.safety} tone={tone} />
                  </div>
                  <div className="font-mono-data text-[11px] text-[var(--text-faint)] mt-0.5">{item.pkg}</div>
                  <p className="text-xs text-[var(--text-dim)] mt-1">{item.note}</p>
                </div>
                <ToggleSwitch
                  checked={disabled}
                  onChange={(v) => {
                    if (item.protected) return;
                    toggleDebloatPkg(item.pkg, item.name, v);
                  }}
                  label={`Disable ${item.name}`}
                />
              </div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}

export function DebloatProfilesTool() {
  const { debloatDisabled, debloatProfiles, saveDebloatProfile, deleteDebloatProfile, device, toast } = useApp();
  const [name, setName] = useState('');
  const [importJson, setImportJson] = useState('');

  function exportProfile(p: DebloatProfile) {
    const blob = new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${p.name.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <Card className="p-5 space-y-3">
        <h3 className="text-sm font-semibold text-[var(--text)]">Save current selection ({debloatDisabled.length} apps)</h3>
        <div className="flex gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Profile name (e.g. Clean daily)"
            className="flex-1 min-h-[42px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]"
          />
          <PrimaryButton
            className="!min-h-[42px]"
            onClick={() => {
              if (!name.trim()) return;
              saveDebloatProfile({
                format: 'turbo-enhancer-debloat-1',
                name: name.trim(),
                device: device.codename,
                packages: debloatDisabled,
              });
              setName('');
            }}
          >
            Save
          </PrimaryButton>
        </div>
      </Card>

      <Card>
        {debloatProfiles.length === 0 ? (
          <div className="p-6 text-center text-sm text-[var(--text-dim)]">No saved profiles yet.</div>
        ) : (
          debloatProfiles.map((p, i) => (
            <div key={p.name}>
              {i > 0 && <GroupDivider />}
              <div className="p-4 flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-medium text-[var(--text)]">{p.name}</div>
                  <div className="text-xs text-[var(--text-dim)]">{p.packages.length} packages · {p.device}</div>
                </div>
                <div className="flex gap-2">
                  <OutlineButton className="!min-h-[34px] !px-3 !text-xs" onClick={() => exportProfile(p)} icon={<Download className="w-3.5 h-3.5" />}>
                    Export
                  </OutlineButton>
                  <button type="button" onClick={() => deleteDebloatProfile(p.name)} className="text-xs text-[var(--red)] font-semibold px-2 cursor-pointer">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </Card>

      <Card className="p-4 space-y-2">
        <div className="text-xs font-semibold text-[var(--text-dim)]">Import profile JSON (turbo-enhancer-debloat-1)</div>
        <textarea
          value={importJson}
          onChange={(e) => setImportJson(e.target.value)}
          rows={3}
          placeholder='{"format":"turbo-enhancer-debloat-1","name":"...","device":"...","packages":[]}'
          className="w-full p-2.5 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-xs font-mono-data text-[var(--text)]"
        />
        <OutlineButton
          className="!min-h-[38px] !text-xs"
          onClick={() => {
            try {
              const parsed = JSON.parse(importJson) as DebloatProfile;
              if (parsed.format !== 'turbo-enhancer-debloat-1' || !Array.isArray(parsed.packages)) {
                toast('Invalid profile format.');
                return;
              }
              saveDebloatProfile(parsed);
              setImportJson('');
            } catch {
              toast('Could not parse JSON.');
            }
          }}
        >
          Import
        </OutlineButton>
      </Card>
    </div>
  );
}

export function UndoLogTool() {
  const { undoLog, undoOne, resetUndoLog } = useApp();
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <span className="text-xs text-[var(--text-dim)] flex items-center gap-1.5">
          <History className="w-4 h-4" /> {undoLog.length} logged change(s)
        </span>
        {undoLog.length > 0 && (
          <button type="button" onClick={resetUndoLog} className="text-xs font-semibold text-[var(--red)] cursor-pointer">
            Clear log
          </button>
        )}
      </div>
      <Card>
        {undoLog.length === 0 ? (
          <div className="p-6 text-center text-sm text-[var(--text-dim)]">No debloat or tweak changes logged yet.</div>
        ) : (
          undoLog.map((entry, idx) => (
            <div key={entry.id}>
              {idx > 0 && <GroupDivider />}
              <div className="p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[var(--text)]">{entry.title}</div>
                  <div className="font-mono-data text-[11px] text-[var(--text-dim)] mt-0.5 break-all">{entry.command}</div>
                </div>
                {entry.undoCommand && (
                  <OutlineButton className="!min-h-[34px] !px-3 !text-xs" onClick={() => undoOne(entry.id)} icon={<RotateCcw className="w-3.5 h-3.5" />}>
                    Undo
                  </OutlineButton>
                )}
              </div>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}

export function AdsWizardTool() {
  const { adsDone, toggleAdsDone, toggleDebloatPkg, debloatDisabled } = useApp();
  const doneCount = ADS_WIZARD_PLACES.filter((p) => adsDone[p.id]).length;
  const msaOff = debloatDisabled.includes('com.miui.msa.global');

  return (
    <div className="space-y-4">
      <Card className="p-4 flex items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-sm text-[var(--text)]">Ads & recommendations checklist</div>
          <div className="text-xs text-[var(--text-dim)] tabular-nums">{doneCount} of {ADS_WIZARD_PLACES.length} completed</div>
        </div>
        <OutlineButton
          className="!min-h-[38px] !px-3 !text-xs"
          onClick={() => toggleDebloatPkg('com.miui.msa.global', 'MSA (system ads)', !msaOff)}
        >
          {msaOff ? 'MSA marked off' : 'Mark MSA off'}
        </OutlineButton>
      </Card>
      <Card>
        {ADS_WIZARD_PLACES.map((p, idx) => (
          <div key={p.id}>
            {idx > 0 && <GroupDivider />}
            <label className="flex items-start gap-3 p-4 cursor-pointer hover:bg-[var(--card-high)]/50">
              <input
                type="checkbox"
                checked={Boolean(adsDone[p.id])}
                onChange={() => toggleAdsDone(p.id)}
                className="mt-1 accent-[var(--accent)] w-4 h-4 shrink-0"
              />
              <div>
                <div className={`text-sm font-medium ${adsDone[p.id] ? 'line-through text-[var(--text-faint)]' : 'text-[var(--text)]'}`}>{p.title}</div>
                <div className="text-xs text-[var(--text-dim)] mt-0.5 leading-relaxed">{p.steps}</div>
              </div>
            </label>
          </div>
        ))}
      </Card>
    </div>
  );
}

export function HiddenSettingsTool() {
  const { favSettings, toggleFavSetting } = useApp();
  const [query, setQuery] = useState('');
  const list = HIDDEN_SETTINGS_LIST.filter((s) => {
    const q = query.trim().toLowerCase();
    return !q || s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
  }).sort((a, b) => Number(favSettings.includes(b.id)) - Number(favSettings.includes(a.id)));

  return (
    <div className="space-y-4">
      <SearchInput value={query} onChange={setQuery} placeholder="Search hidden HyperOS settings" />
      <Card>
        {list.map((s, idx) => {
          const fav = favSettings.includes(s.id);
          return (
            <div key={s.id}>
              {idx > 0 && <GroupDivider />}
              <div className="p-4 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-[var(--text)]">{s.title}</span>
                    <StatusTag label={s.category} tone="muted" />
                  </div>
                  <p className="text-xs text-[var(--text-dim)] mt-1">{s.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFavSetting(s.id)}
                  className="p-2 cursor-pointer"
                  aria-label="Favorite setting"
                >
                  <Star className={`w-4 h-4 ${fav ? 'text-[var(--amber)] fill-current' : 'text-[var(--text-faint)]'}`} />
                </button>
              </div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}

export function HardwareTestsTool() {
  const { toast } = useApp();
  const [colorIdx, setColorIdx] = useState<number | null>(null);
  const [touched, setTouched] = useState<Record<number, boolean>>({});
  const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffffff', '#000000'];

  function playTone() {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      osc.frequency.value = 523.25;
      osc.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
      toast('Played 523 Hz speaker check tone.');
    } catch {
      toast('AudioContext blocked or unavailable.');
    }
  }

  function testVibrate() {
    if (navigator.vibrate?.(180)) {
      toast('Vibration pulse triggered.');
    } else {
      toast('Vibration API not supported on this device/browser.');
    }
  }

  return (
    <div className="space-y-4">
      {colorIdx !== null && (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center p-6 cursor-pointer"
          style={{ backgroundColor: colors[colorIdx] }}
          onClick={() => setColorIdx((i) => (i === null || i >= colors.length - 1 ? null : i + 1))}
        >
          <span className="px-4 py-2 rounded-full bg-black/60 text-white text-xs font-semibold">
            Tap to cycle dead-pixel screen ({colorIdx + 1}/{colors.length})
          </span>
        </div>
      )}

      <Card className="p-4 flex flex-wrap gap-2.5">
        <PrimaryButton onClick={() => setColorIdx(0)}>Screen colour test</PrimaryButton>
        <OutlineButton onClick={playTone} icon={<Volume2 className="w-4 h-4" />}>Speaker tone</OutlineButton>
        <OutlineButton onClick={testVibrate} icon={<Vibrate className="w-4 h-4" />}>Vibration test</OutlineButton>
      </Card>

      <SectionHeader title="Interactive touch grid" count={Object.keys(touched).length} />
      <Card className="p-4">
        <div className="grid grid-cols-6 gap-1.5">
          {Array.from({ length: 24 }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setTouched((p) => ({ ...p, [i]: true }))}
              className={`h-11 rounded-lg border transition-colors cursor-pointer ${
                touched[i] ? 'bg-[var(--green)] border-[var(--green)]' : 'bg-[var(--card-high)] border-[var(--stroke)]'
              }`}
              aria-label={`Touch cell ${i + 1}`}
            />
          ))}
        </div>
        <div className="mt-3 flex justify-end">
          <button type="button" onClick={() => setTouched({})} className="text-xs font-semibold text-[var(--accent)] cursor-pointer">
            Reset grid
          </button>
        </div>
      </Card>
    </div>
  );
}

export function HeatTestTool() {
  const [running, setRunning] = useState(false);
  const [bars, setBars] = useState<number[]>([]);
  const stopRef = useRef(false);

  async function runBench() {
    setRunning(true);
    setBars([]);
    stopRef.current = false;
    const samples: number[] = [];
    for (let s = 0; s < 10; s++) {
      if (stopRef.current) break;
      const start = performance.now();
      let acc = 0;
      while (performance.now() - start < 220) {
        acc += Math.sqrt(Math.random() * 99999);
      }
      const ops = Math.max(10, Math.round(acc / 15000));
      samples.push(ops);
      setBars([...samples]);
      await new Promise((r) => setTimeout(r, 80));
    }
    setRunning(false);
  }

  const maxVal = Math.max(1, ...bars);

  return (
    <div className="space-y-4">
      <Card className="p-5 space-y-3">
        <div className="flex items-center gap-2 font-semibold text-base text-[var(--text)]">
          <Flame className="w-5 h-5 text-[var(--amber)]" />
          Browser CPU throttle check
        </div>
        <p className="text-xs text-[var(--text-dim)]">
          Runs a short single-thread JS math stress loop to graph relative frame throughput over 10 intervals.
        </p>
        <div className="flex gap-2">
          <PrimaryButton disabled={running} onClick={runBench}>
            {running ? 'Running…' : 'Start 3s test'}
          </PrimaryButton>
          {running && (
            <OutlineButton onClick={() => { stopRef.current = true; }}>Stop</OutlineButton>
          )}
        </div>
      </Card>
      {bars.length > 0 && (
        <Card className="p-5">
          <div className="h-36 flex items-end gap-2">
            {bars.map((v, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full rounded-t-md bg-[var(--accent)] transition-all duration-200"
                  style={{ height: `${Math.max(12, Math.round((v / maxVal) * 110))}px` }}
                />
                <span className="text-[10px] text-[var(--text-faint)] tabular-nums">{i + 1}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

export function DeviceCheckTool() {
  const { device, debloatDisabled, adsDone } = useApp();
  const checks = [
    { label: 'Active device profile loaded', ok: Boolean(device.codename) },
    { label: 'System ads (MSA) reviewed', ok: debloatDisabled.includes('com.miui.msa.global') || Boolean(adsDone.msa) },
    { label: 'Storage headroom > 20 GB', ok: device.storageTotalGb - device.storageUsedGb > 20 },
    { label: 'Security patch recent (2026)', ok: device.securityPatch.startsWith('2026') },
  ];
  const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);
  return (
    <div className="space-y-4">
      <Card className="p-5 flex items-center gap-5">
        <ProgressRing fraction={score / 100} size={96} stroke={9}>
          <span className="text-xl font-display font-bold tabular-nums">{score}</span>
        </ProgressRing>
        <div>
          <div className="font-semibold text-base text-[var(--text)]">Device check score</div>
          <div className="text-xs text-[var(--text-dim)] mt-0.5">{device.name} · {device.build}</div>
        </div>
      </Card>
      <Card>
        {checks.map((c, i) => (
          <div key={c.label}>
            {i > 0 && <GroupDivider />}
            <div className="p-4 flex items-center justify-between gap-2">
              <span className="text-sm text-[var(--text)]">{c.label}</span>
              <StatusTag label={c.ok ? 'Pass' : 'Review'} tone={c.ok ? 'green' : 'amber'} />
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

export function BatteryTool() {
  const { device } = useApp();
  const [info, setInfo] = useState<{ level: number; charging: boolean } | null>(null);
  useEffect(() => {
    const nav = navigator as Navigator & { getBattery?: () => Promise<{ level: number; charging: boolean }> };
    nav.getBattery?.().then((b) => setInfo({ level: Math.round(b.level * 100), charging: b.charging })).catch(() => {});
  }, []);
  return (
    <Card className="p-5 space-y-2">
      <div className="flex items-center gap-2 font-semibold text-base text-[var(--text)]">
        <BatteryCharging className="w-5 h-5 text-[var(--green)]" />
        Battery status
      </div>
      <div className="text-sm text-[var(--text-dim)]">
        Rated capacity ({device.name}): <strong className="text-[var(--text)]">{device.batteryMah} mAh</strong>
      </div>
      <div className="text-xs text-[var(--text-faint)]">
        {info
          ? `Browser Battery API: ${info.level}% (${info.charging ? 'Charging' : 'On battery'})`
          : 'Live battery charge-cycle telemetry requires the Android app edition.'}
      </div>
    </Card>
  );
}

export function FileWorkshopTool() {
  const [leftText, setLeftText] = useState('ro.product.device=kunzite\nro.build.version=OS3.0.301.0');
  const [rightText, setRightText] = useState('ro.product.device=kunzite\nro.build.version=OS3.0.305.0');
  const leftLines = leftText.split('\n');
  const rightLines = rightText.split('\n');
  const maxLines = Math.max(leftLines.length, rightLines.length);

  return (
    <div className="space-y-4">
      <Card className="p-4 flex items-center gap-2 text-xs text-[var(--text-dim)]">
        <FolderOpen className="w-4 h-4 text-[var(--accent)]" />
        Dual-pane text / config diff comparator (MT Manager-style lightweight web view)
      </Card>
      <div className="grid sm:grid-cols-2 gap-3">
        <textarea
          value={leftText}
          onChange={(e) => setLeftText(e.target.value)}
          rows={5}
          className="w-full p-3 rounded-xl bg-[var(--card)] border border-[var(--stroke)] text-xs font-mono-data text-[var(--text)]"
        />
        <textarea
          value={rightText}
          onChange={(e) => setRightText(e.target.value)}
          rows={5}
          className="w-full p-3 rounded-xl bg-[var(--card)] border border-[var(--stroke)] text-xs font-mono-data text-[var(--text)]"
        />
      </div>
      <Card className="p-3 font-mono-data text-xs space-y-1 overflow-x-auto">
        {Array.from({ length: maxLines }).map((_, i) => {
          const same = leftLines[i] === rightLines[i];
          return (
            <div key={i} className={`px-2 py-1 rounded ${same ? 'text-[var(--text-dim)]' : 'bg-[var(--amber)]/15 text-[var(--amber)]'}`}>
              {i + 1}: {leftLines[i] ?? ''} {!same ? `  →  ${rightLines[i] ?? ''}` : ''}
            </div>
          );
        })}
      </Card>
    </div>
  );
}

export function NotificationFixerTool() {
  const steps = [
    'Open Security › Permissions › Autostart and enable your messaging/banking apps.',
    'Open App info › Battery saver › set to "No restrictions".',
    'Lock important apps in the Recents screen (press & hold › lock icon).',
    'Disable MIUI Optimization only if needed — keep it enabled for normal HyperOS updates.',
  ];
  return (
    <Card>
      {steps.map((s, i) => (
        <div key={i}>
          {i > 0 && <GroupDivider />}
          <div className="p-4 flex items-start gap-3 text-sm text-[var(--text)]">
            <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
            <span>{s}</span>
          </div>
        </div>
      ))}
    </Card>
  );
}

export function DialerTool() {
  return (
    <Card className="p-5 space-y-2 text-xs text-[var(--text-dim)] leading-relaxed">
      <div className="text-sm font-semibold text-[var(--text)]">Mi Dialer vs Google Dialer</div>
      <p>Global/EEA Xiaomi phones ship with Google Phone by default. Switching to Mi Dialer requires a region ROM with Mi Dialer built in (such as Indonesia/Taiwan/Russia on select models) — installing only the APK usually fails without system permissions.</p>
    </Card>
  );
}

export function AutoStartTool() {
  return (
    <Card className="p-5 space-y-2 text-xs text-[var(--text-dim)] leading-relaxed">
      <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-2"><Activity className="w-4 h-4 text-[var(--accent)]" /> Background autostart guide</div>
      <p>HyperOS aggressively suspends background services. Exempt chat apps, email clients, and watch companions inside Security › Autostart and Battery saver.</p>
    </Card>
  );
}

export function PermissionsTool() {
  const { openTool } = useApp();
  return (
    <Card className="p-5 space-y-3 text-xs text-[var(--text-dim)] leading-relaxed">
      <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-2"><Shield className="w-4 h-4 text-[var(--accent)]" /> Permission & tracker audit</div>
      <p>Use the built-in APK inspector to scan any local APK/DEX for sensitive permissions and analytics SDKs without uploading it.</p>
      <OutlineButton onClick={() => openTool('apk_inspector')}>Open APK inspector</OutlineButton>
    </Card>
  );
}

export function AppChangesTool() {
  return (
    <Card className="p-5 text-xs text-[var(--text-dim)] leading-relaxed">
      Version snapshots run automatically on the Android edition whenever installed system apps change. In the web app, use System APKs to compare latest Global/China versions.
    </Card>
  );
}

export function RollbackAppTool() {
  return (
    <Card className="p-5 text-xs text-[var(--text-dim)] leading-relaxed">
      To roll back a misbehaving system app on HyperOS: Settings › Apps › Manage apps › select the app › Uninstall updates. This restores the factory version safely without root.
    </Card>
  );
}

export function RecentsTool() {
  return (
    <Card className="p-5 text-xs text-[var(--text-dim)] leading-relaxed">
      HyperOS supports Vertical and Horizontal Recents layouts inside Settings › Home screen › Arrange items in Recents (supported System Launcher version required).
    </Card>
  );
}
