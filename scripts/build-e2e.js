#!/usr/bin/env node

/**
 * Builds the web app for the browser tests against a backend that does not exist, then checks
 * that no real address from the developer's .env ended up in the bundle.
 */

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'node_modules', '.cache', 'kinly-e2e');
const FAKE_URL = 'https://fake.supabase.test';

const env = {
  ...process.env,
  EXPO_PUBLIC_SUPABASE_URL: FAKE_URL,
  EXPO_PUBLIC_SUPABASE_PUBLISHED_KEY: 'fake-key',
  EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID: 'fake-client',
  EXPO_PUBLIC_API_BASE_URL: 'https://fake.api.test',
  EXPO_PUBLIC_GEOCODER_URL: 'https://fake.geocoder.test/search',
  EXPO_PUBLIC_SENTRY_DSN: '',
  EXPO_PUBLIC_APP_ENV: 'development',
};

const args = ['expo', 'export', '--platform', 'web', '--output-dir', OUT, '--clear'];
const result = spawnSync('npx', args, { cwd: ROOT, env, stdio: 'inherit', shell: true });
if (result.status !== 0) process.exit(result.status ?? 1);

const files = fs
  .readdirSync(OUT, { recursive: true })
  .filter((file) => String(file).endsWith('.js'))
  .map((file) => fs.readFileSync(path.join(OUT, String(file)), 'utf-8'));

const envFile = path.join(ROOT, '.env');
const realUrl = fs.existsSync(envFile)
  ? /^EXPO_PUBLIC_SUPABASE_URL=["']?([^"'\r\n]+)/m.exec(fs.readFileSync(envFile, 'utf-8'))?.[1]
  : undefined;

if (!files.some((code) => code.includes(FAKE_URL))) {
  console.error('The test build does not use the fake backend.');
  process.exit(1);
}
if (realUrl && files.some((code) => code.includes(realUrl.trim()))) {
  console.error('The test build contains the real Supabase address from .env. Stopping.');
  process.exit(1);
}
console.log('Test build is ready and points only at the fake backend.');
