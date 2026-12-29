import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Download,
  FileCode2,
  FolderOpen,
  Gauge,
  Image as ImageIcon,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Wifi,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { hashFileMd5AndSha256 } from '../../lib/hashFile';
import {
  Card,
  GroupDivider,
  InfoRow,
  OutlineButton,
  PrimaryButton,
  SectionHeader,
  SegmentedToggle,
  StatusTag,
  WarningBanner,
} from '../ui/Primitives';

/* -------------------- N. File Manager Pro (131–140) -------------------- */

interface PaneFile {
  id: string;
  name: string;
  size: number;
  type: string;
  lastModified: number;
}

export function FileManagerProTool() {
  const { toast } = useApp();
  const [sub, setSub] = useState<'dual' | 'checksum' | 'editor' | 'trash'>('dual');

  // N131: Dual pane workspace
  const [paneA, setPaneA] = useState<PaneFile[]>([]);
  const [paneB, setPaneB] = useState<PaneFile[]>([]);
  const [trash, setTrash] = useState<PaneFile[]>([]);
  const refA = useRef<HTMLInputElement>(null);
  const refB = useRef<HTMLInputElement>(null);

  // N133: Checksum lab
  const [hashRes, setHashRes] = useState<{ name: string; md5: string; sha256: string; size: number } | null>(null);
  const [expectedHash, setExpectedHash] = useState('');
  const hashRef = useRef<HTMLInputElement>(null);

  // N138: Code / Text Editor Pro
  const [editorText, setEditorText] = useState('# XyperOTA scratch config\nro.product.brand=Xiaomi\n');
  const [findTerm, setFindTerm] = useState('');
  const [replaceTerm, setReplaceTerm] = useState('');

  const addFiles = (target: 'A' | 'B') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []).map((f) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: f.name,
      size: f.size,
      type: f.type || f.name.split('.').pop() || 'file',
      lastModified: f.lastModified,
    }));
    if (target === 'A') setPaneA((p) => [...picked, ...p]);
    else setPaneB((p) => [...picked, ...p]);
    e.target.value = '';
  };

  const totalBytes = useMemo(
    () => [...paneA, ...paneB].reduce((acc, f) => acc + f.size, 0),
    [paneA, paneB],
  );

  const handleChecksum = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const h = await hashFileMd5AndSha256(f);
    setHashRes({ name: f.name, md5: h.md5, sha256: h.sha256, size: f.size });
    e.target.value = '';
  };

  const expectedNorm = expectedHash.trim().toLowerCase();
  const hashMatch =
    hashRes && expectedNorm
      ? hashRes.md5.toLowerCase() === expectedNorm || hashRes.sha256.toLowerCase() === expectedNorm
      : null;

  const downloadEditor = () => {
    const blob = new Blob([editorText], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'xyperota-edited.txt';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const runRegexReplace = () => {
    if (!findTerm) return;
    try {
      const re = new RegExp(findTerm, 'g');
      setEditorText((prev) => prev.replace(re, replaceTerm));
      toast('Applied regex replace.');
    } catch {
      toast('Invalid regex pattern.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto no-scrollbar pb-1">
        <SegmentedToggle
          value={sub}
          onChange={setSub}
          options={[
            { value: 'dual', label: 'Dual Pane' },
            { value: 'checksum', label: 'Checksum Lab' },
            { value: 'editor', label: 'Code Editor' },
            { value: 'trash', label: `Trash (${trash.length})` },
          ]}
        />
      </div>

      {sub === 'dual' && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <Card className="p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[var(--text)] flex items-center gap-1.5">
                  <FolderOpen className="w-4 h-4 text-[var(--accent)]" /> Pane A ({paneA.length})
                </span>
                <input ref={refA} type="file" multiple className="hidden" onChange={addFiles('A')} />
                <OutlineButton className="!min-h-[32px] !px-3 !text-xs" onClick={() => refA.current?.click()}>Add</OutlineButton>
              </div>
              {paneA.length === 0 ? (
                <div className="text-xs text-[var(--text-faint)] py-4 text-center">No files added.</div>
              ) : (
                paneA.map((f) => (
                  <div key={f.id} className="flex items-center justify-between gap-2 text-xs bg-[var(--card-high)] rounded-lg px-2.5 py-2">
                    <div className="min-w-0">
                      <div className="truncate text-[var(--text)]">{f.name}</div>
                      <div className="text-[10px] font-mono-data text-[var(--text-faint)]">{(f.size / 1024).toFixed(1)} KB</div>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <button type="button" onClick={() => { setPaneA((p) => p.filter((x) => x.id !== f.id)); setPaneB((p) => [f, ...p]); }} className="text-[var(--accent)] cursor-pointer">→B</button>
                      <button type="button" onClick={() => { setPaneA((p) => p.filter((x) => x.id !== f.id)); setTrash((t) => [f, ...t]); }} className="text-[var(--red)] cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                ))
              )}
            </Card>

            <Card className="p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[var(--text)] flex items-center gap-1.5">
                  <FolderOpen className="w-4 h-4 text-[var(--accent)]" /> Pane B ({paneB.length})
                </span>
                <input ref={refB} type="file" multiple className="hidden" onChange={addFiles('B')} />
                <OutlineButton className="!min-h-[32px] !px-3 !text-xs" onClick={() => refB.current?.click()}>Add</OutlineButton>
              </div>
              {paneB.length === 0 ? (
                <div className="text-xs text-[var(--text-faint)] py-4 text-center">No files added.</div>
              ) : (
                paneB.map((f) => (
                  <div key={f.id} className="flex items-center justify-between gap-2 text-xs bg-[var(--card-high)] rounded-lg px-2.5 py-2">
                    <div className="min-w-0">
                      <div className="truncate text-[var(--text)]">{f.name}</div>
                      <div className="text-[10px] font-mono-data text-[var(--text-faint)]">{(f.size / 1024).toFixed(1)} KB</div>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <button type="button" onClick={() => { setPaneB((p) => p.filter((x) => x.id !== f.id)); setPaneA((p) => [f, ...p]); }} className="text-[var(--accent)] cursor-pointer">←A</button>
                      <button type="button" onClick={() => { setPaneB((p) => p.filter((x) => x.id !== f.id)); setTrash((t) => [f, ...t]); }} className="text-[var(--red)] cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                ))
              )}
            </Card>
          </div>

          {totalBytes > 0 && (
            <Card className="p-4 space-y-2">
              <div className="text-xs font-semibold text-[var(--text)]">Workspace storage bar (N134) — {(totalBytes / 1024).toFixed(1)} KB total</div>
              <div className="h-3 rounded-full overflow-hidden flex bg-[var(--card-high)]">
                {[...paneA, ...paneB].map((f, idx) => (
                  <div
                    key={f.id}
                    title={`${f.name}: ${(f.size / 1024).toFixed(1)} KB`}
                    style={{
                      width: `${Math.max(2, (f.size / totalBytes) * 100)}%`,
                      backgroundColor: ['#2f7bff', '#14a9e0', '#22b573', '#f5a700', '#6366f1'][idx % 5],
                    }}
                  />
                ))}
              </div>
            </Card>
          )}

          <WarningBanner
            tone="blue"
            title="Web vs Native Android"
            body="SMB/FTP/SFTP/WebDAV, QR LAN transfer, and full filesystem browsing require native Android socket/storage APIs in the APK edition."
          />
        </div>
      )}

      {sub === 'checksum' && (
        <Card className="p-4 space-y-3">
          <div className="text-sm font-semibold text-[var(--text)]">Checksum Lab — MD5 & SHA-256 (N133)</div>
          <input ref={hashRef} type="file" className="hidden" onChange={handleChecksum} />
          <PrimaryButton onClick={() => hashRef.current?.click()}>Select file to hash locally</PrimaryButton>
          <input
            type="text"
            value={expectedHash}
            onChange={(e) => setExpectedHash(e.target.value)}
            placeholder="Paste expected MD5 or SHA-256 to verify…"
            className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-xs font-mono-data text-[var(--text)]"
          />
          {hashRes && (
            <Card className="border border-[var(--stroke)]">
              <InfoRow label="File" value={hashRes.name} mono />
              <GroupDivider />
              <InfoRow label="MD5" value={hashRes.md5} mono />
              <GroupDivider />
              <InfoRow label="SHA-256" value={hashRes.sha256} mono />
            </Card>
          )}
          {hashMatch !== null && (
            <StatusTag label={hashMatch ? 'CHECKSUM MATCH' : 'CHECKSUM MISMATCH'} tone={hashMatch ? 'green' : 'red'} />
          )}
        </Card>
      )}

      {sub === 'editor' && (
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[var(--text)] flex items-center gap-1.5">
              <FileCode2 className="w-4 h-4 text-[var(--accent)]" /> Code / Text Editor (N138)
            </span>
            <span className="text-[11px] font-mono-data text-[var(--text-faint)]">
              {editorText.split('\n').length} lines · {editorText.length} chars
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input value={findTerm} onChange={(e) => setFindTerm(e.target.value)} placeholder="Regex find" className="min-h-[38px] px-2.5 rounded-lg bg-[var(--card-high)] border border-[var(--stroke)] text-xs font-mono-data text-[var(--text)]" />
            <input value={replaceTerm} onChange={(e) => setReplaceTerm(e.target.value)} placeholder="Replace" className="min-h-[38px] px-2.5 rounded-lg bg-[var(--card-high)] border border-[var(--stroke)] text-xs font-mono-data text-[var(--text)]" />
            <OutlineButton className="!min-h-[38px] !text-xs" onClick={runRegexReplace}>Replace</OutlineButton>
          </div>
          <textarea
            value={editorText}
            onChange={(e) => setEditorText(e.target.value)}
            rows={10}
            className="w-full p-3 rounded-xl bg-[#04060d] border border-[var(--stroke)] text-xs font-mono-data text-sky-200 leading-relaxed"
          />
          <PrimaryButton onClick={downloadEditor} icon={<Download className="w-4 h-4" />}>Download file</PrimaryButton>
        </Card>
      )}

      {sub === 'trash' && (
        <Card className="p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[var(--text)]">Recycle bin (N139)</span>
            {trash.length > 0 && <OutlineButton className="!min-h-[32px] !px-3 !text-xs" onClick={() => setTrash([])}>Empty</OutlineButton>}
          </div>
          {trash.length === 0 ? (
            <div className="text-xs text-[var(--text-dim)] py-4 text-center">Trash is empty.</div>
          ) : (
            trash.map((f) => (
              <div key={f.id} className="flex items-center justify-between text-xs bg-[var(--card-high)] rounded-lg px-3 py-2">
                <span className="truncate text-[var(--text)]">{f.name}</span>
                <button
                  type="button"
                  onClick={() => { setTrash((t) => t.filter((x) => x.id !== f.id)); setPaneA((p) => [f, ...p]); }}
                  className="text-[var(--accent)] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Restore
                </button>
              </div>
            ))
          )}
        </Card>
      )}
    </div>
  );
}

/* -------------------- O. Privacy & Security Pro (143–150) -------------------- */

const AUDIT_CHECKS = [
  'Security patch within last 90 days',
  'Strong screen lock (PIN / password + biometric)',
  'Find Device / Find My Device enabled',
  'Google Play Protect active',
  'Unknown-app install permissions reviewed',
  '2FA enabled on Mi Account & Google Account',
];

export function PrivacySecurityProTool() {
  const { toast } = useApp();
  const [sub, setSub] = useState<'exif' | 'link' | 'audit' | 'clip'>('exif');

  // O144: Real Canvas EXIF stripper
  const [exifInfo, setExifInfo] = useState<{ name: string; origBytes: number; cleanBytes: number; cleanUrl: string } | null>(null);
  const exifRef = useRef<HTMLInputElement>(null);

  // O143: Link safety checker
  const [urlInput, setUrlInput] = useState('');
  const urlReport = useMemo(() => {
    const val = urlInput.trim();
    if (!val) return null;
    try {
      const u = new URL(val);
      const flags: string[] = [];
      if (u.protocol !== 'https:') flags.push('Not HTTPS — connection is unencrypted.');
      if (/xn--/i.test(u.hostname)) flags.push('Contains punycode — check for lookalike domain.');
      if (/\.(zip|mov|click|top)$/i.test(u.hostname)) flags.push('Uses high-risk / frequently abused TLD.');
      if (u.hostname.endsWith('xyperota.app')) flags.push('Official XyperOTA domain.');
      return { host: u.hostname, flags, safe: flags.every((f) => f.startsWith('Official')) && u.protocol === 'https:' };
    } catch {
      return { host: val, flags: ['Invalid URL format.'], safe: false };
    }
  }, [urlInput]);

  // O149: Security audit report card
  const [checked, setChecked] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('xyper:secAudit') || '[]'); } catch { return []; }
  });
  const scorePct = Math.round((checked.length / AUDIT_CHECKS.length) * 100);
  const grade = scorePct >= 90 ? 'A' : scorePct >= 70 ? 'B' : scorePct >= 50 ? 'C' : 'D';

  // O145: Expiring scratchpad
  const [secretPad, setSecretPad] = useState('');
  const [timerSec, setTimerSec] = useState<number | null>(null);

  useEffect(() => {
    if (timerSec === null) return;
    if (timerSec <= 0) {
      setSecretPad('');
      setTimerSec(null);
      toast('Scratchpad cleared automatically.');
      return;
    }
    const id = window.setTimeout(() => setTimerSec((s) => (s === null ? null : s - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [timerSec, toast]);

  const handleExifClean = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((blob) => {
          if (!blob) return;
          if (exifInfo?.cleanUrl) URL.revokeObjectURL(exifInfo.cleanUrl);
          setExifInfo({
            name: `clean-${file.name.replace(/\.[^.]+$/, '')}.jpg`,
            origBytes: file.size,
            cleanBytes: blob.size,
            cleanUrl: URL.createObjectURL(blob),
          });
        }, 'image/jpeg', 0.94);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto no-scrollbar pb-1">
        <SegmentedToggle
          value={sub}
          onChange={setSub}
          options={[
            { value: 'exif', label: 'EXIF Cleaner' },
            { value: 'link', label: 'Link Check' },
            { value: 'audit', label: 'Security Grade' },
            { value: 'clip', label: 'Scratchpad' },
          ]}
        />
      </div>

      {sub === 'exif' && (
        <Card className="p-4 space-y-3">
          <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[var(--accent)]" />
            Photo Privacy EXIF Cleaner (O144)
          </div>
          <p className="text-xs text-[var(--text-dim)] leading-relaxed">
            Re-encodes your photo locally through Canvas to strip GPS coordinates, camera model, and EXIF metadata before sharing. Nothing is uploaded.
          </p>
          <input ref={exifRef} type="file" accept="image/*" className="hidden" onChange={handleExifClean} />
          <PrimaryButton onClick={() => exifRef.current?.click()}>Pick photo & strip EXIF</PrimaryButton>
          {exifInfo && (
            <div className="space-y-2.5 pt-2 border-t border-[var(--stroke)]/60">
              <div className="text-xs text-[var(--text)]">
                Original: {(exifInfo.origBytes / 1024).toFixed(1)} KB → Clean: {(exifInfo.cleanBytes / 1024).toFixed(1)} KB
              </div>
              <a
                href={exifInfo.cleanUrl}
                download={exifInfo.name}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--green)] text-white text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" /> Download metadata-free copy
              </a>
            </div>
          )}
        </Card>
      )}

      {sub === 'link' && (
        <Card className="p-4 space-y-3">
          <div className="text-sm font-semibold text-[var(--text)]">Link Safety Heuristic Check (O143)</div>
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://..."
            className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-xs font-mono-data text-[var(--text)]"
          />
          {urlReport && (
            <div className="space-y-2 text-xs">
              <StatusTag label={urlReport.safe ? 'NO HEURISTIC WARNINGS' : 'REVIEW CAREFULLY'} tone={urlReport.safe ? 'green' : 'amber'} />
              <div className="font-mono-data text-[var(--text-dim)]">{urlReport.host}</div>
              {urlReport.flags.map((f, i) => <div key={i} className="text-[var(--text-dim)]">• {f}</div>)}
            </div>
          )}
        </Card>
      )}

      {sub === 'audit' && (
        <div className="space-y-3">
          <Card className="p-5 flex items-center justify-between">
            <div>
              <div className="text-xs text-[var(--text-dim)]">Security Audit Grade (O149)</div>
              <div className="text-2xl font-display font-bold text-[var(--text)]">{scorePct}% complete</div>
            </div>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-display font-extrabold text-white bg-[var(--accent)]">
              {grade}
            </div>
          </Card>
          <Card>
            {AUDIT_CHECKS.map((item, i) => {
              const on = checked.includes(item);
              return (
                <div key={item}>
                  {i > 0 && <GroupDivider />}
                  <button
                    type="button"
                    onClick={() => {
                      const next = on ? checked.filter((x) => x !== item) : [...checked, item];
                      setChecked(next);
                      localStorage.setItem('xyper:secAudit', JSON.stringify(next));
                    }}
                    className="w-full p-4 flex items-center gap-3 text-start cursor-pointer"
                  >
                    <ShieldCheck className={`w-5 h-5 shrink-0 ${on ? 'text-[var(--green)]' : 'text-[var(--text-faint)]'}`} />
                    <span className="text-sm text-[var(--text)]">{item}</span>
                  </button>
                </div>
              );
            })}
          </Card>
        </div>
      )}

      {sub === 'clip' && (
        <Card className="p-4 space-y-3">
          <div className="text-sm font-semibold text-[var(--text)]">Auto-Expiring Scratchpad (O145)</div>
          <p className="text-xs text-[var(--text-dim)]">Temporary local pad that clears automatically after 60 seconds. Never reads your system clipboard silently.</p>
          <textarea
            value={secretPad}
            onChange={(e) => setSecretPad(e.target.value)}
            rows={4}
            placeholder="Temporary note…"
            className="w-full p-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-xs text-[var(--text)]"
          />
          <div className="flex gap-2">
            <PrimaryButton onClick={() => setTimerSec(60)}>
              {timerSec !== null ? `Clears in ${timerSec}s` : 'Start 60s auto-clear'}
            </PrimaryButton>
            <OutlineButton onClick={() => { setSecretPad(''); setTimerSec(null); }}>Clear now</OutlineButton>
          </div>
        </Card>
      )}
    </div>
  );
}

/* -------------------- P. Performance & Gaming Pro (151–160) -------------------- */

const FREEZE_PROFILES: Record<string, string[]> = {
  Safe: ['com.miui.analytics', 'com.miui.msa.global', 'com.facebook.appmanager'],
  Moderate: ['com.miui.analytics', 'com.miui.msa.global', 'com.facebook.appmanager', 'com.miui.daemon', 'com.xiaomi.glgm'],
  Aggressive: ['com.miui.analytics', 'com.miui.msa.global', 'com.facebook.appmanager', 'com.miui.daemon', 'com.xiaomi.glgm', 'com.miui.yellowpage', 'com.miui.bugreport'],
};

export function PerformanceGamingProTool() {
  const { toast } = useApp();
  const [sub, setSub] = useState<'fps' | 'ping' | 'bench' | 'freeze'>('fps');

  // P151: Real requestAnimationFrame FPS meter
  const [running, setRunning] = useState(false);
  const [fps, setFps] = useState(0);
  const [jankCount, setJankCount] = useState(0);
  const [frameSamples, setFrameSamples] = useState<number[]>([]);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    let count = 0;
    let acc = 0;
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      acc += dt;
      count++;
      if (dt > 24) setJankCount((j) => j + 1);
      setFrameSamples((prev) => [...prev.slice(-39), Math.round(dt * 10) / 10]);
      if (acc >= 500) {
        setFps(Math.round((count * 1000) / acc));
        acc = 0;
        count = 0;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  // P157: Real HTTP ping/jitter probe
  const [pingRes, setPingRes] = useState<{ avg: number; jitter: number; min: number; max: number } | null>(null);
  const [pingBusy, setPingBusy] = useState(false);

  const runPing = async () => {
    setPingBusy(true);
    const times: number[] = [];
    for (let i = 0; i < 5; i++) {
      const t0 = performance.now();
      try {
        await fetch(`/data/news.json?probe=${Date.now()}-${i}`, { cache: 'no-store' });
        times.push(performance.now() - t0);
      } catch {
        // skip
      }
    }
    if (times.length > 0) {
      const avg = times.reduce((a, b) => a + b, 0) / times.length;
      const min = Math.min(...times);
      const max = Math.max(...times);
      setPingRes({ avg: Math.round(avg), jitter: Math.round(max - min), min: Math.round(min), max: Math.round(max) });
    }
    setPingBusy(false);
  };

  // P158: Browser benchmark lite
  const [benchRes, setBenchRes] = useState<{ jsMs: number; jsonMs: number; storageMs: number } | null>(null);
  const runBench = () => {
    const t0 = performance.now();
    let acc = 0;
    for (let i = 0; i < 2000000; i++) acc += Math.sqrt(i);
    void acc;
    const t1 = performance.now();
    const arr = Array.from({ length: 15000 }, (_, i) => ({ i, v: `item_${i}` }));
    JSON.parse(JSON.stringify(arr));
    const t2 = performance.now();
    localStorage.setItem('xyper:benchTmp', 'x'.repeat(20000));
    localStorage.getItem('xyper:benchTmp');
    localStorage.removeItem('xyper:benchTmp');
    const t3 = performance.now();
    setBenchRes({
      jsMs: Math.round(t1 - t0),
      jsonMs: Math.round(t2 - t1),
      storageMs: Math.round(t3 - t2),
    });
  };

  const [freezeLevel, setFreezeLevel] = useState<'Safe' | 'Moderate' | 'Aggressive'>('Safe');
  const freezeScript = FREEZE_PROFILES[freezeLevel].map((p) => `adb shell pm disable-user --user 0 ${p}`).join('\n');

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto no-scrollbar pb-1">
        <SegmentedToggle
          value={sub}
          onChange={setSub}
          options={[
            { value: 'fps', label: 'FPS Meter' },
            { value: 'ping', label: 'Ping / Jitter' },
            { value: 'bench', label: 'Bench Lite' },
            { value: 'freeze', label: 'Freeze Profiles' },
          ]}
        />
      </div>

      {sub === 'fps' && (
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-[var(--text-dim)]">Browser Frame-Time / FPS (P151)</div>
              <div className="text-3xl font-display font-bold text-[var(--text)] tabular-nums">{fps} FPS</div>
            </div>
            <StatusTag label={`Jank frames: ${jankCount}`} tone={jankCount > 5 ? 'amber' : 'green'} />
          </div>
          <div className="h-16 flex items-end gap-1 rounded-xl bg-[var(--card-high)] p-2">
            {frameSamples.map((ms, i) => (
              <div
                key={i}
                className="flex-1 rounded-sm"
                style={{
                  height: `${Math.min(100, Math.max(8, (ms / 34) * 100))}%`,
                  backgroundColor: ms > 24 ? 'var(--amber)' : 'var(--accent)',
                }}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <PrimaryButton onClick={() => setRunning((r) => !r)} icon={<Activity className="w-4 h-4" />}>
              {running ? 'Stop meter' : 'Start live FPS meter'}
            </PrimaryButton>
            <OutlineButton onClick={() => { setJankCount(0); setFrameSamples([]); }}>Reset</OutlineButton>
          </div>
        </Card>
      )}

      {sub === 'ping' && (
        <Card className="p-4 space-y-3">
          <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
            <Wifi className="w-4 h-4 text-[var(--accent)]" /> HTTP Latency & Jitter Probe (P157)
          </div>
          <p className="text-xs text-[var(--text-dim)]">Measures real round-trip latency against current origin (5 samples, cache disabled).</p>
          <PrimaryButton onClick={runPing} disabled={pingBusy}>{pingBusy ? 'Probing…' : 'Run ping test'}</PrimaryButton>
          {pingRes && (
            <Card className="border border-[var(--stroke)]">
              <InfoRow label="Average RTT" value={`${pingRes.avg} ms`} mono />
              <GroupDivider />
              <InfoRow label="Jitter (max - min)" value={`${pingRes.jitter} ms`} mono />
              <GroupDivider />
              <InfoRow label="Range" value={`${pingRes.min} – ${pingRes.max} ms`} mono />
            </Card>
          )}
        </Card>
      )}

      {sub === 'bench' && (
        <Card className="p-4 space-y-3">
          <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
            <Gauge className="w-4 h-4 text-[var(--accent)]" /> Quick Browser Benchmark (P158)
          </div>
          <p className="text-xs text-[var(--text-dim)]">Honest in-browser timing test (lower ms = faster). Not a native UFS/Vulkan hardware score.</p>
          <PrimaryButton onClick={runBench}>Run benchmark</PrimaryButton>
          {benchRes && (
            <Card className="border border-[var(--stroke)]">
              <InfoRow label="JS Math (2M sqrt)" value={`${benchRes.jsMs} ms`} mono />
              <GroupDivider />
              <InfoRow label="JSON Ser/Deser (15k objs)" value={`${benchRes.jsonMs} ms`} mono />
              <GroupDivider />
              <InfoRow label="localStorage (20 KB)" value={`${benchRes.storageMs} ms`} mono />
            </Card>
          )}
        </Card>
      )}

      {sub === 'freeze' && (
        <Card className="p-4 space-y-3">
          <SectionHeader title="Background Freeze Profiles (P156 — never system-critical)" />
          <SegmentedToggle
            value={freezeLevel}
            onChange={setFreezeLevel}
            options={[
              { value: 'Safe', label: 'Safe' },
              { value: 'Moderate', label: 'Moderate' },
              { value: 'Aggressive', label: 'Aggressive' },
            ]}
          />
          <pre className="rounded-xl bg-[#04060d] border border-[var(--stroke)] p-3 text-[11px] font-mono-data text-sky-300 overflow-x-auto">
            {freezeScript}
          </pre>
          <OutlineButton onClick={() => { navigator.clipboard?.writeText(freezeScript); toast('Copied ADB freeze script.'); }}>
            Copy ADB script
          </OutlineButton>
        </Card>
      )}
    </div>
  );
}
