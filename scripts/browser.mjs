import fs from 'node:fs';

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);

export function findBrowser() {
  const found = CHROME_CANDIDATES.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    throw new Error('No Chromium browser found. Set CHROME_PATH to Chrome or Edge.');
  }
  return found;
}

export const BASE_URL = (process.env.SIGNAL_URL || 'http://127.0.0.1:5173').replace(/\/+$/, '');

/** Wait until a locator has exactly the expected number of matches. */
export async function waitForCount(locator, expected, timeout = 5000) {
  const start = Date.now();
  let last = -1;
  while (Date.now() - start < timeout) {
    last = await locator.count();
    if (last === expected) return;
    await new Promise((resolve) => setTimeout(resolve, 80));
  }
  throw new Error(`Expected ${expected} matching element(s), found ${last}`);
}

/** Find visible elements that extend outside the viewport and are not clipped by an ancestor. */
export async function overflowReport(page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const offenders = [];

    for (const element of document.querySelectorAll('body *')) {
      if (element.closest('.skip-link') || element.classList.contains('skip-link')) continue;
      const style = getComputedStyle(element);
      if (style.visibility === 'hidden' || style.display === 'none' || style.opacity === '0') continue;
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (rect.right <= vw + 1 && rect.left >= -1) continue;

      let clipped = false;
      let parent = element.parentElement;
      while (parent && parent !== document.documentElement) {
        const parentStyle = getComputedStyle(parent);
        if (/(hidden|clip|auto|scroll)/.test(parentStyle.overflowX)) {
          clipped = true;
          break;
        }
        parent = parent.parentElement;
      }

      if (!clipped) {
        offenders.push({
          tag: element.tagName.toLowerCase(),
          cls: String(element.className || '').slice(0, 70),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          text: (element.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50),
        });
      }
    }

    return {
      viewport: vw,
      scrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      offenders: offenders.slice(0, 10),
    };
  });
}
