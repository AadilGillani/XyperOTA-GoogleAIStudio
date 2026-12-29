/**
 * Typed NativeBridge contract for XyperOTA (com.aadil.turboenhancer / .full).
 * In web/AI Studio preview, native Android APIs cleanly report 'web_unavailable'
 * rather than faking Shizuku, PackageManager, JADX, or server ROM dump execution.
 * When wrapped with Capacitor/Kotlin, register window.XyperNative to enable live ops.
 */

export type BridgeMode = 'web' | 'native_android';

export interface NativeCapability {
  id: string;
  label: string;
  available: boolean;
  requires: 'none' | 'shizuku' | 'android_api' | 'server_worker' | 'play_billing';
  detail: string;
}

export interface XyperNativeInterface {
  isNative: boolean;
  edition?: 'play' | 'full';
  appVersion?: string;
  hasShizuku?: () => Promise<boolean>;
  scanInstalledPackages?: () => Promise<Array<{ packageName: string; versionName: string; isSystem: boolean }>>;
  verifyApkSignature?: (path: string) => Promise<{ sha256: string; matchesInstalled: boolean }>;
  decompileDexToJava?: (path: string) => Promise<{ status: string }>;
  launchActivity?: (pkg: string, className: string) => Promise<boolean>;
  getDeviceBatteryInfo?: () => Promise<{ tempC?: number; cycleCount?: number; health?: string }>;
}

declare global {
  interface Window {
    XyperNative?: XyperNativeInterface;
  }
}

export function getBridgeMode(): BridgeMode {
  return typeof window !== 'undefined' && window.XyperNative?.isNative
    ? 'native_android'
    : 'web';
}

export function getNativeCapabilities(
  hasRomScoutServer: boolean,
  hasSupabase: boolean,
): NativeCapability[] {
  const native = getBridgeMode() === 'native_android';
  return [
    {
      id: 'local_binary_inspector',
      label: 'APK / DEX / ELF / ZIP Local Inspector',
      available: true,
      requires: 'none',
      detail: 'Runs 100% locally in your browser using File API and Web Crypto.',
    },
    {
      id: 'exif_cleaner',
      label: 'Photo EXIF Privacy Cleaner',
      available: true,
      requires: 'none',
      detail: 'Strips GPS & camera metadata locally via Canvas re-encoding.',
    },
    {
      id: 'checksum_lab',
      label: 'MD5 / SHA-1 / SHA-256 Checksum Lab',
      available: true,
      requires: 'none',
      detail: 'Client-side cryptographic verification with spark-md5 & Web Crypto.',
    },
    {
      id: 'shizuku_ops',
      label: 'Shizuku Freeze / Debloat / App-Ops / Revoke',
      available: native,
      requires: 'shizuku',
      detail: native
        ? 'Connected via native Android shell with per-operation confirmation.'
        : 'Web exports copy-ready ADB scripts. Live execution runs in the native APK edition.',
    },
    {
      id: 'package_manager',
      label: 'Installed System-App Scan & APK Install',
      available: native,
      requires: 'android_api',
      detail: native
        ? 'Uses Android PackageManager & signature verification.'
        : 'Web provides file-picker scanning; installed-app enumeration runs in the APK edition.',
    },
    {
      id: 'jadx_pipeline',
      label: 'Full classes.dex → Smali → Java (JADX)',
      available: native || hasRomScoutServer,
      requires: 'server_worker',
      detail: hasRomScoutServer
        ? 'Server endpoint configured; full JADX/ROM dump runs on authenticated backend worker.'
        : 'Requires native build tools or an authenticated ROM Scout backend worker.',
    },
    {
      id: 'supabase_sync',
      label: 'Cross-Device Communities & Owner Auth',
      available: hasSupabase,
      requires: 'server_worker',
      detail: hasSupabase
        ? 'Supabase public environment variables detected.'
        : 'Local browser storage active until VITE_SUPABASE_URL & publishable key are injected.',
    },
    {
      id: 'play_billing',
      label: 'VIP $2 Ad-Free Tier (Play Billing)',
      available: native,
      requires: 'play_billing',
      detail: native
        ? 'Handled natively via Google Play Billing.'
        : 'Planned optional tier; never blocks safety or core update features.',
    },
  ];
}
