const { defineConfig, devices } = require('@playwright/test');

const desktop = { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } };
const mobile = { ...devices['Pixel 5'], viewport: { width: 390, height: 844 } };

// The new Astro site (web/), tested as built. Its map needs WebGL, which machines
// without a graphics card only offer in software.
const web = (name, device) => ({
  name,
  testIgnore: 'story-map.spec.js',
  use: { ...device, baseURL: 'http://127.0.0.1:4174', launchOptions: { args: ['--enable-unsafe-swiftshader'] } },
});

module.exports = defineConfig({
  testDir: './web/tests',
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173/web/story-map/',
    reducedMotion: 'reduce',
    trace: 'on-first-retry',
  },
  webServer: [
    {
      command: 'python3 -m http.server 4173 --bind 127.0.0.1',
      url: 'http://127.0.0.1:4173/web/story-map/',
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npm run web:build && python3 -m http.server 4174 --bind 127.0.0.1 --directory dist/web 2>/dev/null',
      url: 'http://127.0.0.1:4174/chapters/livery/',
      reuseExistingServer: !process.env.CI,
    },
  ],
  projects: [
    { name: 'desktop', testMatch: 'story-map.spec.js', use: desktop },
    { name: 'mobile', testMatch: 'story-map.spec.js', use: mobile },
    web('web-desktop', desktop),
    web('web-mobile', mobile),
  ],
});
