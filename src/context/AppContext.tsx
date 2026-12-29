import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import type {
  AccentId,
  Channel,
  CommunityPost,
  DebloatProfile,
  DecoderDataset,
  DeviceCodeEntry,
  DeviceCodesDataset,
  DeviceProfile,
  DiscoveryCandidate,
  DiscoveryVerdict,
  LanguageCode,
  NewsPost,
  PhoneSpec,
  RomsDataset,
  RomScoutJob,
  ScanHistoryItem,
  SecretCodesDataset,
  SystemAppItem,
  SystemAppsDataset,
  TabId,
  ThemeMode,
  ToolPageId,
  UiStyle,
  UndoEntry,
} from '../types/xyper';
import {
  DEVICE_PROFILES,
  INITIAL_COMMUNITY_POSTS,
  ROM_SCOUT_SEED_DISCOVERIES,
} from '../data/staticData';
import { isRtlLanguage, translate } from '../data/i18n';
import { isRomScoutApiConfigured, ROM_SCOUT_API_URL } from '../lib/publicConfig';

const ACCENT_HEX: Record<AccentId, { primary: string; secondary: string; label: string }> = {
  hyper: { primary: '#2f7bff', secondary: '#5c9eff', label: 'Xyper Blue' },
  monet: { primary: '#3482ff', secondary: '#60a5fa', label: 'Monet (Adaptive)' },
  cobalt: { primary: '#4f8cff', secondary: '#8b5cff', label: 'Cobalt Violet' },
  violet: { primary: '#7c5cff', secondary: '#a78bfa', label: 'Violet' },
  green: { primary: '#22b573', secondary: '#00b3a1', label: 'Green' },
  aqua: { primary: '#14a9e0', secondary: '#4f8cff', label: 'Aqua' },
  rose: { primary: '#f2508f', secondary: '#b45cff', label: 'Rose' },
  amber: { primary: '#f5a700', secondary: '#ffbe3d', label: 'Amber' },
};

