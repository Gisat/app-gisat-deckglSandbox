import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const [route, out, waitSelector = 'canvas', waitMs = '4000'] = process.argv.slice(2);

if (!route || !out) {
  console.error('usage: pr-shot.mjs <route> <out.png> [waitSelector] [waitMs]');
  process.exit(2);
}

const base = process.env.PR_SHOT_BASE ?? 'http://localhost:5173';
const width = Number(process.env.PR_SHOT_WIDTH ?? 1440);
const height = Number(process.env.PR_SHOT_HEIGHT ?? 900);
const gl = process.env.PR_SHOT_GL ?? 'auto';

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

  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });

  if (waitSelector) {
    await page.waitForSelector(waitSelector, { timeout: 30000 });
  }
  await page.waitForTimeout(Number(waitMs));

  const canvas = await page.evaluate(() => {
    const el = document.querySelector('canvas');
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return { width: el.width, height: el.height, cssWidth: rect.width, cssHeight: rect.height };
  });

  await page.screenshot({ path: out, animations: 'disabled' });

  console.log(JSON.stringify({ out: path.resolve(out), url, canvas, pageErrors }, null, 2));

  if (!canvas || canvas.width === 0 || canvas.height === 0) {
    console.error('pr-shot: no rendered canvas found; the screenshot may be blank');
    process.exit(3);
  }
} finally {
  await browser.close();
}
