import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile, stat, mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { chromium } from '@playwright/test';

// Serve a nested path to verify the same asset resolution used by GitHub Pages.
const root = path.resolve('dist');
const mime = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};
const server = http.createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    if (!pathname.startsWith('/invitation/')) throw new Error('Not found');
    const relative = pathname.slice('/invitation/'.length) || 'index.html';
    const file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep) || !(await stat(file)).isFile())
      throw new Error('Not found');
    res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
    res.end(await readFile(file));
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}/invitation/`;
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()}: ${response.url()}`);
  });
  await page.goto(url);
  for (const selector of [
    'meta[name="description"]',
    'meta[property="og:title"]',
    'meta[property="og:description"]',
    'meta[property="og:image"]',
  ]) {
    assert.equal(await page.locator(selector).count(), 1, `Unique initial metadata: ${selector}`);
  }
  await page.getByRole('button', { name: 'આમંત્રણ ખોલો', exact: true }).last().click();
  await page.getByRole('dialog').waitFor({ state: 'detached' });
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('html').getAttribute('lang'), 'gu');
  assert.match(await page.locator('.hero .couple-names').innerText(), /જીલ/);
  assert.match(await page.locator('.hero .couple-names').innerText(), /ઋત્વિક/);
  assert.equal(await page.locator('[data-event-id]').count(), 22);
  assert.equal(await page.locator('.venue-card').count(), 4);
  assert.match(await page.locator('#day-3-title').innerText(), /શનિવાર/);
  assert.equal(
    await page.locator('meta[property="og:title"]').getAttribute('content'),
    'જીલ & ઋત્વિક · શુભ વિવાહ',
  );
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.ok((await page.request.get(`${url}images/monogram.svg`)).ok());
  const image = await page.request.get(`${url}images/social-preview.png`);
  assert.ok(image.ok());
  const metadata = await sharp(await image.body()).metadata();
  assert.equal(metadata.width, 1200);
  assert.equal(metadata.height, 630);
  assert.match(await (await page.request.get(`${url}images/monogram.svg`)).text(), /J&amp;H/);
  await mkdir('.qa/screenshots', { recursive: true });
  for (const id of [
    'ganesh-sthapana',
    'mehendi',
    'raas-garba',
    'haldi',
    'wedding',
    'hasta-melap',
    'kanya-vidai',
  ]) {
    await page
      .locator(`[data-event-id="${id}"]`)
      .screenshot({ path: `.qa/screenshots/production-${id}-mobile.png` });
  }
  assert.deepEqual(errors, []);
  console.log(
    'Production smoke check passed: nested-path assets, opening, Gujarati, no runtime/network errors, unique metadata, 1200 × 630 PNG.',
  );
} finally {
  if (browser) await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
