const rawUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
const rawKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? '').trim();

function isValidSupabaseUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:') return true;
    return (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    );
  } catch {
    return false;
  }
}

export type SupabaseConfigIssue =
  | null
  | 'missing'
  | 'invalid_url'
  | 'secret_key_forbidden';

export const SUPABASE_URL = rawUrl;
export const SUPABASE_PUBLISHABLE_KEY = rawKey;

export const supabaseConfigIssue: SupabaseConfigIssue = (() => {
  if (!rawUrl || !rawKey) return 'missing';
  if (!isValidSupabaseUrl(rawUrl)) return 'invalid_url';
  if (rawKey.startsWith('sb_secret_')) return 'secret_key_forbidden';
  return null;
})();

export const isSupabaseConfigured = supabaseConfigIssue === null;
