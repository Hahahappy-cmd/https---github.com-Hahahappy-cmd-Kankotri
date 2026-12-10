import { test, expect } from '@playwright/test';
import { weddingConfig as config } from '../../src/config/weddingConfig';

const viewports = [
  [320, 568],
  [375, 667],
  [375, 812],
  [390, 844],
  [393, 852],
  [430, 932],
  [768, 1024],
  [1440, 900],
  [568, 320],
] as const;

for (const [width, height] of viewports)
  for (const language of ['gu', 'en'] as const) {
    test(`${language}: Palace invitation and concealed date at ${width} × ${height}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript((lang) => localStorage.setItem('kankotri-language', lang), language);
      await page.goto('/');
      // No dates in either the closed envelope or its animated letter.
      expect(await page.locator('.opening').textContent()).not.toMatch(/[0-9૦-૯]/);
      await page
        .getByRole('button', {
          name: language === 'gu' ? 'આમંત્રણ ખોલો' : 'Open the invitation',
          exact: true,
        })
        .last()
        .click();
      await expect(page.locator('.opening')).toHaveCount(0);
      await page.evaluate(() => document.fonts.ready);
      const hero = page.locator('.hero');
      expect(await hero.innerText()).not.toMatch(/[0-9૦-૯]/);
      await expect(
        page.locator(
          '.envelope-date, .hero-date, .hero-time, .hero-celebration-range, #invitation, .traditional-invitation',
        ),
      ).toHaveCount(0);
      await expect(page.locator('.hero-salutation')).toHaveText(
        config.invitation.salutation[language],
      );
      await expect(page.locator('.hero-intro')).toHaveText(config.invitation.intro[language]);
      await expect(page.locator('.hero-main-message')).toHaveText(
        config.invitation.message[language],
      );
      await expect(page.locator('.hero-subtitle')).toHaveText(config.invitation.closing[language]);
      expect(
        await page
          .locator('main > section')
          .evaluateAll((sections) => sections.slice(0, 3).map((el) => el.id)),
      ).toEqual(['home', 'save-the-date', 'celebrations']);
      await expect(page.locator('.scratch-content')).toBeHidden();
      await expect(page.locator('.scratch-card canvas')).toHaveCount(1);
      // Transferred copy remains inside the Palace, above its scroll cue.
      const bounds = (await hero.boundingBox())!;
      const cue = (await page.locator('.scroll-invitation').boundingBox())!;
      for (const selector of [
        '.hero-eyebrow',
        '.hero-title',
        '.hero-salutation',
        '.hero-intro',
        '.hero .couple-names',
        '.hero-main-message',
        '.hero-subtitle',
      ]) {
        const box = (await page.locator(selector).boundingBox())!;
        expect(box.x, selector).toBeGreaterThanOrEqual(12);
        expect(box.x + box.width, selector).toBeLessThanOrEqual(width - 12);
        expect(box.y, selector).toBeGreaterThanOrEqual(bounds.y);
        expect(box.y + box.height, selector).toBeLessThan(cue.y);
      }
      if (width <= 767) {
        const closing = (await page.locator('.hero-subtitle').boundingBox())!;
        const flowers = (await page.locator('.hero-flowers').first().boundingBox())!;
        expect(closing.y + closing.height).toBeLessThan(flowers.y);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      const invitationLink = page.locator('.site-header nav a').first();
      await expect(invitationLink).toHaveAttribute('href', '#home');
      for (const href of await page
        .locator('.site-header nav a')
        .evaluateAll((links) => links.map((a) => a.getAttribute('href')!)))
        await expect(page.locator(href)).toHaveCount(1);
      if ([320, 390, 1440].includes(width))
        await hero.screenshot({ path: `.qa/palace-${width}-${language}.png` });
      // Changing language or resizing cannot uncover the hidden date.
      await page
        .getByRole('button', { name: language === 'gu' ? 'English' : 'ગુજરાતી', exact: true })
        .click();
      await expect(page.locator('.scratch-content')).toBeHidden();
      expect(await hero.innerText()).not.toMatch(/[0-9૦-૯]/);
      await page.setViewportSize({ width, height: height + 45 });
      await expect(page.locator('.scratch-content')).toBeHidden();
      await page
        .getByRole('button', { name: language === 'gu' ? 'ગુજરાતી' : 'English', exact: true })
        .click();
      await page
        .getByRole('button', {
          name: language === 'gu' ? 'સ્પર્શ કરીને જુઓ' : 'Tap to reveal',
          exact: true,
        })
        .click();
      await expect(page.locator('.scratch-content')).toBeVisible();
      await expect(page.locator('.date-parts')).toContainText(language === 'gu' ? '૨૦૨૭' : '2027');
      await expect(page.locator('.scratch-card canvas')).toHaveCount(0);
      // Language switching preserves the intentional reveal.
      await page
        .getByRole('button', { name: language === 'gu' ? 'English' : 'ગુજરાતી', exact: true })
        .click();
      await expect(page.locator('.scratch-content')).toBeVisible();
      await expect(page.locator('.date-parts')).toContainText(language === 'gu' ? '2027' : '૨૦૨૭');
    });
  }

test('canvas unavailable: date stays hidden until the guest uses the tap alternative', async ({
  page,
}) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'આમંત્રણ ખોલો', exact: true }).last().click();
  await expect(page.locator('.opening')).toHaveCount(0);
  await page.locator('#save-the-date').scrollIntoViewIfNeeded();
  await expect(page.locator('.scratch-content')).toBeHidden();
  await page.getByRole('button', { name: 'English', exact: true }).click();
  await expect(page.locator('.scratch-content')).toBeHidden();
  await page.getByRole('button', { name: 'Tap to reveal', exact: true }).click();
  await expect(page.locator('.scratch-content')).toBeVisible();
});

test('initial HTML does not spoil the date before JavaScript loads', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/');
  expect(await page.title()).not.toMatch(/[0-9૦-૯]/);
  for (const selector of [
    'meta[name="description"]',
    'meta[property="og:title"]',
    'meta[property="og:description"]',
  ])
    expect(await page.locator(selector).getAttribute('content')).not.toMatch(/[0-9૦-૯]/);
  await expect(page.locator('.scratch-content')).toHaveCount(0);
  await page.close();
});
