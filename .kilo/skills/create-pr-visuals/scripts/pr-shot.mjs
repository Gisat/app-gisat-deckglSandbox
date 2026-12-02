import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const [route, out, waitSelector = 'canvas', waitMs = '2000'] = process.argv.slice(2);

if (!route || !out) {
  console.error('usage: pr-shot.mjs <route> <out.png> [waitSelector] [waitMs]');
  process.exit(2);
}

const base = process.env.PR_SHOT_BASE ?? 'http://localhost:5173';
const width = Number(process.env.PR_SHOT_WIDTH ?? 1440);
const height = Number(process.env.PR_SHOT_HEIGHT ?? 900);
const gl = process.env.PR_SHOT_GL ?? 'auto';
const quietMs = Number(process.env.PR_SHOT_QUIET_MS ?? 2000);
const quietTimeoutMs = Number(process.env.PR_SHOT_QUIET_TIMEOUT_MS ?? 30000);

const url = new URL(route, base).toString();
await mkdir(path.dirname(path.resolve(out)), { recursive: true });

const args = ['--enable-unsafe-swiftshader'];
if (gl === 'swiftshader') args.push('--use-gl=angle', '--use-angle=swiftshader');

const browser = await chromium.launch({
  channel: 'chrome',
  headless: gl !== 'headed',
  args,
});

try {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });

  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(String(err)));

  // Track every request from the first navigation so tile/COG loads are counted.
  let inflight = 0;
  let lastActivity = Date.now();
  const bump = () => {
    lastActivity = Date.now();
  };
  page.on('request', () => {
    inflight += 1;
    bump();
  });
  page.on('requestfinished', () => {
    inflight = Math.max(0, inflight - 1);
    bump();
  });
  page.on('requestfailed', () => {
    inflight = Math.max(0, inflight - 1);
    bump();
  });

  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });

  if (waitSelector) {
    await page.waitForSelector(waitSelector, { timeout: 30000 });
  }

  // Wait until nothing has been requested for `quietMs`, so lazy tiles settle.
  const deadline = Date.now() + quietTimeoutMs;
  let quiet = false;
  while (Date.now() < deadline) {
    if (inflight === 0 && Date.now() - lastActivity >= quietMs) {
      quiet = true;
      break;
    }
    await page.waitForTimeout(250);
  }

  await page.waitForTimeout(Number(waitMs));

  const canvas = await page.evaluate(() => {
    const el = document.querySelector('canvas');
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return { width: el.width, height: el.height, cssWidth: rect.width, cssHeight: rect.height };
  });

  await page.screenshot({ path: out, animations: 'disabled' });

  console.log(JSON.stringify({ out: path.resolve(out), url, quiet, canvas, pageErrors }, null, 2));

  if (!canvas || canvas.width === 0 || canvas.height === 0) {
    console.error('pr-shot: no rendered canvas found; the screenshot may be blank');
    process.exit(3);
  }
} finally {
  await browser.close();
}
