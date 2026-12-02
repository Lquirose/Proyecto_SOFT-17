// @ts-check
const { defineConfig, devices } = require('@playwright/test');
const env = require('./e2e/config/environment');

module.exports = defineConfig({
  testDir: './e2e/specs',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  timeout: 30_000,
  expect: { timeout: 7_000 }, // espera explícita máxima de cada assertion
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'e2e/reports/html' }],
  ],
  outputDir: 'e2e/reports/artifacts',
  use: {
    baseURL: env.baseURL,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],

  // Levanta API + frontend si no están corriendo (si ya corren con `npm run dev`, los reutiliza).
  webServer: [
    {
      command: 'node src/server.js',
      url: `${env.apiURL}/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
      env: {
        PORT: '3000',
        MONGODB_URI: env.mongoURI,
        JWT_SECRET: process.env.JWT_SECRET || 'e2e-secret',
      },
    },
    {
      command: 'npm --prefix distrito-cosmetico-frontend run dev -- --port 5173 --strictPort',
      url: env.baseURL,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});
