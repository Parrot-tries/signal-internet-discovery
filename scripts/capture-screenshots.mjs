import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { BASE_URL, findBrowser } from './browser.mjs';

/**
 * Captures real screenshots from the running app plus the static social card.
 * Usage: start the app (npm run dev or npm run preview), then run npm run screenshots.
 * Set SIGNAL_URL to capture a deployed URL instead (the social card is always local).
 */

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const screenshotsDir = path.join(root, 'screenshots');
fs.mkdirSync(screenshotsDir, { recursive: true });

try {
  const response = await fetch(BASE_URL);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
} catch (error) {
  console.error(`Cannot reach ${BASE_URL} (${error.message}). Start the app first with "npm run dev".`);
  process.exit(1);
}

const browser = await chromium.launch({ executablePath: findBrowser(), headless: true });

async function settle(page, ms = 900) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(ms);
}

async function shot(page, filename) {
  const target = path.join(screenshotsDir, filename);
  await page.screenshot({ path: target, type: 'png' });
  console.log(`Saved screenshots/${filename}`);
}

// ---------------------------------------------------------------------------
// Social preview card (static HTML -> public/og.png, 1200 x 630)
// ---------------------------------------------------------------------------
{
  const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const source = path.join(root, 'scripts', 'og-card.html');
  await page.goto(pathToFileURL(source).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  const target = path.join(root, 'public', 'og.png');
  await page.screenshot({ path: target, type: 'png' });
  console.log('Saved public/og.png');
  await context.close();
}

// ---------------------------------------------------------------------------
// Desktop screenshots (1440 x 1000)
// ---------------------------------------------------------------------------
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'The internet is bigger than you think.', level: 1 }).waitFor();
  await settle(page);
  await shot(page, 'desktop-home.png');

  // Featured section, scrolled fully into view.
  const featuredHeading = page.getByRole('heading', { name: /Worth a detour/ });
  await featuredHeading.evaluate((element) => {
    const top = element.getBoundingClientRect().top + window.scrollY - 110;
    window.scrollTo({ top, behavior: 'instant' });
  });
  await page.waitForTimeout(900);
  await shot(page, 'desktop-featured.png');

  await page.goto(`${BASE_URL}/explore`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Explore the archive.', level: 1 }).waitFor();
  await settle(page);
  await shot(page, 'discovery-explorer.png');

  await page.goto(`${BASE_URL}/discoveries/radio-garden`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Radio Garden', level: 1 }).waitFor();
  await settle(page);
  await shot(page, 'discovery-detail.png');

  await page.goto(`${BASE_URL}/submit`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: /Know a corner we missed/ }).waitFor();
  await settle(page);
  await shot(page, 'submit-discovery.png');

  // Saved collection: use real saved IDs so the page renders its populated state.
  await page.evaluate(() => {
    localStorage.setItem('signal.saved.v1', JSON.stringify(['radio-garden', 'are-na', 'marginalia-search']));
  });
  await page.goto(`${BASE_URL}/saved`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Saved for later.' }).waitFor();
  await settle(page);
  await shot(page, 'saved-collection.png');

  // Empty collection state is captured too, from the real empty LocalStorage state.
  await page.evaluate(() => localStorage.setItem('signal.saved.v1', JSON.stringify([])));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Nothing saved. Yet.' }).waitFor();
  await settle(page);
  await shot(page, 'saved-empty.png');

  await context.close();
}

// ---------------------------------------------------------------------------
// Mobile screenshots (390 x 844 at 2x)
// ---------------------------------------------------------------------------
{
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'The internet is bigger than you think.', level: 1 }).waitFor();
  await settle(page);
  await shot(page, 'mobile-home.png');

  await page.goto(`${BASE_URL}/explore`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Explore the archive.', level: 1 }).waitFor();
  await settle(page);
  await shot(page, 'mobile-explorer.png');

  await page.goto(`${BASE_URL}/discoveries/radio-garden`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Radio Garden', level: 1 }).waitFor();
  await settle(page);
  await shot(page, 'mobile-detail.png');

  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'The internet is bigger than you think.', level: 1 }).waitFor();
  await settle(page, 700);
  await page.locator('button[aria-controls="mobile-navigation"]').click();
  await page.locator('#mobile-navigation').waitFor({ state: 'visible' });
  await page.waitForTimeout(450);
  await shot(page, 'mobile-menu.png');

  await context.close();
}

await browser.close();
console.log('Screenshot capture complete.');
