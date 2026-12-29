const rawRomScoutUrl = (import.meta.env.VITE_ROM_SCOUT_API_URL ?? '')
  .trim()
  .replace(/\/+$/, '');
const rawGa4Id = (import.meta.env.VITE_GA4_ID ?? '').trim();
const rawAdsenseClient = (import.meta.env.VITE_ADSENSE_CLIENT ?? '').trim();

function normalizeHttpsUrl(value: string): string {
  if (!value) return '';
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:') {
      return parsed.toString().replace(/\/+$/, '');
    }
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return parsed.toString().replace(/\/+$/, '');
    }
    return '';
  } catch {
    return '';
  }
}

export const ROM_SCOUT_API_URL = normalizeHttpsUrl(rawRomScoutUrl);
export const isRomScoutApiConfigured = Boolean(ROM_SCOUT_API_URL);

export const GA4_ID = /^G-[A-Z0-9]+$/i.test(rawGa4Id) ? rawGa4Id : '';
export const isGa4Configured = Boolean(GA4_ID);

export const ADSENSE_CLIENT = /^ca-pub-\d{10,}$/i.test(rawAdsenseClient)
  ? rawAdsenseClient
  : '';
export const isAdsenseConfigured = Boolean(ADSENSE_CLIENT);

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initialized = false;

export function initPublicAnalyticsAndAds(): void {
  if (initialized || typeof document === 'undefined') return;
  initialized = true;

  if (GA4_ID && !document.querySelector('script[data-xyper-ga4]')) {
    const gaScript = document.createElement('script');
    gaScript.async = true;
    gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`;
    gaScript.setAttribute('data-xyper-ga4', GA4_ID);
    document.head.appendChild(gaScript);

    window.dataLayer = window.dataLayer ?? [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID);
  }

  if (ADSENSE_CLIENT && !document.querySelector('script[data-xyper-adsense]')) {
    const adsScript = document.createElement('script');
    adsScript.async = true;
    adsScript.crossOrigin = 'anonymous';
    adsScript.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE_CLIENT)}`;
    adsScript.setAttribute('data-xyper-adsense', ADSENSE_CLIENT);
    document.head.appendChild(adsScript);
  }
}
