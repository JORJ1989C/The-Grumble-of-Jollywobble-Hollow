import { defineConfig, devices } from '@playwright/test';
const exe = process.env.CHROME_PATH; // optional: use an installed Chrome instead of downloading one
const launchOptions = { executablePath: exe, args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] };
export default defineConfig({
  testDir: 'tests/e2e', timeout: 120000, retries: process.env.CI ? 1 : 0, reporter: [['list']],
  webServer: { command: 'npm run build && npx vite preview --port 4173', port: 4173, reuseExistingServer: true, timeout: 180000 },
  use: { baseURL: 'http://localhost:4173', launchOptions },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1100, height: 650 } } },
    { name: 'iphone', use: { ...devices['iPhone 14 Pro Max landscape'], defaultBrowserType: 'chromium', launchOptions } },
  ],
});
