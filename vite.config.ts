import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const fileEnv = loadEnv(mode, process.cwd(), '');
  const getPublicEnv = (key: string) =>
    (process.env[key] || fileEnv[key] || '').trim();

  return {
    plugins: [react(), tailwindcss()],
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(getPublicEnv('VITE_SUPABASE_URL')),
      'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': JSON.stringify(
        getPublicEnv('VITE_SUPABASE_PUBLISHABLE_KEY'),
      ),
      'import.meta.env.VITE_ROM_SCOUT_API_URL': JSON.stringify(
        getPublicEnv('VITE_ROM_SCOUT_API_URL'),
      ),
      'import.meta.env.VITE_GA4_ID': JSON.stringify(getPublicEnv('VITE_GA4_ID')),
      'import.meta.env.VITE_ADSENSE_CLIENT': JSON.stringify(
        getPublicEnv('VITE_ADSENSE_CLIENT'),
      ),
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true,
    },
    preview: {
      host: '0.0.0.0',
      port: 3000,
    },
  };
});
