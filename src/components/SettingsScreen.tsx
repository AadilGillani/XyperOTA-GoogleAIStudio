import { useState } from 'react';
import {
  Bell,
  Code2,
  ExternalLink,
  FileText,
  Globe,
  Info,
  Languages,
  Palette,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ACCENT_HEX, useApp } from '../context/AppContext';
import { APP_BUILD_NOTE, APP_VERSION, LEGAL_NOTICE, TELEGRAM_CHANNELS } from '../data/staticData';
import { LANGUAGES } from '../data/i18n';
import type { AccentId, LanguageCode, ThemeMode, UiStyle } from '../types/xyper';
import {
  Card,
  GroupDivider,
  LogoMark,
  Modal,
  OutlineButton,
  ScreenTitle,
  SectionHeader,
  SegmentedToggle,
  SettingRow,
  StatusTag,
  ToggleSwitch,
} from './ui/Primitives';

export function SettingsScreen() {
  const {
    uiStyle,
    setUiStyle,
    themeMode,
    setThemeMode,
    accent,
    setAccent,
    language,
    setLanguage,
    launchIntroEnabled,
    setLaunchIntroEnabled,
    channel,
    setChannel,
    includeBetas,
    setIncludeBetas,
    includeSystemInAll,
    setIncludeSystemInAll,
    clearCache,
    data,
    devUnlocked,
    setDevUnlocked,
    openTool,
    toast,
    t,
  } = useApp();

  const [showChangelog, setShowChangelog] = useState(false);
  const [showLegal, setShowLegal] = useState(false);
  const [showTelegram, setShowTelegram] = useState(false);
  const [tapCount, setTapCount] = useState(0);

  function handleVersionTap() {
    if (devUnlocked) {
      toast('Developer settings already unlocked.');
      return;
    }
    const next = tapCount + 1;
    setTapCount(next);
    if (next >= 7) {
      setDevUnlocked(true);
      toast('Developer settings unlocked.');
    } else if (next >= 4) {
      toast(`${7 - next} tap(s) left to unlock developer settings.`);
    }
  }

  return (
    <div className="space-y-4">
      <ScreenTitle title={t('nav_settings')} subtitle="Appearance, language, update channels & project info" />

      <SectionHeader title="Interface style" />
      <div className="grid grid-cols-2 gap-3">
        {(['hyperos', 'classic'] as UiStyle[]).map((style) => {
          const active = uiStyle === style;
          return (
            <button
              key={style}
              type="button"
              onClick={() => setUiStyle(style)}
              className={`rounded-[22px] p-4 text-start border transition-all cursor-pointer ${
                active
                  ? 'bg-[var(--card)] border-[var(--accent)] ring-1 ring-[var(--accent)]'
                  : 'bg-[var(--card)] border-[var(--stroke)] hover:border-[var(--accent)]/40'
              }`}
            >
              <div className="h-14 rounded-xl mb-3 p-2.5 flex flex-col justify-between bg-[var(--bg-top)] border border-[var(--stroke)]/50">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-4 h-4 ${style === 'hyperos' ? 'rounded-[5px] bg-[var(--accent)]' : 'rounded-md bg-[var(--accent)]/25 border border-[var(--accent)]/40'}`}
                  />
                  <span className="h-2 w-12 rounded-full bg-[var(--text)]/25" />
                </div>
                <div className="h-2 w-20 rounded-full bg-[var(--accent)]/60" />
              </div>
              <div className="font-semibold text-sm text-[var(--text)]">
                {style === 'hyperos' ? 'HyperOS' : 'Classic'}
              </div>
              <div className="text-[11px] text-[var(--text-dim)] mt-0.5">
                {style === 'hyperos' ? 'Clean flat blue/black' : 'Soft bordered cards'}
              </div>
            </button>
          );
        })}
      </div>

      <SectionHeader title="Theme & accent" />
      <Card className="p-4 space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--text)]">
            <Palette className="w-4 h-4 text-[var(--accent)]" />
            Theme mode
          </div>
          <SegmentedToggle<ThemeMode>
            value={themeMode}
            onChange={setThemeMode}
            options={[
              { value: 'system', label: 'Auto' },
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
              { value: 'amoled', label: 'AMOLED' },
            ]}
          />
        </div>

        <GroupDivider />

        <div>
          <div className="text-xs font-semibold text-[var(--text-dim)] mb-2.5">Accent colour</div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
            {(Object.keys(ACCENT_HEX) as AccentId[]).map((id) => {
              const info = ACCENT_HEX[id];
              const active = accent === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setAccent(id)}
                  title={info.label}
                  className={`flex flex-col items-center gap-1 cursor-pointer`}
                >
                  <span
                    className={`w-9 h-9 rounded-full transition-transform ${active ? 'ring-2 ring-offset-2 ring-offset-[var(--card)] ring-[var(--text)] scale-105' : 'hover:scale-105'}`}
                    style={{ backgroundColor: info.primary }}
                  />
                  <span className="text-[10px] text-[var(--text-dim)] truncate max-w-full">
                    {info.label.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      <SectionHeader title="Language" />
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Languages className="w-4 h-4 text-[var(--accent)]" />
          <span className="text-sm font-medium text-[var(--text)]">App language</span>
          {(language === 'ur' || language === 'ar') && <StatusTag label="RTL" tone="blue" />}
        </div>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as LanguageCode)}
          className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]"
        >
          {LANGUAGES.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.native} — {opt.label}{opt.rtl ? ' (RTL)' : ''}
            </option>
          ))}
        </select>
      </Card>

      <SectionHeader title="Channels & behaviour" />
      <Card>
        <SettingRow
          icon={<Globe className="w-4 h-4" />}
          iconBg="#2f7bff"
          title="Default build channel"
          subtitle="Applied across System APKs and update checks"
          trailing={
            <SegmentedToggle
              value={channel}
              onChange={setChannel}
              options={[
                { value: 'GL', label: 'Global' },
                { value: 'CN', label: 'China' },
              ]}
            />
          }
        />
        <GroupDivider />
        <SettingRow
          icon={<Sparkles className="w-4 h-4" />}
          iconBg="#6366f1"
          title="Show launch animation"
          subtitle="Brief XyperOTA intro when opening the app"
          trailing={<ToggleSwitch checked={launchIntroEnabled} onChange={setLaunchIntroEnabled} label="Launch animation" />}
        />
        <GroupDivider />
        <SettingRow
          icon={<Bell className="w-4 h-4" />}
          iconBg="#14a9e0"
          title="Include beta / pre-release builds"
          subtitle="Show test ROMs and experimental entries"
          trailing={<ToggleSwitch checked={includeBetas} onChange={setIncludeBetas} label="Include betas" />}
        />
        <GroupDivider />
        <SettingRow
          icon={<Code2 className="w-4 h-4" />}
          iconBg="#22b573"
          title="Include system apps in All Apps"
          subtitle="Show core Xiaomi packages alongside utilities"
          trailing={<ToggleSwitch checked={includeSystemInAll} onChange={setIncludeSystemInAll} label="Include system apps" />}
        />
        <GroupDivider />
        <SettingRow
          icon={<Trash2 className="w-4 h-4" />}
          iconBg="#f5a700"
          title="Clear saved cache"
          subtitle="Clears cached view state without deleting notes"
          onClick={clearCache}
        />
      </Card>

      <SectionHeader title="Ecosystem & legal" />
      <Card>
        <SettingRow
          icon={<Send className="w-4 h-4" />}
          iconBg="#229ed9"
          title="Telegram channels"
          subtitle={`${TELEGRAM_CHANNELS.length} public XyperOTA channels`}
          onClick={() => setShowTelegram(true)}
        />
        <GroupDivider />
        <SettingRow
          icon={<FileText className="w-4 h-4" />}
          iconBg="#6366f1"
          title="What’s new / Changelog"
          subtitle="Loaded from bundled changelog.md"
          onClick={() => setShowChangelog(true)}
        />
        <GroupDivider />
        <SettingRow
          icon={<Info className="w-4 h-4" />}
          iconBg="#2f7bff"
          title="Legal, privacy & disclaimers"
          subtitle="Independent open-source project notice"
          onClick={() => setShowLegal(true)}
        />
      </Card>

      {devUnlocked && (
        <>
          <SectionHeader title="Developer settings" />
          <Card>
            <SettingRow
              icon={<Code2 className="w-4 h-4" />}
              iconBg="#f5a700"
              title="Internal Tracker (Owner)"
              subtitle="Auth-gated noindex view — no hardcoded password"
              onClick={() => openTool('internal_tracker')}
            />
            <GroupDivider />
            <SettingRow
              icon={<Code2 className="w-4 h-4" />}
              iconBg="#14a9e0"
              title="Firmware Dumps Browser (Owner)"
              subtitle="Auth-gated tadiphone-style tree & dump queue"
              onClick={() => openTool('dumps_browser')}
            />
          </Card>
        </>
      )}

      <Card
        className="p-5 flex items-center gap-4 cursor-pointer"
        onClick={handleVersionTap}
      >
        <LogoMark size={48} />
        <div className="min-w-0 flex-1">
          <div className="font-display font-bold text-base text-[var(--text)]">XyperOTA</div>
          <div className="text-xs text-[var(--text-dim)]">Version {APP_VERSION} · {APP_BUILD_NOTE}</div>
          <div className="text-[11px] text-[var(--text-faint)] mt-0.5">
            Tap 7 times to unlock Developer settings
          </div>
        </div>
        <StatusTag label="Test build" tone="amber" />
      </Card>

      <Modal open={showChangelog} onClose={() => setShowChangelog(false)} title="What’s new">
        <pre className="whitespace-pre-wrap font-sans text-xs text-[var(--text-dim)] leading-relaxed">
          {data.changelogMd || 'Changelog not loaded.'}
        </pre>
      </Modal>

      <Modal open={showLegal} onClose={() => setShowLegal(false)} title="Legal & privacy">
        <div className="space-y-3 text-sm text-[var(--text-dim)] leading-relaxed">
          <p>{LEGAL_NOTICE}</p>
          <p>
            <strong className="text-[var(--text)]">Own downloads only:</strong> System-app download URLs point exclusively to <span className="font-mono-data text-xs">https://xyperota.app/system-apps/download/&lt;package&gt;/&lt;version&gt;.apk</span>. Until hosted on XyperOTA servers, versions stay honestly marked as pending.
          </p>
          <p>
            <strong className="text-[var(--text)]">Env config placeholders:</strong> VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, VITE_ROM_SCOUT_API_URL, VITE_GA4_ID, VITE_ADSENSE_CLIENT. No secrets are stored in client code.
          </p>
        </div>
      </Modal>

      <Modal open={showTelegram} onClose={() => setShowTelegram(false)} title="XyperOTA Telegram channels">
        <div className="space-y-2">
          {TELEGRAM_CHANNELS.map((ch) => (
            <a
              key={ch.handle}
              href={ch.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--card-high)] hover:bg-[var(--stroke)]/50 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-[var(--text)]">{ch.label}</div>
                <div className="text-xs text-[var(--text-dim)]">{ch.handle} · {ch.desc}</div>
              </div>
              <ExternalLink className="w-4 h-4 text-[var(--text-faint)] shrink-0" />
            </a>
          ))}
          <div className="pt-2">
            <OutlineButton onClick={() => setShowTelegram(false)}>Close</OutlineButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
