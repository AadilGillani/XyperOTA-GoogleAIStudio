/**
 * Client-side binary inspector for APK / ZIP / DEX files.
 * Extracts printable ASCII/UTF-8 strings safely inside the browser (no upload required),
 * checks for known Xiaomi codenames, tracker SDK signatures, and Android permissions.
 */

export interface ApkInspectionResult {
  fileName: string;
  fileSizeBytes: number;
  sha256: string;
  md5: string;
  magicType: 'ZIP/APK' | 'DEX' | 'Binary/Other';
  totalStrings: number;
  sampleStrings: string[];
  codenameHits: string[];
  trackerHits: Array<{ name: string; pattern: string }>;
  permissionHits: string[];
  packageHints: string[];
  hexPreview: string;
  smaliPreview: string[];
  dexEntries: string[];
}

const TRACKER_SIGNATURES: Array<{ name: string; pattern: string }> = [
  { name: 'Google Firebase Analytics', pattern: 'com.google.firebase.analytics' },
  { name: 'Google Crashlytics', pattern: 'com.google.firebase.crashlytics' },
  { name: 'Google AdMob', pattern: 'com.google.android.gms.ads' },
  { name: 'Meta / Facebook SDK', pattern: 'com.facebook.appevents' },
  { name: 'Xiaomi OneTrack', pattern: 'com.xiaomi.onetrack' },
  { name: 'Xiaomi Analytics / MSA', pattern: 'com.miui.analytics' },
  { name: 'AppsFlyer', pattern: 'com.appsflyer' },
  { name: 'Adjust', pattern: 'com.adjust.sdk' },
  { name: 'Sentry', pattern: 'io.sentry' },
  { name: 'Bugly', pattern: 'com.tencent.bugly' },
  { name: 'ByteDance / Pangle', pattern: 'com.bytedance.sdk' },
  { name: 'Unity Ads', pattern: 'com.unity3d.ads' },
];

const KNOWN_PERMISSIONS = [
  'android.permission.CAMERA',
  'android.permission.RECORD_AUDIO',
  'android.permission.ACCESS_FINE_LOCATION',
  'android.permission.ACCESS_COARSE_LOCATION',
  'android.permission.READ_CONTACTS',
  'android.permission.READ_SMS',
  'android.permission.READ_PHONE_STATE',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.REQUEST_INSTALL_PACKAGES',
  'android.permission.QUERY_ALL_PACKAGES',
  'android.permission.SYSTEM_ALERT_WINDOW',
  'android.permission.PACKAGE_USAGE_STATS',
  'android.permission.WRITE_SECURE_SETTINGS',
];

const WATCH_CODENAMES = [
  'bianzhong', 'yongan', 'taian', 'springcm', 'dallas', 'chengde', 'kyanite', 'crest', 'meteor',
  'rothko', 'corot', 'dada', 'xuanyuan', 'kunzite', 'peridot', 'rodin', 'warhol', 'sanjose',
  'amethyst', 'malachite', 'aurora', 'chenfeng', 'manet', 'vermeer', 'degas', 'houji', 'shennong',
  'babylon', 'marble', 'garnet', 'zircon', 'duchamp', 'ruyi', 'goku',
];

export async function sha256Hex(buffer: ArrayBuffer): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function extractAsciiStrings(bytes: Uint8Array, minLen = 5, maxScanBytes = 6 * 1024 * 1024): string[] {
  const limit = Math.min(bytes.length, maxScanBytes);
  const found: string[] = [];
  let start = -1;
  for (let i = 0; i < limit; i++) {
    const b = bytes[i];
    const printable = b >= 32 && b <= 126;
    if (printable) {
      if (start === -1) start = i;
    } else {
      if (start !== -1 && i - start >= minLen && i - start <= 120) {
        let s = '';
        for (let j = start; j < i; j++) s += String.fromCharCode(bytes[j]);
        found.push(s);
        if (found.length >= 25000) break;
      }
      start = -1;
    }
  }
  return Array.from(new Set(found));
}