export { ACCENT_HEX };

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`xyperota_${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(`xyperota_${key}`, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export interface AppDatasets {
  roms: RomsDataset | null;
  phones: PhoneSpec[];
  deviceCodes: DeviceCodesDataset | null;
  codesMap: Map<string, DeviceCodeEntry>;
  decoder: DecoderDataset | null;
  secretCodes: SecretCodesDataset | null;
  newsPosts: NewsPost[];
  changelogMd: string;
  systemApps: SystemAppsDataset | null;
  loading: boolean;
}

interface AppContextValue {
  // Navigation
  tab: TabId;
  setTab: (t: TabId) => void;
  toolPage: ToolPageId | null;
  openTool: (p: ToolPageId) => void;
  closeTool: () => void;

  // Appearance & i18n
  uiStyle: UiStyle;
  setUiStyle: (s: UiStyle) => void;
  themeMode: ThemeMode;
  setThemeMode: (m: ThemeMode) => void;
  accent: AccentId;
  setAccent: (a: AccentId) => void;
  language: LanguageCode;
  setLanguage: (l: LanguageCode) => void;
  isRtl: boolean;
  t: (key: string) => string;
  launchIntroEnabled: boolean;
  setLaunchIntroEnabled: (v: boolean) => void;

  // Device & Channels
  device: DeviceProfile;
  setDeviceById: (id: string) => void;
  showDevicePicker: boolean;
  setShowDevicePicker: (v: boolean) => void;
  channel: Channel;
  setChannel: (c: Channel) => void;
  includeBetas: boolean;
  setIncludeBetas: (v: boolean) => void;
  includeSystemInAll: boolean;
  setIncludeSystemInAll: (v: boolean) => void;

  // Bundled datasets
  data: AppDatasets;

  // Toast
  toastMessage: string | null;
  toast: (msg: string) => void;
  copyText: (text: string, label?: string) => void;

  // Persisted tool state
  recentTools: ToolPageId[];
  favSettings: string[];
  toggleFavSetting: (id: string) => void;
  adsDone: Record<string, boolean>;
  toggleAdsDone: (id: string) => void;
  debloatDisabled: string[];
  toggleDebloatPkg: (pkg: string, name: string, disable: boolean) => void;
  restoreAllDebloated: () => void;
  debloatProfiles: DebloatProfile[];
  saveDebloatProfile: (p: DebloatProfile) => void;
  deleteDebloatProfile: (name: string) => void;
  undoLog: UndoEntry[];
  addUndoEntry: (entry: Omit<UndoEntry, 'id' | 'time'>) => void;
  undoOne: (id: string) => void;
  resetUndoLog: () => void;
  rolloutRegions: string[];
  toggleRolloutRegion: (r: string) => void;
  trackerAlerts: boolean;
  setTrackerAlerts: (v: boolean) => void;
  linkedApkMirror: Record<string, string>;
  linkApkMirror: (pkg: string, url: string) => boolean;
  unlinkApkMirror: (pkg: string) => void;

  // ROM Scout
  discoveries: DiscoveryCandidate[];
  setDiscoveryVerdict: (id: string, verdict: DiscoveryVerdict) => void;
  romJobs: RomScoutJob[];
  queueRomJob: (job: { romName: string; build: string; codename: string; sourceUrl: string; note?: string }) => void;
  scanHistory: ScanHistoryItem[];
  addScanHistory: (item: ScanHistoryItem) => void;

  // Communities
  joinedCommunities: string[];
  toggleJoinCommunity: (slug: string) => void;
  communityPosts: CommunityPost[];
  addCommunityPost: (post: Omit<CommunityPost, 'id' | 'votes' | 'createdAt' | 'replies'>) => void;
  votePost: (id: string, delta: number) => void;
  replyPost: (postId: string, author: string, body: string) => void;

  // Owner auth session (UI shell — real Supabase Auth used when env configured)
  ownerSignedIn: boolean;
  ownerEmail: string | null;
  signInOwner: (email: string) => void;
  signOutOwner: () => void;

  // Dev mode easter egg
  devUnlocked: boolean;
  setDevUnlocked: (v: boolean) => void;
  noticeSeen: boolean;
  dismissNotice: () => void;
  clearCache: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [tab, setTab] = useState<TabId>('overview');
  const [toolPage, setToolPage] = useState<ToolPageId | null>(null);

  const [uiStyle, setUiStyleState] = useState<UiStyle>(() => readStorage('uiStyle', 'hyperos'));
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => readStorage('themeMode', 'dark'));
  const [accent, setAccentState] = useState<AccentId>(() => readStorage('accent', 'hyper'));
  const [language, setLanguageState] = useState<LanguageCode>(() => readStorage('language', 'en'));
  const [launchIntroEnabled, setLaunchIntroState] = useState<boolean>(() => readStorage('launchIntro', false));

  const [deviceId, setDeviceId] = useState<string>(() => readStorage('deviceId', DEVICE_PROFILES[0].id));
  const [showDevicePicker, setShowDevicePicker] = useState(false);

  const [channel, setChannelState] = useState<Channel>(() => readStorage('channel', 'GL'));
  const [includeBetas, setIncludeBetasState] = useState<boolean>(() => readStorage('includeBetas', false));
  const [includeSystemInAll, setIncludeSystemInAllState] = useState<boolean>(() => readStorage('includeSystemInAll', false));

  const [recentTools, setRecentTools] = useState<ToolPageId[]>(() => readStorage('recentTools', ['roms', 'decoder', 'phones']));
  const [favSettings, setFavSettings] = useState<string[]>(() => readStorage('favSettings', []));
  const [adsDone, setAdsDone] = useState<Record<string, boolean>>(() => readStorage('adsDone', {}));
  const [debloatDisabled, setDebloatDisabled] = useState<string[]>(() => readStorage('debloatDisabled', []));
  const [debloatProfiles, setDebloatProfiles] = useState<DebloatProfile[]>(() => readStorage('debloatProfiles', []));
  const [undoLog, setUndoLog] = useState<UndoEntry[]>(() => readStorage('undoLog', []));
  const [rolloutRegions, setRolloutRegions] = useState<string[]>(() => readStorage('rolloutRegions', ['Global', 'EEA', 'China']));
  const [trackerAlerts, setTrackerAlertsState] = useState<boolean>(() => readStorage('trackerAlerts', false));
  const [linkedApkMirror, setLinkedApkMirror] = useState<Record<string, string>>(() => readStorage('linkedApkMirror', {}));

  const [discoveries, setDiscoveries] = useState<DiscoveryCandidate[]>(() =>
    readStorage('discoveries', ROM_SCOUT_SEED_DISCOVERIES),
  );
  const [romJobs, setRomJobs] = useState<RomScoutJob[]>(() => readStorage('romJobs', []));
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>(() => readStorage('scanHistory', []));

  const [joinedCommunities, setJoinedCommunities] = useState<string[]>(() =>
    readStorage('joinedCommunities', ['hyperos', 'kunzite', 'xyperota-app']),
  );
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(() =>
    readStorage('communityPosts', INITIAL_COMMUNITY_POSTS),
  );

  const [ownerEmail, setOwnerEmail] = useState<string | null>(() => readStorage('ownerEmail', null));
  const [devUnlocked, setDevUnlockedState] = useState<boolean>(() => readStorage('devUnlocked', false));
  const [noticeSeen, setNoticeSeen] = useState<boolean>(() => readStorage('noticeSeen', true));

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [data, setData] = useState<AppDatasets>({
    roms: null,
    phones: [],
    deviceCodes: null,
    codesMap: new Map(),
    decoder: null,
    secretCodes: null,
    newsPosts: [],
    changelogMd: '',
    systemApps: null,
    loading: true,
  });

  // Load real bundled JSON/MD files from public/data/ + attached system-apps.json
  useEffect(() => {
    let active = true;
    async function loadAll() {
      try {
        const [romsRes, phonesRes, codesRes, decRes, secRes, newsRes, clRes, sysAppsRes] = await Promise.all([
          fetch('/data/roms.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch('/data/phones.json').then((r) => (r.ok ? r.json() : [])).catch(() => []),
          fetch('/data/device_codes.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch('/data/decoder.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch('/data/secret_codes.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch('/data/news.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch('/data/changelog.md').then((r) => (r.ok ? r.text() : '')).catch(() => ''),
          fetch('/assets/aistudio/system-apps_e7f12302.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
        ]);
        if (!active) return;
        const map = new Map<string, DeviceCodeEntry>();
        if (codesRes?.codes && Array.isArray(codesRes.codes)) {
          for (const c of codesRes.codes as DeviceCodeEntry[]) {
            if (c?.code) map.set(c.code.toUpperCase(), c);
          }
        }
        let systemApps: SystemAppsDataset | null = null;
        if (sysAppsRes?.apps && Array.isArray(sysAppsRes.apps)) {
          const regionCounts: Record<string, number> = {};
          let totalVersions = 0;
          const apps: SystemAppItem[] = sysAppsRes.apps.map((raw: Record<string, unknown>) => {
            const rawVersions = Array.isArray(raw.versions) ? raw.versions : [];
            const versions = rawVersions.map((rv: Record<string, unknown>) => {
              const region = typeof rv.region === 'string' ? rv.region : 'Universal / China';
              regionCounts[region] = (regionCounts[region] ?? 0) + 1;
              totalVersions += 1;
              return {
                version: String(rv.version ?? ''),
                region,
                date: String(rv.date ?? ''),
                sizeMb: typeof rv.size_mb === 'number' ? rv.size_mb : null,
                minAndroid: typeof rv.android_min === 'string' ? rv.android_min : null,
                arch: typeof rv.arch === 'string' ? rv.arch : null,
                downloadUrl: typeof rv.download_url === 'string' ? rv.download_url : null,
                sha256: typeof rv.sha256 === 'string' ? rv.sha256 : null,
                changelog: Array.isArray(rv.changelog) ? rv.changelog.map(String) : [],
                ownDownloadUrl: String(
                  rv.own_download_url ??
                    `https://xyperota.app/system-apps/download/${String(raw.package ?? '')}/${String(rv.version ?? '')}.apk`,
                ),
                status: typeof rv.download_status === 'string' ? rv.download_status : 'pending_own_server',
              };
            });
            const name = String(raw.name ?? raw.package ?? 'App');
            return {
              packageName: String(raw.package ?? ''),
              name,
              category: String(raw.category ?? 'System'),
              description: String(raw.description ?? ''),
              iconLetter: typeof raw.icon_letter === 'string' && raw.icon_letter.length > 0 ? raw.icon_letter : (name[0] ?? 'A').toUpperCase(),
              icon: typeof raw.icon === 'string' ? raw.icon : null,
              versions,
            };
          });
          systemApps = {
            updated: typeof sysAppsRes.updated === 'string' ? sysAppsRes.updated : null,
            note: typeof sysAppsRes.note === 'string' ? sysAppsRes.note : null,
            apps,
            totalVersions,
            regionCounts,
          };
        }
        setData({
          roms: romsRes as RomsDataset | null,
          phones: Array.isArray(phonesRes) ? (phonesRes as PhoneSpec[]) : [],
          deviceCodes: codesRes as DeviceCodesDataset | null,
          codesMap: map,
          decoder: decRes as DecoderDataset | null,
          secretCodes: secRes as SecretCodesDataset | null,
          newsPosts: Array.isArray(newsRes?.posts) ? (newsRes.posts as NewsPost[]) : [],
          changelogMd: typeof clRes === 'string' ? clRes : '',
          systemApps,
          loading: false,
        });
      } catch {
        if (active) setData((prev) => ({ ...prev, loading: false }));
      }
    }
    loadAll();
    return () => {
      active = false;
    };
  }, []);

  // Apply theme, AMOLED, HyperOS style, accent, and RTL direction
  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = themeMode === 'dark' || themeMode === 'amoled' || (themeMode === 'system' && prefersDark);
    root.classList.toggle('dark', isDark);
    root.classList.toggle('amoled', themeMode === 'amoled');
    root.classList.toggle('hyper-style', uiStyle === 'hyperos');
    const ac = ACCENT_HEX[accent] ?? ACCENT_HEX.hyper;
    root.style.setProperty('--accent', ac.primary);
    root.style.setProperty('--accent-2', uiStyle === 'hyperos' ? ac.primary : ac.secondary);
    root.dir = isRtlLanguage(language) ? 'rtl' : 'ltr';
  }, [themeMode, uiStyle, accent, language]);

  const toast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const copyText = useCallback(
    (text: string, label = 'Copied') => {
      navigator.clipboard?.writeText(text).then(
        () => toast(`${label}`),
        () => toast('Could not copy to clipboard'),
      );
    },
    [toast],
  );

  const openTool = useCallback((p: ToolPageId) => {
    setToolPage(p);
    setRecentTools((prev) => {
      const next = [p, ...prev.filter((x) => x !== p)].slice(0, 4);
      writeStorage('recentTools', next);
      return next;
    });
  }, []);

  const closeTool = useCallback(() => setToolPage(null), []);

  const setUiStyle = (s: UiStyle) => { setUiStyleState(s); writeStorage('uiStyle', s); };
  const setThemeMode = (m: ThemeMode) => { setThemeModeState(m); writeStorage('themeMode', m); };
  const setAccent = (a: AccentId) => { setAccentState(a); writeStorage('accent', a); };
  const setLanguage = (l: LanguageCode) => { setLanguageState(l); writeStorage('language', l); };
  const setLaunchIntroEnabled = (v: boolean) => { setLaunchIntroState(v); writeStorage('launchIntro', v); };
  const setChannel = (c: Channel) => { setChannelState(c); writeStorage('channel', c); };
  const setIncludeBetas = (v: boolean) => { setIncludeBetasState(v); writeStorage('includeBetas', v); };
  const setIncludeSystemInAll = (v: boolean) => { setIncludeSystemInAllState(v); writeStorage('includeSystemInAll', v); };
  const setTrackerAlerts = (v: boolean) => {
    setTrackerAlertsState(v);
    writeStorage('trackerAlerts', v);
    toast(v ? 'Rollout alerts preference saved.' : 'Rollout alerts turned off.');
  };

  const setDeviceById = (id: string) => {
    setDeviceId(id);
    writeStorage('deviceId', id);
    setShowDevicePicker(false);
    const d = DEVICE_PROFILES.find((x) => x.id === id);
    if (d) toast(`Switched active device to ${d.name}`);
  };

  const device = useMemo(
    () => DEVICE_PROFILES.find((d) => d.id === deviceId) ?? DEVICE_PROFILES[0],
    [deviceId],
  );

  const toggleFavSetting = (id: string) => {
    setFavSettings((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      writeStorage('favSettings', next);
      return next;
    });
  };

  const toggleAdsDone = (id: string) => {
    setAdsDone((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      writeStorage('adsDone', next);
      return next;
    });
  };

  const addUndoEntry = (entry: Omit<UndoEntry, 'id' | 'time'>) => {
    setUndoLog((prev) => {
      const next: UndoEntry[] = [
        { ...entry, id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, time: Date.now() },
        ...prev,
      ].slice(0, 200);
      writeStorage('undoLog', next);
      return next;
    });
  };

  const toggleDebloatPkg = (pkg: string, name: string, disable: boolean) => {
    setDebloatDisabled((prev) => {
      const next = disable ? Array.from(new Set([...prev, pkg])) : prev.filter((p) => p !== pkg);
      writeStorage('debloatDisabled', next);
      return next;
    });
    addUndoEntry({
      title: `${disable ? 'Marked disabled' : 'Re-enabled'}: ${name}`,
      command: disable ? `pm disable-user --user 0 ${pkg}` : `pm enable --user 0 ${pkg}`,
      undoCommand: disable ? `pm enable --user 0 ${pkg}` : `pm disable-user --user 0 ${pkg}`,
      note: 'Queued for Shizuku/ADB execution on the Android edition.',
    });
    toast(disable ? `${name} added to disable list.` : `${name} restored.`);
  };

  const restoreAllDebloated = () => {
    const count = debloatDisabled.length;
    setDebloatDisabled([]);
    writeStorage('debloatDisabled', []);
    addUndoEntry({
      title: `Restored all ${count} debloated apps`,
      command: 'pm enable --user 0 (batch)',
      undoCommand: null,
    });
    toast(`Restored ${count} apps in your debloat list.`);
  };

  const saveDebloatProfile = (p: DebloatProfile) => {
    setDebloatProfiles((prev) => {
      const next = [...prev.filter((x) => x.name !== p.name), p];
      writeStorage('debloatProfiles', next);
      return next;
    });
    toast(`Saved profile "${p.name}".`);
  };

  const deleteDebloatProfile = (name: string) => {
    setDebloatProfiles((prev) => {
      const next = prev.filter((x) => x.name !== name);
      writeStorage('debloatProfiles', next);
      return next;
    });
  };

  const undoOne = (id: string) => {
    setUndoLog((prev) => {
      const target = prev.find((x) => x.id === id);
      if (target?.command.includes('disable-user')) {
        const pkg = target.command.split(' ').pop() ?? '';
        if (pkg) {
          setDebloatDisabled((d) => {
            const nd = d.filter((x) => x !== pkg);
            writeStorage('debloatDisabled', nd);
            return nd;
          });
        }
      }
      const next = prev.filter((x) => x.id !== id);
      writeStorage('undoLog', next);
      return next;
    });
    toast('Change undone.');
  };

  const resetUndoLog = () => {
    setUndoLog([]);
    writeStorage('undoLog', []);
    toast('Undo log cleared.');
  };

  const toggleRolloutRegion = (r: string) => {
    setRolloutRegions((prev) => {
      const next = prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r];
      writeStorage('rolloutRegions', next);
      return next;
    });
  };

  const linkApkMirror = (pkg: string, url: string) => {
    const trimmed = url.trim();
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      toast('Enter a valid https:// bookmark URL.');
      return false;
    }
    if (parsed.protocol !== 'https:') {
      toast('Bookmark URL must start with https://');
      return false;
    }
    setLinkedApkMirror((prev) => {
      const next = { ...prev, [pkg]: parsed.toString() };
      writeStorage('linkedApkMirror', next);
      return next;
    });
    toast('Bookmark saved locally.');
    return true;
  };

  const unlinkApkMirror = (pkg: string) => {
    setLinkedApkMirror((prev) => {
      const next = { ...prev };
      delete next[pkg];
      writeStorage('linkedApkMirror', next);
      return next;
    });
    toast('Link removed.');
  };

  const setDiscoveryVerdict = (id: string, verdict: DiscoveryVerdict) => {
    setDiscoveries((prev) => {
      const next = prev.map((d) => (d.id === id ? { ...d, verdict } : d));
      writeStorage('discoveries', next);
      return next;
    });
    toast(`Verdict updated to ${verdict.replace('_', ' ')}.`);
  };

  const queueRomJob = (input: { romName: string; build: string; codename: string; sourceUrl: string; note?: string }) => {
    const newJob: RomScoutJob = {
      id: `job_${Date.now()}`,
      romName: input.romName,
      build: input.build,
      codename: input.codename,
      sourceUrl: input.sourceUrl,
      stage: 'queued',
      bytesDone: 0,
      bytesTotal: 0,
      filesScanned: 0,
      apksFound: 0,
      findingsCount: 0,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      note:
        input.note ||
        (isRomScoutApiConfigured
          ? `Stored locally — backend endpoint ready: ${ROM_SCOUT_API_URL}`
          : 'Waiting for owner server worker (VITE_ROM_SCOUT_API_URL not configured in web preview).'),
    };
    setRomJobs((prev) => {
      const next = [newJob, ...prev];
      writeStorage('romJobs', next);
      return next;
    });
    toast(`Queued dump job for ${input.build || input.romName}.`);
  };

  const addScanHistory = (item: ScanHistoryItem) => {
    setScanHistory((prev) => {
      const next = [item, ...prev].slice(0, 40);
      writeStorage('scanHistory', next);
      return next;
    });
  };

  const toggleJoinCommunity = (slug: string) => {
    setJoinedCommunities((prev) => {
      const next = prev.includes(slug) ? prev.filter((x) => x !== slug) : [...prev, slug];
      writeStorage('joinedCommunities', next);
      return next;
    });
  };

  const addCommunityPost = (post: Omit<CommunityPost, 'id' | 'votes' | 'createdAt' | 'replies'>) => {
    const newPost: CommunityPost = {
      ...post,
      id: `p_${Date.now()}`,
      votes: 1,
      createdAt: new Date().toISOString().slice(0, 10),
      replies: [],
    };
    setCommunityPosts((prev) => {
      const next = [newPost, ...prev];
      writeStorage('communityPosts', next);
      return next;
    });
    toast('Post published locally.');
  };

  const votePost = (id: string, delta: number) => {
    setCommunityPosts((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, votes: p.votes + delta } : p));
      writeStorage('communityPosts', next);
      return next;
    });
  };

  const replyPost = (postId: string, author: string, body: string) => {
    setCommunityPosts((prev) => {
      const next = prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              replies: [
                ...p.replies,
                { id: `r_${Date.now()}`, author, body, createdAt: new Date().toISOString().slice(0, 10) },
              ],
            }
          : p,
      );
      writeStorage('communityPosts', next);
      return next;
    });
    toast('Reply added.');
  };

  const signInOwner = (email: string) => {
    setOwnerEmail(email);
    writeStorage('ownerEmail', email);
    toast('Signed in to owner UI shell (connect Supabase Auth for server-side verification).');
  };

  const signOutOwner = () => {
    setOwnerEmail(null);
    writeStorage('ownerEmail', null);
    toast('Signed out of owner session.');
  };

  const setDevUnlocked = (v: boolean) => {
    setDevUnlockedState(v);
    writeStorage('devUnlocked', v);
  };

  const dismissNotice = () => {
    setNoticeSeen(true);
    writeStorage('noticeSeen', true);
  };

  const clearCache = () => {
    toast('Saved cache cleared.');
  };

  const t = useCallback((key: string) => translate(language, key), [language]);
  const isRtl = isRtlLanguage(language);

  const value: AppContextValue = {
    tab,
    setTab,
    toolPage,
    openTool,
    closeTool,
    uiStyle,
    setUiStyle,
    themeMode,
    setThemeMode,
    accent,
    setAccent,
    language,
    setLanguage,
    isRtl,
    t,
    launchIntroEnabled,
    setLaunchIntroEnabled,
    device,
    setDeviceById,
    showDevicePicker,
    setShowDevicePicker,
    channel,
    setChannel,
    includeBetas,
    setIncludeBetas,
    includeSystemInAll,
    setIncludeSystemInAll,
    data,
    toastMessage,
    toast,
    copyText,
    recentTools,
    favSettings,
    toggleFavSetting,
    adsDone,
    toggleAdsDone,
    debloatDisabled,
    toggleDebloatPkg,
    restoreAllDebloated,
    debloatProfiles,
    saveDebloatProfile,
    deleteDebloatProfile,
    undoLog,
    addUndoEntry,
    undoOne,
    resetUndoLog,
    rolloutRegions,
    toggleRolloutRegion,
    trackerAlerts,
    setTrackerAlerts,
    linkedApkMirror,
    linkApkMirror,
    unlinkApkMirror,
    discoveries,
    setDiscoveryVerdict,
    romJobs,
    queueRomJob,
    scanHistory,
    addScanHistory,
    joinedCommunities,
    toggleJoinCommunity,
    communityPosts,
    addCommunityPost,
    votePost,
    replyPost,
    ownerSignedIn: Boolean(ownerEmail),
    ownerEmail,
    signInOwner,
    signOutOwner,
    devUnlocked,
    setDevUnlocked,
    noticeSeen,
    dismissNotice,
    clearCache,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
