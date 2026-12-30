interface EnvConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  apiBaseUrl: string;
  googleWebClientId: string;
  easProjectId: string;
  sentryDsn: string;
  geocoderUrl: string;
  appEnv: 'development' | 'staging' | 'production';
  isDev: boolean;
  isProd: boolean;
}

// Expo inlines EXPO_PUBLIC_* into release builds only for literal `process.env.NAME`
// references. A computed lookup (`process.env[key]`) works on the dev server but is
// empty in an APK/IPA, so every variable is spelled out below.

export const env: EnvConfig = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHED_KEY ?? '',
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://api.example.com',
  googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
  easProjectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID ?? '',
  sentryDsn: process.env.EXPO_PUBLIC_SENTRY_DSN ?? '',
  geocoderUrl: process.env.EXPO_PUBLIC_GEOCODER_URL ?? 'https://nominatim.openstreetmap.org/search',
  appEnv: (process.env.EXPO_PUBLIC_APP_ENV ?? 'development') as EnvConfig['appEnv'],
  get isDev() {
    return this.appEnv === 'development';
  },
  get isProd() {
    return this.appEnv === 'production';
  },
};

export function validateEnv(): string[] {
  const warnings: string[] = [];
  if (!env.supabaseUrl) warnings.push('EXPO_PUBLIC_SUPABASE_URL is not set');
  if (!env.supabaseAnonKey) warnings.push('EXPO_PUBLIC_SUPABASE_PUBLISHED_KEY is not set');
  return warnings;
}
