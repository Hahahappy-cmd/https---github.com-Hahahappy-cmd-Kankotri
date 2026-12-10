import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
const widths = [320, 375, 390, 430, 768, 1024, 1440];
async function openInvitation(page: Page, english = false) {
  await page.goto('/');
  if (english) await page.getByRole('button', { name: 'ભાષા બદલો' }).click();
  await page
    .getByRole('button', { name: english ? 'Open the invitation' : 'આમંત્રણ ખોલો', exact: true })
    .last()
    .click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
}
for (const width of widths) {
  test(`Gujarati and English stay within ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: 900 });
    await openInvitation(page);
    for (const lang of ['gu', 'en']) {
      if (lang === 'en') await page.getByRole('button', { name: 'English', exact: true }).click();
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      const overflow = await page.locator('main, footer').evaluateAll((roots) =>
        roots.flatMap((root) =>
          Array.from(root.querySelectorAll('h1,h2,h3,p,a,button,input'))
            .filter((el) => {
              const r = el.getBoundingClientRect();
              return r.width > 0 && (r.left < -1 || r.right > innerWidth + 1);
            })
            .map((el) => `${el.tagName}: ${el.textContent?.slice(0, 60)}`),
        ),
      );
      expect(overflow).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}
test('opening locks background, supports keyboard, language persists and replay works', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  await expect(page.locator('#main')).not.toBeFocused();
  await page.getByRole('button', { name: 'આમંત્રણ ખોલો', exact: true }).first().press('Enter');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('#main')).toBeFocused();
  await page.getByRole('button', { name: 'English', exact: true }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('button', { name: 'Open the invitation', exact: true }).last().click();
  await page.getByRole('button', { name: 'Relive the invitation' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
});
test('accessible reveal, mobile menu, unavailable music and sharing fallback', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.route('**/src/config/weddingConfig.ts*', async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: (await response.text()) + `\nweddingConfig.music.src=null;`,
    });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await openInvitation(page, true);
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('link', { name: 'The celebrations', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Open navigation' })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  await page.getByRole('button', { name: 'Tap to reveal', exact: true }).click();
  await expect(page.locator('.scratch-card canvas')).toHaveCount(0);
  await expect(page.getByText('Our forever begins', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Music will be added soon' }).click();
  await expect(page.getByRole('status')).toHaveText('Music will be added soon');
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }),
  );
  await page.getByRole('button', { name: 'Share the invitation', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Invitation link copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url().split('#')[0]);
  await expect(
    page.getByRole('button', { name: 'Add to calendar', exact: true }).first(),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open in Google Maps' }).first()).toBeVisible();
});
test('mouse scratching automatically reveals at sixty percent', async ({ page }) => {
  await openInvitation(page, true);
  const canvas = page.locator('.scratch-card canvas');
  await canvas.scrollIntoViewIfNeeded();
  const rect = await canvas.boundingBox();
  expect(rect).not.toBeNull();
  await page.mouse.move(rect!.x + 8, rect!.y + 8);
  await page.mouse.down();
  for (let y = 10; y < rect!.height; y += 20) {
    await page.mouse.move(rect!.x + 8, rect!.y + y);
    await page.mouse.move(rect!.x + rect!.width - 8, rect!.y + y, { steps: 12 });
  }
  await page.mouse.up();
  await expect(canvas).toHaveCount(0);
});
test('touch scratching reveals without scrolling the invitation', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await openInvitation(page, true);
  const canvas = page.locator('.scratch-card canvas');
  await canvas.scrollIntoViewIfNeeded();
  const rect = (await canvas.boundingBox())!;
  const before = await page.evaluate(() => scrollY);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: rect.x + 12, y: rect.y + 12 }],
  });
  for (let y = 12; y < rect.height - 10; y += 20) {
    for (let x = 12; x < rect.width - 10; x += 18)
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: rect.x + x, y: rect.y + y }],
      });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: rect.x + 12, y: rect.y + y }],
    });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(canvas).toHaveCount(0);
  expect(await page.evaluate(() => scrollY)).toBe(before);
  await context.close();
});
test('disabled optional sections disappear and past dates celebrate without negative countdowns', async ({
  page,
}) => {
  await page.route('**/src/config/weddingConfig.ts*', async (route) => {
    const response = await route.fetch();
    const body =
      (await response.text()) +
      `\nweddingConfig.dateTime='2020-01-01T11:30:00';weddingConfig.sections.gallery=false;weddingConfig.sections.timeline=false;weddingConfig.sections.venues=false;weddingConfig.music.enabled=false;`;
    await route.fulfill({ response, body });
  });
  await openInvitation(page, true);
  await expect(page.locator('.countdown-celebration')).toHaveText(
    'The day is here. Let love and celebration begin!',
  );
  await expect(
    page.locator('#moments, #celebrations, #venues, .countdown-digits, .music-toggle'),
  ).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Our moments', exact: true })).toHaveCount(0);
});
test('unavailable configured audio fails gracefully', async ({ page }) => {
  await page.route('**/src/config/weddingConfig.ts*', async (route) => {
    const response = await route.fetch();
    const body =
      (await response.text()) +
      `\nweddingConfig.music.src='/music/test-missing.mp3';weddingConfig.music.defaultOn=false;`;
    await route.fulfill({ response, body });
  });
  await page.route('**/music/test-missing.mp3', (route) =>
    route.fulfill({ status: 404, body: '' }),
  );
  await openInvitation(page, true);
  await page.getByRole('button', { name: 'Play music', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Music could not be played. Please try again.');
  await expect(page.getByRole('button', { name: 'Play music', exact: true })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
});
test('configured dates, venue links, calendar, gallery lightbox and WhatsApp RSVP work', async ({
  page,
}) => {
  await page.context().route('https://wa.me/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<title>RSVP draft test</title>',
    }),
  );
  await page.route('**/src/config/weddingConfig.ts*', async (route) => {
    const response = await route.fetch();
    let body = await response.text();
    body += `\nweddingConfig.dateTime='2027-02-14T11:30:00';weddingConfig.ceremonies.forEach(e=>{e.dateTime='2027-02-14T11:30:00';});weddingConfig.venues[0].mapsUrl='https://maps.google.com/?q=Wedding+venue';weddingConfig.sections.contact=true;weddingConfig.rsvp={...weddingConfig.rsvp,enabled:true,whatsapp:'910000000000'};weddingConfig.photos[0].src='/images/monogram.svg';`;
    await route.fulfill({ response, body });
  });
  await openInvitation(page, true);
  await expect(page.locator('.hero-date')).toHaveCount(0);
  await page.getByRole('button', { name: 'Tap to reveal', exact: true }).click();
  await expect(page.locator('.scratch-content > p')).toHaveText('Sunday, 14 February 2027');
  await expect(page.locator('.countdown-digits strong').first()).not.toHaveText('—');
  await expect(
    page.getByRole('link', { name: 'Open in Google Maps', exact: true }).first(),
  ).toHaveAttribute('href', 'https://maps.google.com/?q=Wedding+venue');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Add to calendar', exact: true }).first().click();
  expect((await download).suggestedFilename()).toMatch(/\.ics$/);
  await page.getByRole('button', { name: 'A beautiful beginning', exact: true }).click();
  await expect(page.locator('dialog.lightbox')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog.lightbox')).toHaveCount(0);
  await page.getByLabel('Your name', { exact: true }).fill('Test guest');
  await page.getByLabel('Number of guests').fill('3');
  const popup = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Send RSVP on WhatsApp' }).click();
  const rsvp = await popup;
  expect(rsvp.url()).toContain('wa.me/910000000000');
  expect(decodeURIComponent(rsvp.url())).toContain('Test guest');
  await rsvp.close();
});
