import type { DecoderDataset, DeviceCodeEntry } from '../types/xyper';

export interface ParsedRomBuild {
  raw: string;
  isValid: boolean;
  isHyperOs: boolean;
  numbers: number[];
  suffix: string;
  osLabel: string;
  androidLetter: string | null;
  androidVersion: number | null;
  deviceCode: string;
  regionCode: string;
  regionName: string;
  channelCode: string;
  isStable: boolean;
  sotaTag: string | null;
}

export const ANDROID_LETTERS: Record<string, number> = {
  J: 4, K: 4, L: 5, M: 6, N: 7, O: 8, P: 9, Q: 10, R: 11,
  S: 12, T: 13, U: 14, V: 15, W: 16, X: 17, Y: 18,
};

export const REGION_NAMES: Record<string, string> = {
  MI: 'Global',
  EU: 'EEA',
  IN: 'India',
  CN: 'China',
  RU: 'Russia',
  ID: 'Indonesia',
  TR: 'Turkey',
  TW: 'Taiwan',
  JP: 'Japan',
  KR: 'Korea',
  LM: 'Latin America',
  TH: 'Thailand',
  MX: 'Mexico',
};

const SERIES_NAMES: Record<string, string> = {
  PN: 'Xiaomi number series',
  PY: 'Xiaomi Civi',
  PX: 'Xiaomi MIX Fold',
  PC: 'POCO',
  RA: 'Redmi Note',
  RK: 'Redmi K (and POCO F rebrands)',
  RN: 'Redmi number and A series',
  RP: 'Tablet (Xiaomi, Redmi or POCO Pad)',
  RT: 'Redmi Turbo',
  PT: 'Xiaomi T series',
};

