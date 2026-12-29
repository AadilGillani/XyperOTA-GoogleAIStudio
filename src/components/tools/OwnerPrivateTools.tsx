import { useState } from 'react';
import { HardDrive, Lock, LogOut, Radar, Server, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INTERNAL_WATCHLIST } from '../../data/staticData';
import { isSupabaseConfigured } from '../../lib/supabaseConfig';
import { isRomScoutApiConfigured, ROM_SCOUT_API_URL } from '../../lib/publicConfig';
import {
  Card,
  GroupDivider,
  OutlineButton,
  PrimaryButton,
  SectionHeader,
  StatusTag,
  WarningBanner,
} from '../ui/Primitives';

function OwnerAuthGate({ title, subtitle }: { title: string; subtitle: string }) {
  const { signInOwner } = useApp();
  const [email, setEmail] = useState('');

  return (
    <div className="space-y-4">
      <WarningBanner
        tone="amber"
        title="Owner-only area (noindex)"
        body={
          isSupabaseConfigured
            ? 'No password or hash is embedded in client code. Supabase environment variables are detected; connect server-side owner allow-list verification before enabling live private access.'
            : 'No password or hash is embedded in client code. In production, connect real server-side Supabase Auth with an owner allow-list via VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.'
        }
      />
      <Card className="p-5 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent)]/15 text-[var(--accent)] flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-display font-semibold text-[var(--text)]">{title}</h2>
            <p className="text-xs text-[var(--text-dim)]">{subtitle}</p>
          </div>
        </div>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="owner@xyperota.app"
          className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]"
        />
        <PrimaryButton
          className="w-full"
          disabled={!email.trim().includes('@')}
          onClick={() => signInOwner(email.trim())}
        >
          Open authenticated UI shell
        </PrimaryButton>
      </Card>
    </div>
  );
}

