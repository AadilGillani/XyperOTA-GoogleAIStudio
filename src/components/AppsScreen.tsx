import { useRef, useState } from 'react';
import {
  Activity,
  Code2,
  FileCode,
  FileUp,
  Link2,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEBLOAT_LIST } from '../data/staticData';
import { inspectBinaryFile, type ApkInspectionResult } from '../lib/dexParser';
import { quickMd5 } from '../lib/hashFile';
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
  StatusTag,
  WarningBanner,
} from './ui/Primitives';

export function AppsScreen() {
  const {
    t,
    linkedApkMirror,
    linkApkMirror,
    unlinkApkMirror,
    debloatDisabled,
    toggleDebloatPkg,
    toast,
  } = useApp();

  const [query, setQuery] = useState('');
  const [inspecting, setInspecting] = useState(false);
  const [inspection, setInspection] = useState<ApkInspectionResult | null>(null);
  const [inspectorTab, setInspectorTab] = useState<'summary' | 'strings' | 'smali' | 'hex' | 'entries'>('summary');
  const [linkModalPkg, setLinkModalPkg] = useState<{ pkg: string; name: string } | null>(null);
  const [linkUrlInput, setLinkUrlInput] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = DEBLOAT_LIST.filter((e) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return e.name.toLowerCase().includes(q) || e.pkg.toLowerCase().includes(q) || e.note.toLowerCase().includes(q);
  });

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setInspecting(true);
    try {
      const md5 = await quickMd5(file);
      const res = await inspectBinaryFile(file, md5);
      setInspection(res);
      setInspectorTab('summary');
      toast(`Inspected ${file.name} (${res.totalStrings} strings found).`);
    } catch {
      toast('Could not inspect this file.');
    } finally {
      setInspecting(false);
      e.target.value = '';
    }
  };

  return (
    <div className="px-4 pb-10 max-w-4xl mx-auto">
      <ScreenTitle title={t('all_apps_title')} subtitle={t('all_apps_sub')} />

      {/* App Manager Pro style real APK / DEX inspector */}
      <Card hero className="p-5 mb-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-[14px] flex items-center justify-center text-white shrink-0" style={{ background: 'linear-gradient(135deg, var(--accent), #14a9e0)' }}>
            <FileCode className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-[17px] font-display font-bold text-[var(--text)]">
              APK & DEX Deep Inspector
            </h2>
            <p className="text-[13px] text-[var(--text-dim)] mt-0.5 leading-relaxed">
              Pick any local <span className="font-mono-data">.apk</span>, <span className="font-mono-data">.zip</span>, or <span className="font-mono-data">.dex</span> file to inspect entries, extract strings, detect tracker SDKs, check permissions, view Smali-style class hints, and inspect raw hex — runs 100% locally in your browser.
            </p>
          </div>
        </div>
        <div className="mt-4">
          <input
            ref={fileRef}
            type="file"
            accept=".apk,.zip,.dex,.jar,.bin"
            className="hidden"
            onChange={handleFilePick}
          />
          <PrimaryButton
            onClick={() => fileRef.current?.click()}
            disabled={inspecting}
            className="w-full sm:w-auto"
            icon={<FileUp className="w-4 h-4" />}
          >
            {inspecting ? 'Analyzing binary…' : 'Inspect local APK / DEX file'}
          </PrimaryButton>
        </div>
      </Card>

      {/* Inspection results panel */}
      {inspection && (
        <Card className="p-4 mb-5 border border-[var(--accent)]/40 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[15px] font-semibold text-[var(--text)] truncate">{inspection.fileName}</div>
              <div className="text-xs text-[var(--text-dim)] font-mono-data mt-0.5">
                {inspection.magicType} · {(inspection.fileSizeBytes / 1024).toFixed(1)} KB · {inspection.totalStrings} strings
              </div>
            </div>
            <button
              type="button"
              onClick={() => setInspection(null)}
              className="text-xs font-semibold text-[var(--text-dim)] hover:text-[var(--text)] cursor-pointer"
            >
              Clear
            </button>
          </div>

          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {(['summary', 'strings', 'smali', 'hex', 'entries'] as const).map((tabKey) => (
              <button
                key={tabKey}
                type="button"
                onClick={() => setInspectorTab(tabKey)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize whitespace-nowrap shrink-0 cursor-pointer ${
                  inspectorTab === tabKey
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-[var(--card-high)] text-[var(--text-dim)]'
                }`}
              >
                {tabKey}
              </button>
            ))}
          </div>

          {inspectorTab === 'summary' && (
            <div className="space-y-3">
              <Card className="border border-[var(--stroke)] py-1 overflow-hidden">
                <InfoRow label="SHA-256" value={inspection.sha256} mono />
                <GroupDivider />
                <InfoRow label="MD5 (first 64MB)" value={inspection.md5} mono />
                <GroupDivider />
                <InfoRow label="Trackers detected" value={`${inspection.trackerHits.length}`} />
                <GroupDivider />
                <InfoRow label="Permissions matched" value={`${inspection.permissionHits.length}`} />
                <GroupDivider />
                <InfoRow label="Xiaomi codenames" value={inspection.codenameHits.length ? inspection.codenameHits.join(', ') : 'None matched'} mono />
              </Card>

              {inspection.trackerHits.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-[var(--amber)] mb-1.5">Tracker SDK signatures found</div>
                  <div className="flex flex-wrap gap-1.5">
                    {inspection.trackerHits.map((tr) => (
                      <StatusTag key={tr.pattern} label={tr.name} tone="amber" />
                    ))}
                  </div>
                </div>
              )}

              {inspection.permissionHits.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-[var(--text-dim)] mb-1.5">Permissions found</div>
                  <div className="space-y-1">
                    {inspection.permissionHits.map((p) => (
                      <div key={p} className="text-xs font-mono-data text-[var(--text)] bg-[var(--card-high)] px-3 py-1.5 rounded-lg">
                        {p}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {inspectorTab === 'strings' && (
            <div className="max-h-64 overflow-y-auto rounded-[14px] bg-[#04060d] border border-[var(--stroke)] p-3 font-mono-data text-[11px] text-slate-300 space-y-1">
              {inspection.sampleStrings.map((s, idx) => (
                <div key={idx} className="break-all">{s}</div>
              ))}
            </div>
          )}

          {inspectorTab === 'smali' && (
            <div className="max-h-64 overflow-y-auto rounded-[14px] bg-[#04060d] border border-[var(--stroke)] p-3 font-mono-data text-[11px] text-sky-300 space-y-1">
              <div className="text-slate-500 mb-2"># Class descriptor preview (full JADX/baksmali decompilation runs in Android/server pipeline)</div>
              {inspection.smaliPreview.map((s, idx) => (
                <div key={idx} className="break-all">{s}</div>
              ))}
            </div>
          )}

          {inspectorTab === 'hex' && (
            <pre className="max-h-64 overflow-auto rounded-[14px] bg-[#04060d] border border-[var(--stroke)] p-3 font-mono-data text-[11px] text-emerald-300 leading-relaxed">
              {inspection.hexPreview}
            </pre>
          )}

          {inspectorTab === 'entries' && (
            <div className="max-h-64 overflow-y-auto rounded-[14px] bg-[#04060d] border border-[var(--stroke)] p-3 font-mono-data text-[11px] text-slate-300 space-y-1">
              {inspection.dexEntries.length === 0 ? (
                <div className="text-slate-500">No ZIP/APK directory headers found in this file.</div>
              ) : (
                inspection.dexEntries.map((entry, idx) => <div key={idx}>{entry}</div>)
              )}
            </div>
          )}
        </Card>
      )}

      {/* App Manager package directory */}
      <WarningBanner
        title="Web edition note"
        body="Live installed-app enumeration, signature verification, logcat streaming, and Shizuku writes require Android PackageManager APIs in the APK edition. Below you can browse the HyperOS package directory, manage debloat profiles, and link tracking pages."
        tone="blue"
      />

      <SectionHeader title="HyperOS package inventory" count={filtered.length} />
      <SearchInput value={query} onChange={setQuery} placeholder="Search package or label…" className="mb-3" />

      <div className="space-y-2">
        {filtered.map((item) => {
          const isDisabled = debloatDisabled.includes(item.pkg);
          const linked = linkedApkMirror[item.pkg];
          return (
            <Card key={item.pkg} className="p-3.5">
              <div className="flex items-start gap-3">
                <AppAvatar name={item.name} pkg={item.pkg} size={42} />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-semibold text-[var(--text)]">{item.name}</span>
                    <StatusTag
                      label={item.safety}
                      tone={
                        item.safety === 'Recommended'
                          ? 'green'
                          : item.safety === 'Unsafe'
                            ? 'red'
                            : item.safety === 'Expert'
                              ? 'amber'
                              : 'blue'
                      }
                    />
                    {isDisabled && <StatusTag label="Disabled list" tone="amber" />}
                  </div>
                  <div className="text-[12px] font-mono-data text-[var(--text-dim)] truncate mt-0.5">{item.pkg}</div>
                  <p className="text-[12px] text-[var(--text-faint)] mt-1 leading-relaxed">{item.note}</p>
                  {linked && (
                    <div className="flex items-center gap-2 text-[11px] text-[var(--accent)] mt-1.5 font-mono-data">
                      <Link2 className="w-3 h-3" />
                      <span className="truncate">{linked}</span>
                      <button
                        type="button"
                        onClick={() => unlinkApkMirror(item.pkg)}
                        className="text-[var(--red)] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-3 pt-2.5 border-t border-[var(--stroke)]/50">
                <button
                  type="button"
                  onClick={() => {
                    if (item.protected) {
                      toast(`${item.name} is protected and cannot be disabled.`);
                      return;
                    }
                    toggleDebloatPkg(item.pkg, item.name, !isDisabled);
                  }}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--card-high)] text-[var(--text)] border border-[var(--stroke)] inline-flex items-center gap-1.5 cursor-pointer hover:border-[var(--accent)]/50"
                >
                  {item.protected ? (
                    <><ShieldAlert className="w-3.5 h-3.5 text-[var(--red)]" /> Protected</>
                  ) : isDisabled ? (
                    <><ShieldCheck className="w-3.5 h-3.5 text-[var(--green)]" /> Restore</>
                  ) : (
                    <><Trash2 className="w-3.5 h-3.5 text-[var(--amber)]" /> Add to debloat</>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => { setLinkModalPkg({ pkg: item.pkg, name: item.name }); setLinkUrlInput(''); }}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--card-high)] text-[var(--text-dim)] border border-[var(--stroke)] inline-flex items-center gap-1.5 cursor-pointer hover:text-[var(--text)]"
                >
                  <Activity className="w-3.5 h-3.5" /> Link page
                </button>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--card-high)] text-[var(--text-dim)] border border-[var(--stroke)] inline-flex items-center gap-1.5 cursor-pointer hover:text-[var(--text)]"
                >
                  <Code2 className="w-3.5 h-3.5" /> Scan APK
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        open={Boolean(linkModalPkg)}
        onClose={() => setLinkModalPkg(null)}
        title={linkModalPkg ? `Link tracking page: ${linkModalPkg.name}` : ''}
      >
        <div className="space-y-3">
          <p className="text-sm text-[var(--text-dim)]">
            Save a personal <span className="font-mono-data">https://</span> bookmark URL for this package on your device. XyperOTA never scrapes external sites or links third-party APK mirrors.
          </p>
          <input
            type="url"
            value={linkUrlInput}
            onChange={(e) => setLinkUrlInput(e.target.value)}
            placeholder="https://xyperota.app/system-apps/..."
            className="w-full min-h-[46px] px-4 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
          />
          <div className="flex justify-end gap-2">
            <OutlineButton onClick={() => setLinkModalPkg(null)}>Cancel</OutlineButton>
            <PrimaryButton
              onClick={() => {
                if (linkModalPkg && linkApkMirror(linkModalPkg.pkg, linkUrlInput)) {
                  setLinkModalPkg(null);
                }
              }}
            >
              Save link
            </PrimaryButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