const MODEL_LAST_LETTER: Record<string, string> = {
  G: 'Global',
  C: 'China',
  I: 'India',
  L: 'Latin America',
  R: 'Japan',
  Y: 'Global with NFC',
  O: 'Global with NFC',
  T: 'China Mobile (older) or Thailand',
  E: 'China or Europe (older models)',
  A: 'China and Global combined (2018 models)',
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const ROM_REGEX = /^(OS|V)(\d+(?:\.\d+){2,3})\.([A-Z]{7})$/;

export function parseRomBuild(rawInput: string): ParsedRomBuild {
  const clean = rawInput.trim().toUpperCase();
  const sotaMatch = clean.match(/\.([CD]\d{2})$/);
  const sotaTag = sotaMatch ? sotaMatch[1] : null;
  const base = clean
    .replace(sotaTag ? `.${sotaTag}` : '', '')
    .split('.PRE')[0]
    .split('-')[0];
  const m = base.match(ROM_REGEX);
  if (!m) {
    return {
      raw: rawInput.trim(),
      isValid: false,
      isHyperOs: false,
      numbers: [],
      suffix: '',
      osLabel: rawInput.trim(),
      androidLetter: null,
      androidVersion: null,
      deviceCode: '',
      regionCode: '',
      regionName: 'Unknown',
      channelCode: '',
      isStable: false,
      sotaTag,
    };
  }
  const isHyperOs = m[1] === 'OS';
  const numbers = m[2].split('.').map((n) => parseInt(n, 10)).filter((n) => !Number.isNaN(n));
  const suffix = m[3];
  const androidLetter = suffix[0] ?? null;
  const androidVersion = androidLetter ? (ANDROID_LETTERS[androidLetter] ?? null) : null;
  const deviceCode = suffix.length >= 3 ? suffix.slice(1, 3) : '';
  const regionCode = suffix.length >= 5 ? suffix.slice(3, 5) : '';
  const channelCode = suffix.length >= 7 ? suffix.slice(5, 7) : '';
  const osLabel = isHyperOs
    ? `HyperOS ${numbers[0] ?? 0}.${numbers[1] ?? 0}`
    : `MIUI ${numbers[0] ?? 0}`;
  return {
    raw: clean,
    isValid: true,
    isHyperOs,
    numbers,
    suffix,
    osLabel,
    androidLetter,
    androidVersion,
    deviceCode,
    regionCode,
    regionName: REGION_NAMES[regionCode] ?? (regionCode || 'Unknown'),
    channelCode,
    isStable: channelCode === 'XM',
    sotaTag,
  };
}

export function compareVersions(a: string | number[], b: string | number[]): number {
  const numsA = Array.isArray(a) ? a : a.split(/[^0-9]+/).filter(Boolean).map(Number);
  const numsB = Array.isArray(b) ? b : b.split(/[^0-9]+/).filter(Boolean).map(Number);
  const len = Math.max(numsA.length, numsB.length);
  for (let i = 0; i < len; i++) {
    const da = numsA[i] ?? 0;
    const db = numsB[i] ?? 0;
    if (da !== db) return da - db;
  }
  return 0;
}

export interface DecodePill {
  token: string;
  label: string;
  tip: string;
  kind: number;
  sure: boolean;
}

export function decodeBuildToPills(
  input: string,
  decoder: DecoderDataset | null,
  codesMap: Map<string, DeviceCodeEntry>,
): DecodePill[] | null {
  const b = parseRomBuild(input);
  if (!b.isValid) return null;
  const pills: DecodePill[] = [];
  pills.push({
    token: b.isHyperOs ? `OS${b.numbers[0] ?? ''}` : `V${b.numbers[0] ?? ''}`,
    label: b.osLabel,
    tip: b.isHyperOs
      ? 'HyperOS, Xiaomi’s system since late 2023. The first number is the HyperOS major version.'
      : 'MIUI, Xiaomi’s previous operating system. The first number is the MIUI version.',
    kind: 0,
    sure: true,
  });
  pills.push({
    token: b.numbers.slice(1).join('.'),
    label: `Build ${b.numbers.join('.')}`,
    tip: 'The build’s own version number. A higher number is a newer build in the same line.',
    kind: 0,
    sure: true,
  });
  if (b.androidLetter) {
    const aLabel = decoder?.android_letters?.[b.androidLetter] ?? (b.androidVersion ? `Android ${b.androidVersion}` : 'Unknown letter');
    pills.push({
      token: b.androidLetter,
      label: aLabel,
      tip: 'The first letter after the dot encodes the Android base version for this build.',
      kind: 1,
      sure: true,
    });
  }
  if (b.deviceCode) {
    const entry = codesMap.get(b.deviceCode);
    const devs = entry?.devices?.join(', ');
    const cods = entry?.codenames?.join(', ');
    pills.push({
      token: b.deviceCode,
      label: devs ? devs.split(',')[0].trim() : 'Device code',
      tip: `Two-letter device identifier shared by every build of this hardware.${devs ? ` Assigned to: ${devs}${cods ? ` (${cods})` : ''}.` : ' Not listed in current public code table yet.'}`,
      kind: 2,
      sure: true,
    });
  }
  if (b.regionCode) {
    const regInfo = decoder?.regions?.[b.regionCode];
    const name = regInfo?.[0] ?? REGION_NAMES[b.regionCode] ?? 'Unknown region';
    const note = regInfo?.[1] ?? '';
    pills.push({
      token: b.regionCode,
      label: name,
      tip: `Target market region. ${note} ${decoder?.cross_flash ?? ''}`.trim(),
      kind: 3,
      sure: true,
    });
  }
  if (b.channelCode) {
    const chInfo = decoder?.channels?.[b.channelCode];
    const label = chInfo?.[0] ?? (b.channelCode === 'DC' || b.channelCode === 'DX' ? 'Beta / dev build' : 'Carrier / special build');
    pills.push({
      token: b.channelCode,
      label,
      tip: chInfo?.[1] || 'The last two letters identify unlocked factory vs carrier or test channel.',
      kind: 4,
      sure: !label.toLowerCase().includes('unconfirmed'),
    });
  }
  if (b.sotaTag) {
    pills.push({
      token: b.sotaTag,
      label: b.sotaTag.startsWith('C') ? 'Super-OTA tag (reported)' : 'Unconfirmed ending',
      tip: b.sotaTag.startsWith('C')
        ? (decoder?.sota || 'Extra ending seen on newer HyperOS builds. Not officially confirmed by Xiaomi.')
        : 'Meaning of D-prefixed endings is not yet confirmed by multiple sources.',
      kind: 5,
      sure: false,
    });
  }
  return pills;
}

export function decodeModelToPills(
  input: string,
  decoder: DecoderDataset | null,
): DecodePill[] | null {
  const m = input.trim().toUpperCase().replace(/\s+/g, '');
  if (!m) return null;

  // SoftBank Japan model: A402XM
  const sb = m.match(/^A(\d)(\d{2})XM$/);
  if (sb) {
    const known = decoder?.jp_models?.[m];
    return [
      {
        token: `A${sb[1]}${sb[2]}`,
        label: known ? known[0] : 'SoftBank model',
        tip: known ? `Japan SoftBank carrier variant (${known[0]}).` : 'SoftBank (Japan) carrier model number sequence.',
        kind: 0,
        sure: true,
      },
      { token: 'XM', label: 'Xiaomi maker code', tip: 'SoftBank uses XM to identify Xiaomi devices.', kind: 2, sure: true },
      { token: 'JP', label: 'Japan', tip: 'Sold exclusively through SoftBank carrier in Japan.', kind: 3, sure: true },
    ];
  }

  // au KDDI Japan model: XIG01
  const au = m.match(/^XIG(\d{2})$/);
  if (au) {
    const known = decoder?.jp_models?.[m];
    return [
      { token: 'XIG', label: 'au (KDDI) prefix', tip: 'Japan au (KDDI) carrier prefix for Xiaomi phones.', kind: 0, sure: true },
      { token: au[1], label: known ? known[0] : `Series #${au[1]}`, tip: 'Sequential number in au Japan’s Xiaomi lineup.', kind: 2, sure: true },
    ];
  }

  // Newer style with series letters: 2407FPN8EG
  const newer = m.match(/^(\d{2})(\d{2})([0-9A-F])(PN|PY|PX|PC|RA|RK|RN|RP|RT|PT)([0-9A-Z]{1,2})([A-Z])$/);
  if (newer) {
    const [, yy, mm, hex, series, tail, reg] = newer;
    const monthNum = parseInt(mm, 10);
    if (monthNum >= 1 && monthNum <= 12) {
      return [
        { token: `${yy}${mm}`, label: `${MONTHS[monthNum - 1]} 20${yy}`, tip: 'Approximate certification month and year.', kind: 0, sure: true },
        { token: hex, label: 'Internal index', tip: 'Internal revision/index character.', kind: 1, sure: true },
        { token: series, label: SERIES_NAMES[series] ?? 'Series', tip: 'Two-letter product line identifier.', kind: 2, sure: true },
        { token: tail, label: 'Model ID', tip: 'Internal Xiaomi hardware variant identifier.', kind: 4, sure: true },
        { token: reg, label: MODEL_LAST_LETTER[reg] ?? 'Region letter', tip: 'Target sales region or NFC variant indicator.', kind: 3, sure: true },
      ];
    }
  }

  // Older M-prefix style: M2012K11AG
  const older = m.match(/^M(\d{2})(\d{2})([A-Z0-9]+?)([A-Z])$/);
  if (older) {
    const [, yy, mm, code, reg] = older;
    const monthNum = parseInt(mm, 10);
    return [
      { token: 'M', label: 'Mobile phone', tip: 'Prefix used on Xiaomi models prior to mid-2021.', kind: 0, sure: true },
      { token: `${yy}${mm}`, label: monthNum >= 1 && monthNum <= 12 ? `${MONTHS[monthNum - 1]} 20${yy}` : `20${yy}/${mm}`, tip: 'Certification year and month.', kind: 1, sure: true },
      { token: code, label: 'Internal code', tip: 'Internal Xiaomi project / hardware code.', kind: 2, sure: true },
      { token: reg, label: MODEL_LAST_LETTER[reg] ?? 'Region letter', tip: 'Target sales market suffix.', kind: 3, sure: true },
    ];
  }

  // 2026 China short format: M261DB
  const cn2026 = m.match(/^M(\d{3})([A-Z]{2})$/);
  if (cn2026) {
    return [
      { token: 'M', label: '2026+ China format', tip: 'Short model format seen on newer 2026 China models.', kind: 0, sure: false },
      { token: cn2026[1], label: 'Sequence', tip: 'Internal numeric sequence.', kind: 2, sure: false },
      { token: cn2026[2], label: 'Variant', tip: 'Two-letter internal suffix.', kind: 4, sure: false },
    ];
  }

  // Generic modern style: 23078PND5G
  const gen = m.match(/^(\d{2})(\d{2})([A-Z0-9]{3,6}?)([A-Z])$/);
  if (gen) {
    const [, yy, mm, code, reg] = gen;
    const monthNum = parseInt(mm, 10);
    if (monthNum >= 1 && monthNum <= 12) {
      return [
        { token: `${yy}${mm}`, label: `${MONTHS[monthNum - 1]} 20${yy}`, tip: 'Approximate certification month and year.', kind: 0, sure: true },
        { token: code, label: 'Internal code', tip: 'Internal hardware identifier.', kind: 2, sure: true },
        { token: reg, label: MODEL_LAST_LETTER[reg] ?? 'Region letter', tip: 'Target sales market suffix.', kind: 3, sure: true },
      ];
    }
  }

  return null;
}
