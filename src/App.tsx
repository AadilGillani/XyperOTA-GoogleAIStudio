import {
  Check,
  Download,
  Home,
  LayoutGrid,
  Radar,
  Settings,
  Smartphone,
  Users,
  Wrench,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { DEVICE_PROFILES } from './data/staticData';
import type { TabId } from './types/xyper';
import { OverviewScreen } from './components/OverviewScreen';
import { SystemAppsScreen } from './components/SystemAppsScreen';
import { AppsScreen } from './components/AppsScreen';
import { RomScoutScreen } from './components/RomScoutScreen';
import { CommunitiesScreen } from './components/CommunitiesScreen';
import { TOOL_TITLES, ToolHost, ToolsScreen } from './components/ToolsScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { LaunchIntro } from './components/LaunchIntro';
import { BrandWordmark, FullPageOverlay, LogoMark, Modal, Toast } from './components/ui/Primitives';
import { useEffect, useState } from 'react';

const NAV_ITEMS: Array<{ id: TabId; labelKey: string; icon: React.ReactNode }> = [
  { id: 'overview', labelKey: 'nav_overview', icon: <Home className="w-5 h-5" /> },
  { id: 'updates', labelKey: 'nav_updates', icon: <Download className="w-5 h-5" /> },
  { id: 'apps', labelKey: 'nav_apps', icon: <LayoutGrid className="w-5 h-5" /> },
  { id: 'romscout', labelKey: 'nav_romscout', icon: <Radar className="w-5 h-5" /> },
  { id: 'communities', labelKey: 'nav_communities', icon: <Users className="w-5 h-5" /> },
  { id: 'tools', labelKey: 'nav_tools', icon: <Wrench className="w-5 h-5" /> },
  { id: 'settings', labelKey: 'nav_settings', icon: <Settings className="w-5 h-5" /> },
];

function AppShell() {
  const {
    tab,
    setTab,
    toolPage,
    closeTool,
    device,
    setDeviceById,
    showDevicePicker,
    setShowDevicePicker,
    launchIntroEnabled,
    t,
  } = useApp();

  const [introDone, setIntroDone] = useState(!launchIntroEnabled);

  function renderMain() {
    switch (tab) {
      case 'overview': return <OverviewScreen />;
      case 'updates': return <SystemAppsScreen />;
      case 'apps': return <AppsScreen />;
      case 'romscout': return <RomScoutScreen />;
      case 'communities': return <CommunitiesScreen />;
      case 'tools': return <ToolsScreen />;
      case 'settings': return <SettingsScreen />;
      default: return <OverviewScreen />;
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-top)] text-[var(--text)] flex flex-col lg:flex-row">
      {!introDone && <LaunchIntro onDone={() => setIntroDone(true)} />}

      {/* Desktop Side Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:sticky lg:top-0 lg:h-screen border-e border-[var(--stroke)]/70 bg-[var(--bg-top)] p-4 shrink-0">
        <div className="flex items-center gap-2.5 px-2 pt-2 pb-6">
          <LogoMark size={34} />
          <BrandWordmark size="md" />
        </div>

        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full min-h-[44px] px-3.5 rounded-2xl flex items-center gap-3 text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)]/14 text-[var(--accent)]'
                    : 'text-[var(--text-dim)] hover:bg-[var(--card)] hover:text-[var(--text)]'
                }`}
              >
                {item.icon}
                <span className="truncate">{t(item.labelKey)}</span>
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setShowDevicePicker(true)}
          className="mt-4 p-3 rounded-2xl bg-[var(--card)] border border-[var(--stroke)]/70 text-start hover:border-[var(--accent)]/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text)]">
            <Smartphone className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <span className="truncate">{device.name}</span>
          </div>
          <div className="text-[11px] font-mono-data text-[var(--text-dim)] mt-0.5 truncate">
            {device.codename} · {device.build}
          </div>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <div className="max-w-4xl mx-auto px-4 pt-2 pb-28 lg:pb-14">
          {renderMain()}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--bg-top)]/92 backdrop-blur-md border-t border-[var(--stroke)]/70 overflow-x-auto no-scrollbar">
        <div className="flex items-center justify-between min-w-max sm:min-w-0 px-1.5 h-[68px]">
          {NAV_ITEMS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`min-w-[54px] flex-1 h-full flex flex-col items-center justify-center gap-1 px-1.5 cursor-pointer transition-colors ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--text-dim)]'
                }`}
              >
                {item.icon}
                <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                  {t(item.labelKey)}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Full-page tool overlay preserving underlying tab scroll */}
      {toolPage && (
        <FullPageOverlay title={TOOL_TITLES[toolPage] ?? 'Tool'} onBack={closeTool}>
          <ToolHost page={toolPage} />
        </FullPageOverlay>
      )}

      {/* Device profile switcher modal */}
      <Modal
        open={showDevicePicker}
        onClose={() => setShowDevicePicker(false)}
        title="Choose active phone profile"
      >
        <div className="space-y-2">
          {DEVICE_PROFILES.map((p) => {
            const active = p.id === device.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setDeviceById(p.id)}
                className={`w-full p-3.5 rounded-2xl border text-start flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--accent)]/12 border-[var(--accent)]'
                    : 'bg-[var(--card-high)] border-[var(--stroke)] hover:border-[var(--accent)]/50'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-[var(--text)]">{p.name}</div>
                  <div className="text-xs font-mono-data text-[var(--text-dim)] mt-0.5 truncate">
                    {p.codename} · {p.build}
                  </div>
                </div>
                {active && <Check className="w-5 h-5 text-[var(--accent)] shrink-0" />}
              </button>
            );
          })}
        </div>
      </Modal>

      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
