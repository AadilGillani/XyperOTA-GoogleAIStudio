import { useMemo, useState } from 'react';
import { Copy, Scale, Search, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { decodeBuildToPills, decodeModelToPills } from '../../lib/decoder';
import type { PhoneSpec } from '../../types/xyper';
import {
  Card,
  GroupDivider,
  InfoRow,
  Modal,
  OutlineButton,
  SearchInput,
  SectionHeader,
  SegmentedToggle,
  StatusTag,
  WarningBanner,
} from '../ui/Primitives';

export function PhonesLibraryTool() {
  const { data, toast } = useApp();
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'battery' | 'wired' | 'hz' | 'antutu'>('name');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);

  const phones = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = data.phones.filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.code ?? '').toLowerCase().includes(q) ||
        (p.chip ?? '').toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return (Number(b[sortBy] ?? 0)) - (Number(a[sortBy] ?? 0));
    });
  }, [data.phones, query, sortBy]);

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        toast('You can compare up to 3 phones at once.');
        return prev;
      }
      return [...prev, id];
    });
  }

  const comparedPhones: PhoneSpec[] = compareIds
    .map((id) => data.phones.find((p) => p.id === id))
    .filter((p): p is PhoneSpec => Boolean(p));

  return (
    <div className="space-y-4">
      <SearchInput value={query} onChange={setQuery} placeholder={`Search ${data.phones.length} Xiaomi, Redmi & POCO phones`} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="min-h-[38px] px-3 rounded-full bg-[var(--card)] border border-[var(--stroke)] text-xs font-semibold text-[var(--text)]"
        >
          <option value="name">Sort: Name</option>
          <option value="battery">Sort: Battery (mAh)</option>
          <option value="wired">Sort: Fast charge (W)</option>
          <option value="hz">Sort: Refresh rate (Hz)</option>
          <option value="antutu">Sort: AnTuTu score</option>
        </select>
        {compareIds.length > 0 && (
          <OutlineButton className="!min-h-[38px] !px-3.5 !text-xs" onClick={() => setShowCompare(true)} icon={<Scale className="w-3.5 h-3.5" />}>
            Compare ({compareIds.length}/3)
          </OutlineButton>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {phones.map((p) => {
          const picked = compareIds.includes(p.id);
          return (
            <Card key={p.id} className={`p-4 space-y-2 ${picked ? 'ring-2 ring-[var(--accent)]' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-[15px] text-[var(--text)]">{p.name}</div>
                  <div className="text-xs text-[var(--text-dim)]">{p.brand}{p.code ? ` · ${p.code}` : ''}{p.launch ? ` · ${p.launch}` : ''}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleCompare(p.id)}
                  className={`min-h-[32px] px-2.5 rounded-full text-[11px] font-semibold cursor-pointer shrink-0 ${
                    picked ? 'bg-[var(--accent)] text-white' : 'bg-[var(--card-high)] text-[var(--text-dim)] border border-[var(--stroke)]'
                  }`}
                >
                  {picked ? 'Picked' : 'Compare'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-[11px] text-[var(--text-dim)]">
                <div>Chip: <span className="text-[var(--text)]">{p.chip ?? '—'}</span></div>
                <div>Battery: <span className="text-[var(--text)] tabular-nums">{p.battery ? `${p.battery} mAh` : '—'}</span></div>
                <div>Display: <span className="text-[var(--text)] tabular-nums">{p.size ? `${p.size}"` : '—'} {p.hz ? `${p.hz}Hz` : ''}</span></div>
                <div>Charge: <span className="text-[var(--text)] tabular-nums">{p.wired ? `${p.wired}W` : '—'}{p.wireless ? ` / ${p.wireless}W` : ''}</span></div>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={showCompare} onClose={() => setShowCompare(false)} title="Compare phones">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[var(--stroke)]">
                <th className="text-start py-2 text-[var(--text-dim)]">Spec</th>
                {comparedPhones.map((p) => (
                  <th key={p.id} className="text-start py-2 px-2 text-[var(--text)]">{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--stroke)]/50">
              {(
                [
                  ['Chip', (p) => p.chip ?? '—'],
                  ['OS', (p) => p.os ?? '—'],
                  ['Battery', (p) => (p.battery ? `${p.battery} mAh` : '—')],
                  ['Wired', (p) => (p.wired ? `${p.wired}W` : '—')],
                  ['Wireless', (p) => (p.wireless ? `${p.wireless}W` : '—')],
                  ['Screen', (p) => `${p.size ?? '—'}" ${p.panel ?? ''} ${p.hz ?? ''}Hz`],
                  ['Main cam', (p) => p.main ?? '—'],
                  ['AnTuTu', (p) => (p.antutu ? p.antutu.toLocaleString() : '—')],
                  ['Upgrades', (p) => (p.upgrades ? `${p.upgrades} OS / ${p.security ?? '?'}y sec` : '—')],
                ] as Array<[string, (p: PhoneSpec) => string]>
              ).map(([label, fn]) => (
                <tr key={label}>
                  <td className="py-2 text-[var(--text-dim)]">{label}</td>
                  {comparedPhones.map((p) => (
                    <td key={p.id} className="py-2 px-2 text-[var(--text)]">{fn(p)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal>
    </div>
  );
}

export function UpcomingPhonesTool() {
  const { data } = useApp();
  const upcoming = data.deviceCodes?.upcoming_devices ?? [];
  const cancelled = data.deviceCodes?.cancelled_or_paused ?? [];
  const rumours = data.deviceCodes?.rumours_without_identifiers ?? [];

  return (
    <div className="space-y-4">
      <SectionHeader title="Upcoming devices" count={upcoming.length} />
      <Card>
        {upcoming.map((u, idx) => (
          <div key={u.id}>
            {idx > 0 && <GroupDivider />}
            <div className="p-4 space-y-1">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-semibold text-sm text-[var(--text)]">{u.name}</span>
                <StatusTag label={u.confidence || 'Pending'} tone="blue" />
              </div>
              <div className="text-xs font-mono-data text-[var(--text-dim)]">
                {u.codename ? `codename: ${u.codename}` : 'codename TBA'}
                {u.device_code ? ` · code: ${u.device_code}` : ''}
                {u.expected_window ? ` · ${u.expected_window}` : ''}
              </div>
              {u.notes && <p className="text-xs text-[var(--text-dim)] leading-relaxed">{u.notes}</p>}
            </div>
          </div>
        ))}
      </Card>

      {cancelled.length > 0 && (
        <>
          <SectionHeader title="Cancelled or paused" count={cancelled.length} />
          <Card>
            {cancelled.map((c, idx) => (
              <div key={c.id}>
                {idx > 0 && <GroupDivider />}
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[var(--text)]">{c.name}</span>
                    <StatusTag label={c.status} tone="amber" />
                  </div>
                  <p className="text-xs text-[var(--text-dim)] mt-1">{c.notes}</p>
                </div>
              </div>
            ))}
          </Card>
        </>
      )}

      {rumours.length > 0 && (
        <>
          <SectionHeader title="Rumours without identifiers" count={rumours.length} />
          <Card>
            {rumours.map((r, idx) => (
              <div key={idx}>
                {idx > 0 && <GroupDivider />}
                <div className="p-4 flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--text)]">{r.what}</span>
                  <span className="text-[11px] text-[var(--text-faint)] shrink-0">{r.when || r.confidence || ''}</span>
                </div>
              </div>
            ))}
          </Card>
        </>
      )}
    </div>
  );
}

export function DecoderTool() {
  const { data, device } = useApp();
  const [input, setInput] = useState(device.build);
  const [tip, setTip] = useState<string | null>(null);

  const pills = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) return null;
    const fromBuild = decodeBuildToPills(trimmed, data.decoder, data.codesMap);
    if (fromBuild) return fromBuild;
    return decodeModelToPills(trimmed, data.decoder);
  }, [input, data.decoder, data.codesMap]);

  const samples = [
    device.build,
    device.model,
    'OS2.0.104.0.WNNMIXM',
    'OS3.0.12.0.WOAMIXM.C01',
    '25010PN30G',
    'A402XM',
  ];

  const pillColors = ['#2f7bff', '#14a9e0', '#6366f1', '#22b573', '#8b5cf6', '#f5a700'];

  return (
    <div className="space-y-4">
      <Card className="p-5 space-y-3">
        <div className="flex items-center gap-2 font-display font-semibold text-base text-[var(--text)]">
          <Sparkles className="w-5 h-5 text-[var(--accent)]" />
          Model & Build Decoder
        </div>
        <SearchInput value={input} onChange={(v) => { setInput(v); setTip(null); }} placeholder="Paste HyperOS build (OS3.0...) or model (2407FPN8EG)" />
        <div className="flex flex-wrap gap-1.5">
          {samples.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => { setInput(s); setTip(null); }}
              className="px-2.5 py-1 rounded-full text-[11px] font-mono-data bg-[var(--card-high)] border border-[var(--stroke)] text-[var(--text-dim)] hover:text-[var(--text)] cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>
      </Card>

      {pills ? (
        <Card className="p-5 space-y-3">
          <div className="text-xs text-[var(--text-dim)]">Tap any segment to read its explanation:</div>
          <div className="flex flex-wrap gap-2">
            {pills.map((pill, idx) => {
              const col = pillColors[pill.kind % pillColors.length];
              return (
                <button
                  key={`${pill.token}-${idx}`}
                  type="button"
                  onClick={() => setTip(`${pill.token} — ${pill.label}: ${pill.tip}`)}
                  className="px-3 py-2 rounded-2xl border text-start cursor-pointer transition-transform active:scale-95"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${col} 14%, transparent)`,
                    borderColor: `color-mix(in srgb, ${col} 42%, transparent)`,
                  }}
                >
                  <div className="font-mono-data text-sm font-bold" style={{ color: col }}>{pill.token}</div>
                  <div className="text-[11px] text-[var(--text)] mt-0.5">{pill.label}</div>
                </button>
              );
            })}
          </div>
          {tip && (
            <div className="rounded-xl bg-[var(--card-high)] p-3.5 text-xs text-[var(--text-dim)] leading-relaxed">
              {tip}
            </div>
          )}
        </Card>
      ) : (
        <Card className="p-5 text-sm text-[var(--text-dim)]">
          Enter a valid HyperOS/MIUI build string or Xiaomi model number (including JP SoftBank/au models).
        </Card>
      )}
    </div>
  );
}

export function DeviceCodesTool() {
  const { data, device } = useApp();
  const [letter, setLetter] = useState('A');
  const [selected, setSelected] = useState<string | null>(null);

  const activeCode = device.build.split('.')[4]?.slice(1, 3) ?? '';
  const allLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  const rows = useMemo(() => {
    const out = [];
    for (const ch of allLetters) {
      const code = `${letter}${ch}`;
      out.push({ code, entry: data.codesMap.get(code) });
    }
    return out;
  }, [letter, data.codesMap]);

  const picked = selected ? data.codesMap.get(selected) : null;

  return (
    <div className="space-y-4">
      <Card className="p-4 text-xs text-[var(--text-dim)] leading-relaxed">
        All 676 two-letter Xiaomi device codes (AA–ZZ) from <span className="font-mono-data">device_codes.json</span>. Active phone code: <strong className="text-[var(--accent)] font-mono-data">{activeCode || '—'}</strong>.
      </Card>

      <div className="overflow-x-auto no-scrollbar pb-1">
        <div className="inline-flex gap-1 min-w-max">
          {allLetters.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => { setLetter(l); setSelected(null); }}
              className={`w-9 h-9 rounded-full text-xs font-mono-data font-bold cursor-pointer ${
                letter === l ? 'bg-[var(--accent)] text-white' : 'bg-[var(--card)] border border-[var(--stroke)] text-[var(--text-dim)]'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
        {rows.map(({ code, entry }) => {
          const isActive = code === activeCode;
          const isUsed = Boolean(entry?.used);
          const isReused = Boolean(entry?.reused);
          const hasUpcoming = Boolean(entry?.upcoming?.length);
          return (
            <button
              key={code}
              type="button"
              onClick={() => setSelected(code)}
              className={`p-2.5 rounded-2xl border text-center cursor-pointer transition-colors ${
                isActive
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : isReused
                    ? 'bg-[var(--amber)]/15 border-[var(--amber)]/40 text-[var(--text)]'
                    : hasUpcoming
                      ? 'bg-[var(--accent)]/15 border-[var(--accent)]/40 text-[var(--text)]'
                      : isUsed
                        ? 'bg-[var(--card)] border-[var(--stroke)] text-[var(--text)]'
                        : 'bg-[var(--card)]/40 border-[var(--stroke)]/40 text-[var(--text-faint)]'
              }`}
            >
              <div className="font-mono-data font-bold text-sm">{code}</div>
              <div className="text-[10px] truncate mt-0.5 opacity-80">
                {entry?.codenames?.[0] || (isUsed ? 'Used' : 'Free')}
              </div>
            </button>
          );
        })}
      </div>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={`Device code: ${selected ?? ''}`}>
        {picked ? (
          <div className="space-y-2 text-xs text-[var(--text-dim)]">
            <div><strong className="text-[var(--text)]">Status:</strong> {picked.status}</div>
            {picked.devices?.length ? <div><strong className="text-[var(--text)]">Devices:</strong> {picked.devices.join(', ')}</div> : null}
            {picked.codenames?.length ? <div><strong className="text-[var(--text)]">Codenames:</strong> {picked.codenames.join(', ')}</div> : null}
            {picked.upcoming?.length ? <div><strong className="text-[var(--text)]">Upcoming:</strong> {picked.upcoming.join(', ')}</div> : null}
            {picked.notes && <p className="leading-relaxed pt-1">{picked.notes}</p>}
          </div>
        ) : (
          <p className="text-xs text-[var(--text-dim)]">No public assignment recorded for this code in device_codes.json.</p>
        )}
      </Modal>
    </div>
  );
}

export function CodenameExplorerTool() {
  const { data } = useApp();
  const [query, setQuery] = useState('');
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Array.from(data.codesMap.values())
      .filter((e) => e.codenames && e.codenames.length > 0)
      .filter((e) => !q || e.codenames!.some((c) => c.toLowerCase().includes(q)) || e.devices?.some((d) => d.toLowerCase().includes(q)))
      .slice(0, 80);
  }, [data.codesMap, query]);

  return (
    <div className="space-y-4">
      <SearchInput value={query} onChange={setQuery} placeholder="Search codename (e.g. rothko, kunzite, dada)" />
      <Card>
        {list.map((e, i) => (
          <div key={e.code}>
            {i > 0 && <GroupDivider />}
            <div className="p-3.5 flex items-center gap-3">
              <Search className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="font-mono-data text-sm font-semibold text-[var(--text)]">{e.codenames?.join(', ')}</div>
                <div className="text-xs text-[var(--text-dim)] truncate">{e.devices?.join(', ') || e.status}</div>
              </div>
              <StatusTag label={e.code} tone="muted" />
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

export function SecretCodesTool() {
  const { data, copyText } = useApp();
  const groups = data.secretCodes?.groups ?? [];
  return (
    <div className="space-y-4">
      <WarningBanner
        tone="amber"
        title="Use factory codes carefully"
        body="Some dialer codes open hardware diagnostics or reset tools. Copy and paste into your phone dialer only when you know what a code does."
      />
      {groups.map((g) => (
        <div key={g.id}>
          <SectionHeader title={g.title} count={g.codes.length} />
          <Card>
            {g.codes.map((c, idx) => (
              <div key={c.code}>
                {idx > 0 && <GroupDivider />}
                <div className="p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono-data font-bold text-sm text-[var(--accent)]">{c.code}</span>
                      {c.danger && <StatusTag label="Caution" tone="red" />}
                    </div>
                    <div className="text-sm font-medium text-[var(--text)] mt-0.5">{c.what}</div>
                    {c.warning && <div className="text-xs text-[var(--amber)] mt-1">{c.warning}</div>}
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(c.code, `Copied ${c.code}`)}
                    className="p-2 rounded-xl bg-[var(--card-high)] text-[var(--text-dim)] hover:text-[var(--text)] cursor-pointer shrink-0"
                    aria-label="Copy dialer code"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </Card>
        </div>
      ))}
    </div>
  );
}

export function EolListTool() {
  const { device } = useApp();
  const entries = [
    { name: 'Xiaomi 15 Ultra (xuanyuan)', window: 'Security updates through ~2031', status: 'Active' },
    { name: 'Xiaomi 15 (dada)', window: 'Security updates through ~2030', status: 'Active' },
    { name: 'Redmi Note 15 5G (kunzite)', window: 'Security updates through ~2030', status: 'Active' },
    { name: 'Xiaomi 14T Pro (rothko)', window: 'Security updates through ~2029', status: 'Active' },
    { name: 'Xiaomi 13T Pro (corot)', window: 'Security updates through ~2028', status: 'Active' },
    { name: 'Older MIUI 13/14 legacy models', window: 'Check Xiaomi Security Center official EOL list', status: 'Verify' },
  ];
  return (
    <div className="space-y-4">
      <Card className="p-4 text-xs text-[var(--text-dim)] leading-relaxed">
        Your active profile ({device.name}) has an estimated EOL window of <strong className="text-[var(--text)]">{device.eolDate}</strong>.
      </Card>
      <Card>
        {entries.map((e, i) => (
          <div key={e.name}>
            {i > 0 && <GroupDivider />}
            <div className="p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-[var(--text)]">{e.name}</div>
                <div className="text-xs text-[var(--text-dim)]">{e.window}</div>
              </div>
              <StatusTag label={e.status} tone={e.status === 'Active' ? 'green' : 'muted'} />
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

export function GcamFinderTool() {
  const { device } = useApp();
  const [chip, setChip] = useState<'snapdragon' | 'dimensity'>('snapdragon');
  return (
    <div className="space-y-4">
      <SegmentedToggle
        value={chip}
        onChange={setChip}
        options={[
          { value: 'snapdragon', label: 'Snapdragon' },
          { value: 'dimensity', label: 'MediaTek Dimensity' },
        ]}
      />
      <Card className="p-5 space-y-2 text-xs text-[var(--text-dim)] leading-relaxed">
        <div className="text-sm font-semibold text-[var(--text)]">GCam notes for {device.name}</div>
        {chip === 'snapdragon' ? (
          <p>Snapdragon devices generally have broader Camera2 RAW and XML config compatibility. Prefer trusted builders (BSG, AGC, Shamim) and match your exact sensor profile.</p>
        ) : (
          <p>Dimensity phones often work best with BSG MGC builds configured for MediaTek color science and auxiliary lens IDs.</p>
        )}
        <p className="text-[var(--text-faint)]">XyperOTA does not host third-party GCam APKs or unverified mirror links.</p>
      </Card>
    </div>
  );
}

export function SpecsTool() {
  const { device } = useApp();
  return (
    <Card>
      <div className="p-4 flex items-center gap-3 border-b border-[var(--stroke)]/60">
        <Smartphone className="w-6 h-6 text-[var(--accent)]" />
        <div>
          <div className="font-semibold text-[15px] text-[var(--text)]">{device.name}</div>
          <div className="text-xs text-[var(--text-dim)]">{device.brand} · {device.codename}</div>
        </div>
      </div>
      <InfoRow label="Model" value={device.model} mono />
      <GroupDivider />
      <InfoRow label="HyperOS Build" value={device.build} mono />
      <GroupDivider />
      <InfoRow label="Android" value={`${device.android} (SDK ${device.sdk})`} />
      <GroupDivider />
      <InfoRow label="Security Patch" value={device.securityPatch} />
      <GroupDivider />
      <InfoRow label="RAM / Storage" value={`${device.ramGb} GB / ${device.storageTotalGb} GB`} />
      <GroupDivider />
      <InfoRow label="Battery" value={`${device.batteryMah} mAh`} />
    </Card>
  );
}

export function SupportTool() {
  const { device } = useApp();
  return (
    <div className="space-y-4">
      <Card className="p-5 flex items-start gap-3">
        <ShieldCheck className="w-6 h-6 text-[var(--green)] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-semibold text-base text-[var(--text)]">Support & AER status</div>
          <div className="text-xs text-[var(--text-dim)] leading-relaxed">
            {device.name} ({device.codename}) — estimated end-of-support window: <strong className="text-[var(--text)]">{device.eolDate}</strong>.
          </div>
          <div className="pt-1">
            <StatusTag label={device.isAer ? 'Android Enterprise Recommended' : 'Standard support'} tone={device.isAer ? 'green' : 'muted'} />
          </div>
        </div>
      </Card>
    </div>
  );
}
