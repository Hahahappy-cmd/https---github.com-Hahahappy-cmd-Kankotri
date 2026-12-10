import { test, expect } from '@playwright/test';

test('the real invitation shows four ordered days, twenty entries and confirmed timing notes', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'ભાષા બદલો' }).click();
  await page.getByRole('button', { name: 'Open the invitation', exact: true }).last().click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.hero .couple-names')).toHaveText('Jeel&Hritvik');
  await expect(page.locator('.hero-date, .hero-time')).toHaveCount(0);
  await page.getByRole('button', { name: 'Tap to reveal', exact: true }).click();
  await expect(page.locator('.scratch-content > p')).toHaveText('Sunday, 24 January 2027');
  await expect(page.locator('[data-event-id="wedding"] .ceremony-time')).toContainText(
    '4:00 PM onwards',
  );
  await expect(page.locator('.timeline-group')).toHaveCount(4);
  await expect(page.locator('[data-event-id]')).toHaveCount(20);
  await expect(page.locator('#day-3 h3').first()).toHaveText('Saturday, 23 January 2027');
  await expect(page.locator('[data-event-id="sangeet"] .programme-time')).toContainText(
    'programme beginning at 1:00 PM',
  );
  await expect(page.locator('[data-event-id="raas-garba"]')).toContainText('8:00 PM');
  await expect(page.locator('[data-event-id="bus-to-garba"]')).toContainText(
    '6:00 PM for Becharaji',
  );
  await expect(page.locator('[data-event-id="haldi"]')).toContainText('2:30 PM');
  await expect(page.locator('[data-event-id="wedding"] .wedding-timing-note')).toContainText(
    'muhurat is yet to be confirmed',
  );
  for (const id of ['ganesh-sthapana', 'mandap-muhurat'])
    await expect(page.locator(`[data-event-id="${id}"] .ceremony-location`)).toHaveCount(0);
  await expect(page.locator('.venue-card')).toHaveCount(4);
  await expect(
    page.locator('.hindu-date, .ceremony-dress, .family-section, .contact-section'),
  ).toHaveCount(0);
  expect(await page.locator('main').innerText()).not.toMatch(/\[.*(?:name|address|તિથિ).*\]/i);
  const downloadPromise = page.waitForEvent('download');
  await page
    .locator('[data-event-id="wedding"]')
    .getByRole('button', { name: 'Add to calendar', exact: true })
    .click();
  expect((await downloadPromise).suggestedFilename()).toBe('wedding.ics');
  await page.locator('.day-navigation a').nth(2).click();
  await expect(page.locator('.day-navigation a').nth(2)).toHaveAttribute('aria-current', 'date');
});

test('language switching preserves scroll, opening state, and ongoing audio', async ({ page }) => {
  await page.route('**/src/config/weddingConfig.ts*', async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body:
        (await response.text()) +
        `\nweddingConfig.music.src='/music/language-test.mp3';weddingConfig.music.defaultOn=false;`,
    });
  });
  await page.addInitScript(() => {
    (window as unknown as { musicPlayCalls: number }).musicPlayCalls = 0;
    HTMLMediaElement.prototype.play = function () {
      (window as unknown as { musicPlayCalls: number }).musicPlayCalls++;
      return Promise.resolve();
    };
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'આમંત્રણ ખોલો', exact: true }).last().click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'સંગીત શરૂ કરો', exact: true }).click();
  await expect(page.locator('.music-toggle')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#day-2').scrollIntoViewIfNeeded();
  const position = await page.evaluate(() => scrollY);
  // Use an actual pointer click: Playwright's locator click may scroll a sticky
  // control into view before dispatching the click, changing the baseline itself.
  const button = (await page.getByRole('button', { name: 'English', exact: true }).boundingBox())!;
  await page.mouse.click(button.x + button.width / 2, button.y + button.height / 2);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect(Math.abs((await page.evaluate(() => scrollY)) - position)).toBeLessThanOrEqual(2);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.music-toggle')).toHaveAttribute('aria-pressed', 'true');
  expect(
    await page.evaluate(() => (window as unknown as { musicPlayCalls: number }).musicPlayCalls),
  ).toBe(1);
  await page.getByRole('button', { name: 'ગુજરાતી', exact: true }).click();
  await expect(page.locator('#day-3 h3').first()).toContainText('શનિવાર');
  await expect(page.locator('[data-event-id="haldi"] .ceremony-time')).toContainText('૨:૩૦');
});