function buildHexPreview(bytes: Uint8Array, length = 256): string {
  const slice = bytes.slice(0, length);
  const lines: string[] = [];
  for (let i = 0; i < slice.length; i += 16) {
    const addr = i.toString(16).padStart(6, '0');
    const row = slice.slice(i, i + 16);
    const hex = Array.from(row).map((b) => b.toString(16).padStart(2, '0')).join(' ');
    const ascii = Array.from(row).map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.')).join('');
    lines.push(`${addr}  ${hex.padEnd(47, ' ')}  ${ascii}`);
  }
  return lines.join('\n');
}

function findZipEntries(bytes: Uint8Array): string[] {
  // Scan local file headers (PK\x03\x04) for quick entry listing without external ZIP library
  const entries: string[] = [];
  const limit = Math.min(bytes.length - 30, 8 * 1024 * 1024);
  for (let i = 0; i < limit; i++) {
    if (bytes[i] === 0x50 && bytes[i + 1] === 0x4b && bytes[i + 2] === 0x03 && bytes[i + 3] === 0x04) {
      const nameLen = bytes[i + 26] | (bytes[i + 27] << 8);
      if (nameLen > 0 && nameLen < 180 && i + 30 + nameLen <= bytes.length) {
        let name = '';
        let ok = true;
        for (let j = 0; j < nameLen; j++) {
          const c = bytes[i + 30 + j];
          if (c < 32 || c > 126) { ok = false; break; }
          name += String.fromCharCode(c);
        }
        if (ok && !entries.includes(name)) entries.push(name);
        if (entries.length >= 250) break;
      }
    }
  }
  return entries;
}

export async function inspectBinaryFile(file: File, md5Hex: string): Promise<ApkInspectionResult> {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const sha = await sha256Hex(buf);

  let magicType: ApkInspectionResult['magicType'] = 'Binary/Other';
  if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b) {
    magicType = 'ZIP/APK';
  } else if (bytes.length >= 4 && bytes[0] === 0x64 && bytes[1] === 0x65 && bytes[2] === 0x78 && bytes[3] === 0x0a) {
    magicType = 'DEX';
  }

  const strings = extractAsciiStrings(bytes);
  const joinedLower = strings.join('\n').toLowerCase();

  const codenameHits = WATCH_CODENAMES.filter((cn) => {
    const re = new RegExp(`\\b${cn}\\b`, 'i');
    return re.test(joinedLower);
  });

  const trackerHits = TRACKER_SIGNATURES.filter((t) => joinedLower.includes(t.pattern.toLowerCase()));
  const permissionHits = KNOWN_PERMISSIONS.filter((p) => joinedLower.includes(p.toLowerCase()));
  const packageHints = Array.from(
    new Set(
      strings.filter((s) => /^(com|org|miui)\.[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*){1,3}$/.test(s)),
    ),
  ).slice(0, 24);

  const dexEntries = magicType === 'ZIP/APK' ? findZipEntries(bytes) : magicType === 'DEX' ? [file.name] : [];

  const smaliPreview = strings
    .filter((s) => s.includes('Lcom/') || s.includes('Lmiui/') || s.includes('Lorg/'))
    .slice(0, 18)
    .map((s) => `.class public ${s.replace(/^.*?(L[a-zA-Z0-9_/$]+;).*$/, '$1')}`);

  return {
    fileName: file.name,
    fileSizeBytes: file.size,
    sha256: sha,
    md5: md5Hex,
    magicType,
    totalStrings: strings.length,
    sampleStrings: strings.slice(0, 60),
    codenameHits,
    trackerHits,
    permissionHits,
    packageHints,
    hexPreview: buildHexPreview(bytes, 256),
    smaliPreview: smaliPreview.length > 0 ? smaliPreview : strings.slice(0, 8).map((s) => `const-string v0, "${s.replace(/"/g, "'")}"`),
    dexEntries,
  };
}
