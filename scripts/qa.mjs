import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { BASE_URL, findBrowser, overflowReport, waitForCount } from './browser.mjs';

/**
 * Functional checks for SIGNAL against a running server.
 * Usage: npm run dev   (in another terminal)
 *        npm run qa
 * Set SIGNAL_URL to test another URL, for example a Vercel preview.
 */

const results = [];
let consoleErrors = [];
let pageErrors = [];
let failedRequests = [];

function normalize(text) {
  return text.replace(/\s+/g, ' ').trim();
}

async function check(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`PASS  ${name}`);
  } catch (error) {
    results.push({ name, ok: false, error });
    console.log(`FAIL  ${name}\n      ${String(error.message).split('\n')[0]}`);
  }
}

try {
  const response = await fetch(BASE_URL);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
} catch (error) {
  console.error(`Cannot reach ${BASE_URL} (${error.message}).`);
  console.error('Start the app first: npm run dev  — or  npm run preview  (then set SIGNAL_URL).');
  process.exit(1);
}

const browser = await chromium.launch({ executablePath: findBrowser(), headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
page.setDefaultTimeout(8000);

page.on('console', (message) => {
  if (message.type() !== 'error') return;
  const text = message.text();
  // GitHub Pages has no URL rewrites: on a project site, deep links and reloads
  // get 404.html with HTTP 404, and Chromium logs that document 404. Ignore it
  // only when the failing URL is the page itself, so missing assets still count.
  const source = message.location().url;
  const isDocument404Fallback = /the server responded with a status of 404/.test(text) && source === page.url();
  if (!isDocument404Fallback) consoleErrors.push(text);
});
page.on('pageerror', (error) => pageErrors.push(error.message));
page.on('requestfailed', (request) => {
  const url = request.url();
  // Hosting platforms can inject their own beacon (for example Cloudflare's
  // /cdn-cgi/rum) that aborts on navigation. Ignore platform paths, not app ones.
  const isPlatformPath = new URL(url).pathname.startsWith('/cdn-cgi/');
  if (url.startsWith(BASE_URL) && !isPlatformPath) {
    failedRequests.push(`${request.method()} ${url} — ${request.failure()?.errorText ?? 'failed'}`);
  }
});

// Path prefix for subpath hosts such as GitHub Pages (/signal-internet-discovery); empty for root hosts.
const basePath = new URL(BASE_URL).pathname.replace(/\/+$/, '');

const cards = page.locator('main article.discovery-card');
const tuningSection = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Tune the signal.' }) });

async function go(pathname) {
  await page.goto(`${BASE_URL}${pathname}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(520);
}

async function clearStorage() {
  await page.evaluate(() => {
    localStorage.removeItem('signal.saved.v1');
    localStorage.removeItem('signal.submissions.v1');
  });
}

// ---------------------------------------------------------------------------
// 1. Home / discovery page
// ---------------------------------------------------------------------------
await check('Home loads with the editorial headline, nav and seed archive', async () => {
  await go('/');
  assert.equal(normalize(await page.locator('h1').innerText()), 'The internet is bigger than you think.');
  assert.equal(await page.locator('header nav[aria-label="Primary"] a').count(), 3);
  await page.getByRole('heading', { name: /Worth a detour/ }).waitFor();
  await page.getByRole('heading', { name: /Pick a direction/ }).waitFor();
  assert.equal(normalize(await page.locator('header').getByRole('link', { name: /SIGNAL/ }).first().getAttribute('aria-label') ?? ''), 'SIGNAL — home');
});

await check('Home classification filter changes the curated grid', async () => {
  await waitForCount(tuningSection.locator('article.discovery-card'), 6);
  await tuningSection.getByRole('button', { name: /^Experimental/ }).click();
  await waitForCount(tuningSection.locator('article.discovery-card'), 5);
  assert.match(normalize(await tuningSection.locator('[role="status"]').innerText()), /Showing 05 of 24 entries/i);
  const titles = await tuningSection.locator('article h3').allInnerTexts();
  assert.ok(titles.includes('Radio Garden'), 'Radio Garden should be in the Experimental grid');
  assert.ok(!titles.includes('Internet Archive'), 'Internet Archive is Lost, not Experimental');
  await tuningSection.getByRole('button', { name: /^All signals/ }).click();
  await waitForCount(tuningSection.locator('article.discovery-card'), 6);
});

await check('Hero search navigates to the explorer with results', async () => {
  await page.locator('#hero-search').fill('radio');
  await page.locator('#hero-search').press('Enter');
  await page.waitForURL(/\/explore\?q=radio$/);
  await page.getByRole('heading', { name: 'Explore the archive.', level: 1 }).waitFor();
  await waitForCount(cards, 1);
  assert.equal(normalize(await page.locator('main article h3').first().innerText()), 'Radio Garden');
});

// ---------------------------------------------------------------------------
// 2. Explorer: search, filters, sort, empty state, URL sync
// ---------------------------------------------------------------------------
await check('Explorer shows all 24 curated discoveries and URL filters', async () => {
  await go('/explore');
  await waitForCount(cards, 24);
  await page.getByRole('button', { name: /^Open Source/ }).click();
  await waitForCount(cards, 4);
  assert.match(page.url(), /classification=OPEN(\+|%20)SOURCE/);
  assert.match(normalize(await page.getByRole('status').first().innerText()), /Showing 4 of 24 discoveries/);
});

await check('Combining filters with no overlap shows the empty state', async () => {
  await page.getByRole('button', { name: /^Design/ }).click();
  await page.getByRole('heading', { name: 'No signals on this frequency.' }).waitFor();
  await waitForCount(cards, 0);
  assert.match(page.url(), /category=design/);
  assert.match(page.url(), /classification=OPEN(\+|%20)SOURCE/);
  await page.getByRole('button', { name: 'Clear all filters' }).click();
  await waitForCount(cards, 24);
  assert.ok(!page.url().includes('?'), 'Clearing filters should remove query parameters');
});

await check('Category and classification filters work together', async () => {
  await page.getByRole('button', { name: /^Design/ }).click();
  await waitForCount(cards, 4);
  await page.getByRole('button', { name: /^Hidden/ }).click();
  await waitForCount(cards, 1);
  assert.equal(normalize(await page.locator('main article h3').first().innerText()), 'Are.na');
  assert.match(page.url(), /category=design/);
  assert.match(page.url(), /classification=HIDDEN/);
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await waitForCount(cards, 24);
});

await check('Tag search works and combines with filters', async () => {
  await page.locator('#explorer-search').fill('webgl');
  await page.waitForFunction(() => new URL(location.href).searchParams.get('q') === 'webgl');
  await waitForCount(cards, 2);
  const titles = (await page.locator('main article h3').allInnerTexts()).map(normalize);
  assert.ok(titles.includes('100,000 Stars') && titles.includes('Three.js'), `Unexpected results: ${titles.join(', ')}`);

  await page.getByRole('button', { name: /^Creative Coding/ }).click();
  await waitForCount(cards, 2);
  await page.getByRole('button', { name: /^Open Source/ }).click();
  await waitForCount(cards, 1);
  assert.equal(normalize(await page.locator('main article h3').first().innerText()), 'Three.js');
});

await check('Clear filters resets search, category and classification', async () => {
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await waitForCount(cards, 24);
  assert.ok(!page.url().includes('?'));
  assert.equal(await page.locator('#explorer-search').inputValue(), '');
});

await check('Sorting by A to Z and newest first changes card order', async () => {
  const sort = page.getByLabel('Sort discoveries');
  await sort.selectOption('alpha');
  await page.waitForFunction(() => new URL(location.href).searchParams.get('sort') === 'alpha');
  await waitForCount(cards, 24);
  await page.waitForTimeout(450);
  assert.equal(normalize(await page.locator('main article h3').first().innerText()), '100,000 Stars');

  await sort.selectOption('newest');
  await page.waitForFunction(() => !new URL(location.href).searchParams.has('sort'));
  await page.waitForTimeout(450);
  assert.equal(normalize(await page.locator('main article h3').first().innerText()), 'Radio Garden');
});

await check('Search with no matches shows empty state and recovers', async () => {
  await page.locator('#explorer-search').fill('zzzz-no-such-signal');
  await page.getByRole('heading', { name: 'No signals on this frequency.' }).waitFor();
  await waitForCount(cards, 0);
  await page.getByRole('button', { name: 'Clear all filters' }).click();
  await waitForCount(cards, 24);
});

await check('Invalid URL parameters fall back safely and direct filtered URLs work', async () => {
  await go('/explore?category=not-a-category&classification=NOPE&sort=weird');
  await page.getByRole('heading', { name: 'Explore the archive.', level: 1 }).waitFor();
  await waitForCount(cards, 24);
  await go('/explore?classification=HIDDEN&category=design');
  await waitForCount(cards, 1);
  assert.equal(normalize(await page.locator('main article h3').first().innerText()), 'Are.na');
});

// ---------------------------------------------------------------------------
// 3. Saving and LocalStorage persistence
// ---------------------------------------------------------------------------
await check('Saving a discovery persists across navigation and reload', async () => {
  await clearStorage();
  await go('/explore');
  await waitForCount(cards, 24);

  await page.getByRole('button', { name: 'Save Radio Garden' }).click();
  await page.getByRole('button', { name: 'Remove Radio Garden from saved' }).waitFor();
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('signal.saved.v1') ?? '[]')), ['radio-garden']);

  await page.locator(`header nav[aria-label="Primary"] a[href="${basePath}/saved"]`).click();
  await page.waitForURL(/\/saved$/);
  await page.getByRole('heading', { name: 'Saved for later.' }).waitFor();
  await waitForCount(cards, 1);
  assert.equal(normalize(await page.locator('main article h3').first().innerText()), 'Radio Garden');

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Saved for later.' }).waitFor();
  await waitForCount(cards, 1);
  assert.equal(normalize(await page.locator('main article h3').first().innerText()), 'Radio Garden');
});

await check('Removing the last saved item shows the empty state', async () => {
  await page.getByRole('button', { name: 'Remove Radio Garden from saved' }).click();
  await page.getByRole('heading', { name: 'Nothing saved. Yet.' }).waitFor();
  await waitForCount(cards, 0);
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('signal.saved.v1') ?? '[]')), []);
});

await check('Malformed LocalStorage data is ignored and repaired', async () => {
  await page.evaluate(() => {
    localStorage.setItem('signal.saved.v1', '{not valid json');
    localStorage.setItem('signal.submissions.v1', JSON.stringify([{ id: 'evil', title: 'Injected' }, 42, null]));
  });
  await go('/saved');
  await page.getByRole('heading', { name: 'Nothing saved. Yet.' }).waitFor();
  await go('/explore');
  await waitForCount(cards, 24);
  assert.equal(await page.evaluate(() => localStorage.getItem('signal.saved.v1')), '[]');
  assert.equal(await page.evaluate(() => localStorage.getItem('signal.submissions.v1')), '[]');
  assert.equal(await page.getByText('Injected', { exact: true }).count(), 0);
});

// ---------------------------------------------------------------------------
// 4. Discovery detail page
// ---------------------------------------------------------------------------
await check('Detail view shows content, safe external link and nearby signals', async () => {
  await go('/explore');
  await waitForCount(cards, 24);
  await page.getByRole('link', { name: 'Radio Garden', exact: true }).click();
  await page.waitForURL(/\/discoveries\/radio-garden$/);
  await page.getByRole('heading', { name: 'Radio Garden', level: 1 }).waitFor();
  assert.ok(normalize(await page.locator('main').innerText()).includes('A globe you drag to tune into live local radio stations'));

  const visit = page.getByRole('link', { name: /Visit Radio Garden in a new tab/ });
  assert.equal(await visit.getAttribute('href'), 'https://radio.garden');
  assert.equal(await visit.getAttribute('target'), '_blank');
  assert.match(await visit.getAttribute('rel'), /noopener/);
  assert.match(await visit.getAttribute('rel'), /noreferrer/);
  await waitForCount(page.locator('section[aria-labelledby="nearby-heading"] article.discovery-card'), 3);

  await page.getByRole('button', { name: 'Save to collection' }).click();
  await page.getByRole('button', { name: /Saved to collection/ }).waitFor();
  await page.getByRole('link', { name: 'Back to discoveries' }).first().click();
  await page.waitForURL(/\/explore$/);
});

await check('Direct detail URLs work and unknown routes show a clear not-found page', async () => {
  await go('/discoveries/internet-archive');
  await page.getByRole('heading', { name: 'Internet Archive', level: 1 }).waitFor();

  await go('/discoveries/does-not-exist');
  await page.getByRole('heading', { name: /This signal has faded/ }).waitFor();

  await go('/definitely-not-a-route');
  await page.getByRole('heading', { name: /The page you tuned to is off the air/ }).waitFor();
});

// ---------------------------------------------------------------------------
// 5. Submit workflow and validation
// ---------------------------------------------------------------------------
await check('Empty submission is blocked with accessible field errors', async () => {
  await clearStorage();
  await go('/submit');
  await page.getByRole('heading', { name: /Know a corner we missed/ }).waitFor();
  await page.getByRole('button', { name: 'Add to archive' }).click();
  await waitForCount(page.locator('form [role="alert"]'), 6);
  await page.waitForTimeout(350);
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'submission-name');
  assert.match(normalize(await page.locator('main').innerText()), /Enter the website name/);
  assert.match(normalize(await page.locator('main').innerText()), /Enter the website URL/);
  assert.match(normalize(await page.locator('main').innerText()), /Add at least one tag/);
});

await check('Validation rejects short input, unsafe URLs, bad tags and duplicate URLs', async () => {
  await page.locator('#submission-name').fill('A');
  await page.locator('#submission-url').fill('javascript:alert(1)');
  await page.locator('#submission-description').fill('Too short');
  await page.locator('#submission-category').selectOption('internet-culture');
  await page.locator('label.choice-card').filter({ has: page.locator('#submission-classification-HIDDEN') }).click();
  await page.locator('#submission-tags').fill('x');
  await page.getByRole('button', { name: 'Add to archive' }).click();
  await waitForCount(page.locator('form [role="alert"]'), 4);
  const errors = normalize(await page.locator('form').innerText());
  assert.match(errors, /Use at least 2 characters/);
  assert.match(errors, /Only http:\/\/ and https:\/\/ links are accepted/);
  assert.match(errors, /Add a little more detail/);
  assert.match(errors, /Each tag must be 2–24 characters long/);

  await page.locator('#submission-name').fill('GitHub Mirror');
  await page.locator('#submission-url').fill('https://www.github.com/');
  await page.locator('#submission-description').fill('A test discovery used to verify the local submission workflow.');
  await page.locator('#submission-tags').fill('code, testing');
  await page.getByRole('button', { name: 'Add to archive' }).click();
  await page.getByText('That URL is already in the archive. Try another discovery.').waitFor();
  await waitForCount(page.locator('form [role="alert"]'), 1);
});

await check('A valid submission is confirmed, saved locally and opens its detail page', async () => {
  await page.locator('#submission-name').fill('The Session');
  await page.locator('#submission-url').fill('thesession.org');
  await waitForCount(page.locator('form [role="alert"]'), 0);
  await page.getByRole('button', { name: 'Add to archive' }).click();

  await page.getByRole('heading', { name: /Signal added to your archive/ }).waitFor();
  const confirmation = normalize(await page.locator('main [role="status"]').filter({ hasText: 'Signal added to your archive.' }).innerText());
  assert.match(confirmation, /Local only/);
  assert.match(confirmation, /not shared with other visitors/);

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('signal.submissions.v1') ?? '[]'));
  assert.equal(stored.length, 1);
  assert.equal(stored[0].title, 'The Session');
  assert.equal(stored[0].url, 'https://thesession.org');
  assert.equal(stored[0].source, 'local');
  assert.deepEqual(stored[0].tags, ['code', 'testing']);

  await page.getByRole('link', { name: 'View discovery' }).click();
  await page.waitForURL(/\/discoveries\/the-session$/);
  await page.getByRole('heading', { name: 'The Session', level: 1 }).waitFor();
  await page.getByText(/This entry was submitted on this device/).waitFor();
  const visit = page.getByRole('link', { name: /Visit The Session in a new tab/ });
  assert.match(await visit.getAttribute('href'), /^https:\/\/thesession\.org\/?$/);
  assert.equal(await visit.getAttribute('target'), '_blank');
  await page.getByText('Local submission', { exact: true }).first().waitFor();
  await page.getByText('N° 25', { exact: true }).first().waitFor();
});

await check('Local submission persists, is searchable in the explorer and survives reload', async () => {
  await go('/explore?q=testing');
  await waitForCount(cards, 1);
  assert.equal(normalize(await page.locator('main article h3').first().innerText()), 'The Session');

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Explore the archive.', level: 1 }).waitFor();
  await waitForCount(cards, 1);
  assert.equal(normalize(await page.locator('main article h3').first().innerText()), 'The Session');

  await page.getByRole('button', { name: 'Clear filters' }).click();
  await waitForCount(cards, 25);
  await page.getByRole('heading', { name: 'The Session', exact: true }).waitFor();
});

await check('An added submission can be saved and shows up in the collection', async () => {
  await page.getByRole('button', { name: 'Save The Session' }).click();
  await page.getByRole('button', { name: 'Remove The Session from saved' }).waitFor();
  await page.locator(`header nav[aria-label="Primary"] a[href="${basePath}/saved"]`).click();
  await page.waitForURL(/\/saved$/);
  await page.getByRole('heading', { name: 'Saved for later.' }).waitFor();
  await waitForCount(cards, 1);
  const titles = (await page.locator('main article h3').allInnerTexts()).map(normalize);
  assert.deepEqual(titles, ['The Session']);
});

// ---------------------------------------------------------------------------
// 6. Responsive checks: no horizontal overflow at required widths
// ---------------------------------------------------------------------------
const ROUTES = ['/', '/explore', '/discoveries/radio-garden', '/saved', '/submit', '/not-a-real-route'];

for (const width of [360, 390, 768, 1024, 1440]) {
  await check(`No horizontal overflow or clipped visible elements across routes at ${width}px`, async () => {
    await page.setViewportSize({ width, height: width < 500 ? 800 : 1000 });
    for (const route of ROUTES) {
      await go(route);
      await page.locator('h1').first().waitFor();
      await page.waitForTimeout(250);
      const report = await overflowReport(page);
      assert.ok(
        report.scrollWidth <= report.viewport + 1,
        `${route}: scrollWidth ${report.scrollWidth} > viewport ${report.viewport}`,
      );
      assert.equal(
        report.offenders.length,
        0,
        `${route}: ${JSON.stringify(report.offenders)}`,
      );
    }
  });
}

await check('Mobile navigation opens, navigates and closes correctly at 390px', async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  await go('/');
  const menuButton = page.locator('button[aria-controls="mobile-navigation"]');
  assert.equal(await page.locator('header nav[aria-label="Primary"]').isVisible(), false);
  assert.equal(await menuButton.isVisible(), true);
  assert.equal(await menuButton.getAttribute('aria-expanded'), 'false');

  await menuButton.click();
  await menuButton.getAttribute('aria-expanded').then((value) => assert.equal(value, 'true'));
  await page.locator('#mobile-navigation').waitFor({ state: 'visible' });
  await page.locator('#mobile-navigation').getByRole('link', { name: /Explore/ }).click();
  await page.waitForURL(/\/explore$/);
  await page.getByRole('heading', { name: 'Explore the archive.', level: 1 }).waitFor();
  assert.equal(await menuButton.getAttribute('aria-expanded'), 'false');
  await page.locator('#mobile-navigation').waitFor({ state: 'hidden' });
  await waitForCount(cards, 25);
});

await check('Keyboard shortcut "/" focuses search and Escape clears it in the explorer', async () => {
  const readState = () =>
    page.evaluate(() => ({
      search: location.search,
      value: document.getElementById('explorer-search')?.value,
      activeId: document.activeElement?.id,
      cards: document.querySelectorAll('main article.discovery-card').length,
    }));

  await page.keyboard.press('/');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'explorer-search');
  await page.keyboard.type('maps', { delay: 70 });
  await page.waitForTimeout(700);
  const afterType = await readState();
  assert.equal(afterType.search, '?q=maps', `After typing: ${JSON.stringify(afterType)}`);
  await waitForCount(cards, 5);

  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  const afterEscape = await readState();
  assert.equal(afterEscape.search, '', `After Escape: ${JSON.stringify(afterEscape)}`);
  assert.equal(afterEscape.value, '');
});

// ---------------------------------------------------------------------------
// 7. Runtime health
// ---------------------------------------------------------------------------
await check('No console errors, page errors or failed local requests were recorded', async () => {
  assert.deepEqual(consoleErrors, []);
  assert.deepEqual(pageErrors, []);
  assert.deepEqual(failedRequests, []);
});

await browser.close();

const passed = results.filter((result) => result.ok).length;
const failed = results.length - passed;
console.log(`\nQA summary: ${passed} passed, ${failed} failed (target: ${BASE_URL})`);
if (failed > 0) {
  console.log('\nFailures:');
  for (const result of results.filter((item) => !item.ok)) {
    console.log(`\n- ${result.name}\n  ${String(result.error?.stack || result.error).split('\n').slice(0, 40).join('\n  ')}`);
  }
  process.exitCode = 1;
}
