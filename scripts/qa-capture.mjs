import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
await mkdir('.qa/screenshots', { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
  });
  await page.goto('http://127.0.0.1:5173/');
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: '.qa/screenshots/opening-desktop.png' });
  await page.getByRole('button', { name: 'આમંત્રણ ખોલો', exact: true }).last().click();
  await page.getByRole('dialog').waitFor({ state: 'detached' });
  await page.screenshot({ path: '.qa/screenshots/hero-desktop.png' });
  // Trigger each once-only scroll reveal before capturing the full invitation.
  for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += 700) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await page.waitForTimeout(70);
  }
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path: '.qa/screenshots/full-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: '.qa/screenshots/hero-mobile.png' });
  await page.getByRole('button', { name: 'English', exact: true }).click();
  await page.screenshot({ path: '.qa/screenshots/hero-mobile-english.png' });
  await page.close();
  console.log('Screenshots saved to .qa/screenshots/');
} finally {
  await browser.close();
}