export function InternalTrackerTool() {
  const { ownerSignedIn, ownerEmail, signOutOwner, discoveries } = useApp();

  if (!ownerSignedIn) {
    return (
      <OwnerAuthGate
        title="Internal Tracker"
        subtitle="Private firmware watchlist & newly detected codename feed"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="p-4 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 text-xs text-[var(--text-dim)]">
          <ShieldAlert className="w-4 h-4 text-[var(--accent)]" />
          <span>Signed in as <strong className="text-[var(--text)]">{ownerEmail}</strong> (noindex · no public download links)</span>
        </div>
        <OutlineButton className="!min-h-[36px] !px-3 !text-xs" onClick={signOutOwner} icon={<LogOut className="w-3.5 h-3.5" />}>
          Sign out
        </OutlineButton>
      </Card>

      <WarningBanner
        tone="blue"
        title="Private feed not included in export"
        body="Real internal build endpoints and private Telegram IDs are intentionally excluded from client bundles. This view renders the authenticated API placeholder state."
      />

      <SectionHeader title="Owner watchlist" count={INTERNAL_WATCHLIST.length} />
      <Card>
        {INTERNAL_WATCHLIST.map((w, idx) => (
          <div key={w.codename}>
            {idx > 0 && <GroupDivider />}
            <div className="p-4 flex items-center justify-between gap-3">
              <div>
                <div className="font-medium text-sm text-[var(--text)]">{w.name}</div>
                <div className="text-xs font-mono-data text-[var(--text-dim)] mt-0.5">{w.codename} · {w.branch}</div>
              </div>
              <StatusTag label="Watching" tone="blue" />
            </div>
          </div>
        ))}
      </Card>

      <SectionHeader title="ROM Scout — newly detected codename leads" count={discoveries.length} />
      <Card>
        {discoveries.map((d, idx) => (
          <div key={d.id}>
            {idx > 0 && <GroupDivider />}
            <div className="p-4 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Radar className="w-4 h-4 text-[var(--accent)] shrink-0" />
                  <span className="font-mono-data font-semibold text-sm text-[var(--text)]">{d.token}</span>
                  <StatusTag label={d.category.replace('_', ' ')} tone={d.token === 'meteor' ? 'amber' : 'blue'} />
                </div>
                <p className="text-xs text-[var(--text-dim)] mt-1">{d.summary}</p>
              </div>
              <StatusTag label={d.verdict.replace('_', ' ')} tone={d.verdict === 'on_hold' ? 'amber' : 'muted'} />
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

export function DumpsBrowserTool() {
  const { ownerSignedIn, ownerEmail, signOutOwner, data, queueRomJob, romJobs, toast } = useApp();
  const [buildInput, setBuildInput] = useState('');
  const [codenameInput, setCodenameInput] = useState('');

  if (!ownerSignedIn) {
    return (
      <OwnerAuthGate
        title="Firmware Dumps Browser"
        subtitle="Owner-only tadiphone-style tree & dump extraction queue"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card className="p-4 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 text-xs text-[var(--text-dim)]">
          <HardDrive className="w-4 h-4 text-[var(--accent)]" />
          <span>Owner session: <strong className="text-[var(--text)]">{ownerEmail}</strong> (noindex)</span>
        </div>
        <OutlineButton className="!min-h-[36px] !px-3 !text-xs" onClick={signOutOwner} icon={<LogOut className="w-3.5 h-3.5" />}>
          Sign out
        </OutlineButton>
      </Card>

      <div className="grid grid-cols-3 gap-2.5">
        <Card className="p-3.5 text-center">
          <div className="text-xl font-display font-bold text-[var(--text)] tabular-nums">12/12</div>
          <div className="text-[11px] text-[var(--text-dim)]">Ref track record</div>
        </Card>
        <Card className="p-3.5 text-center">
          <div className="text-xl font-display font-bold text-[var(--text)] tabular-nums">~201 GB</div>
          <div className="text-[11px] text-[var(--text-dim)]">Total dumped</div>
        </Card>
        <Card className="p-3.5 text-center">
          <div className="text-xl font-display font-bold text-[var(--text)] tabular-nums">4,822</div>
          <div className="text-[11px] text-[var(--text-dim)]">APKs indexed</div>
        </Card>
      </div>

      <WarningBanner
        tone={isRomScoutApiConfigured ? 'blue' : 'amber'}
        title={isRomScoutApiConfigured ? 'Dump backend endpoint configured' : 'Dump file trees excluded from public bundle'}
        body={
          isRomScoutApiConfigured
            ? `Endpoint ready: ${ROM_SCOUT_API_URL}. Private system/product/vendor trees stay excluded from public bundles until owner authentication is active.`
            : 'Connect your private dump storage API via VITE_ROM_SCOUT_API_URL to browse extracted system/product/vendor trees.'
        }
      />

      <Card className="p-5 space-y-3">
        <h3 className="text-sm font-semibold text-[var(--text)]">Queue new ROM dump</h3>
        <div className="grid sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            value={codenameInput}
            onChange={(e) => setCodenameInput(e.target.value)}
            placeholder="Codename (e.g. rothko)"
            className="min-h-[42px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]"
          />
          <input
            type="text"
            value={buildInput}
            onChange={(e) => setBuildInput(e.target.value)}
            placeholder="Build (e.g. OS3.0.x.x)"
            className="min-h-[42px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]"
          />
        </div>
        <PrimaryButton
          onClick={() => {
            if (!codenameInput.trim() || !buildInput.trim()) {
              toast('Enter both codename and build number.');
              return;
            }
            queueRomJob({
              romName: `${codenameInput.trim()} dump`,
              codename: codenameInput.trim().toLowerCase(),
              build: buildInput.trim(),
              sourceUrl: 'pending://owner-dump-worker',
            });
            setCodenameInput('');
            setBuildInput('');
          }}
          icon={<Server className="w-4 h-4" />}
        >
          Queue dump job
        </PrimaryButton>
      </Card>

      <SectionHeader title="Known public ROMs available to inspect" count={data.roms?.releases.length ?? 0} />
      <Card>
        {(data.roms?.releases ?? []).slice(0, 6).map((r, i) => (
          <div key={`${r.codename}-${r.version}-${i}`}>
            {i > 0 && <GroupDivider />}
            <div className="p-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-medium text-[var(--text)] truncate">{r.device} · {r.region}</div>
                <div className="text-xs font-mono-data text-[var(--text-dim)]">{r.version} ({r.codename})</div>
              </div>
              <OutlineButton
                className="!min-h-[34px] !px-3 !text-xs"
                onClick={() => queueRomJob({ romName: `${r.device} (${r.region})`, build: r.version, codename: r.codename, sourceUrl: 'pending://official-ota' })}
              >
                Queue
              </OutlineButton>
            </div>
          </div>
        ))}
      </Card>
      {romJobs.length > 0 && (
        <div className="text-xs text-[var(--text-dim)] px-1">
          {romJobs.length} job(s) currently queued in ROM Scout.
        </div>
      )}
    </div>
  );
}
