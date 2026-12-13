import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

for (const width of [320, 390, 768, 1440])
  for (const language of ['gu', 'en'] as const) {
    test(`${language}: merged Mehendi, purple Haldi and night Garba at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.addInitScript((lang) => {
        localStorage.setItem('kankotri-language', lang);
        sessionStorage.setItem('kankotri-music', 'off');
      }, language);
      await page.goto('/');
      await page
        .getByRole('button', {
          name: language === 'gu' ? 'આમંત્રણ ખોલો' : 'Open the invitation',
          exact: true,
        })
        .last()
        .click();
      await expect(page.locator('.opening')).toHaveCount(0);
      await page.evaluate(() => document.fonts.ready);
      const mehendi = page.locator('[data-event-id="mehendi"]');
      const title = language === 'gu' ? 'મહેંદી અને સંગીત સમારોહ' : 'Mehendi Sangeet Ceremony';
      await expect(mehendi.locator('h3')).toHaveText(title);
      await expect(mehendi.locator('.ceremony-time')).toHaveText(
        language === 'gu' ? 'બપોરે ૧:૦૦ કલાકે' : '1:00 PM',
      );
      await expect(page.locator('#day-1-title')).toContainText(
        language === 'gu' ? 'ગુરુવાર' : 'Thursday',
      );
      await expect(page.locator('[data-event-id="sangeet"]')).toHaveCount(0);
      await expect(page.locator('[data-event-id]')).toHaveCount(22);
      await expect(mehendi).toHaveCSS('background-color', 'rgb(85, 107, 47)');
      await expect(mehendi).toHaveCSS('color', 'rgb(255, 247, 230)');
      await expect(mehendi.locator('.henna-rosette')).toHaveCount(1);
      await expect(mehendi.locator('.art-sangeet')).toHaveCount(1);
      await expect(mehendi.locator('.mehendi-florals .lotus')).toHaveCount(2);
      const mehendiBox = (await mehendi.boundingBox())!;
      const pairedCardBox = (await page.locator('[data-event-id="mandap-muhurat"]').boundingBox())!;
      expect(Math.abs(mehendiBox.width - pairedCardBox.width)).toBeLessThan(1);
      const haldi = page.locator('[data-event-id="haldi"]');
      const haldiBackground = await haldi.evaluate((el) => getComputedStyle(el).backgroundImage);
      expect(haldiBackground).toContain('rgb(67, 32, 94)');
      expect(haldiBackground).toContain('rgb(98, 59, 130)');
      await expect(haldi.locator('h3')).toHaveCSS('color', 'rgb(255, 247, 230)');
      await expect(haldi.locator('.ceremony-time')).toHaveCSS('color', 'rgb(255, 247, 230)');
      await expect(haldi.locator('.haldi-flowers .flower')).toHaveCount(5);
      const garba = page.locator('[data-event-id="raas-garba"]');
      const garbaBackground = await garba.evaluate((el) => getComputedStyle(el).backgroundImage);
      for (const color of ['rgb(8, 14, 36)', 'rgb(19, 29, 59)', 'rgb(36, 41, 79)'])
        expect(garbaBackground).toContain(color);
      await expect(garba.locator('.garba-star')).toHaveCount(28);
      await expect(garba.locator('.garba-star').first()).toHaveCSS('animation-name', 'none');
      await expect(garba.locator('.dandiya-left, .dandiya-right')).toHaveCount(2);
      await expect(garba.locator('.hanging-lantern')).toHaveCount(8);
      const positions = await garba
        .locator('.garba-star')
        .evaluateAll((stars) => stars.map((star) => star.getAttribute('style')));
      await page
        .getByRole('button', { name: language === 'gu' ? 'English' : 'ગુજરાતી', exact: true })
        .click();
      expect(
        await garba
          .locator('.garba-star')
          .evaluateAll((stars) => stars.map((star) => star.getAttribute('style'))),
      ).toEqual(positions);
      await page
        .getByRole('button', { name: language === 'gu' ? 'ગુજરાતી' : 'English', exact: true })
        .click();
      const venueProgramme = page.locator('.venue-card').first().locator('.venue-events');
      await venueProgramme.locator('summary').click();
      await expect(venueProgramme.getByText(title, { exact: true })).toHaveCount(1);
      if (width === 390) {
        const pending = page.waitForEvent('download');
        await mehendi.locator('button').click();
        const download = await pending;
        expect(download.suggestedFilename()).toBe('mehendi.ics');
        const calendar = (await readFile((await download.path())!, 'utf8')).replace(/\r\n /g, '');
        expect(calendar.match(/BEGIN:VEVENT/g)).toHaveLength(1);
        expect(calendar).toContain(`SUMMARY:${title}`);
        expect(calendar).toContain('DTSTART:20270121T073000Z');
      }
      for (const id of ['mehendi', 'haldi', 'raas-garba']) {
        const card = page.locator(`[data-event-id="${id}"]`);
        await card.scrollIntoViewIfNeeded();
        for (const item of await card.locator('h3, p, .ceremony-actions').all()) {
          const box = (await item.boundingBox())!;
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(width);
        }
        if ([390, 1440].includes(width))
          await card.screenshot({ path: `.qa/celebrations/final-${id}-${width}-${language}.png` });
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      expect(errors).toEqual([]);
    });
  }

test('Garba stars twinkle only while visible, stay stable on translation, and stop for reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  // The cover's CTA continuously floats with full motion enabled.
  await page.locator('.wax-seal').press('Enter');
  await expect(page.locator('.opening')).toHaveCount(0);
  const sky = page.locator('.garba-night-sky');
  const stars = sky.locator('.garba-star');
  await expect(sky).toHaveAttribute('data-visible', 'false');
  await expect(stars.first()).toHaveCSS('animation-play-state', 'paused');
  await sky.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await expect(sky).toHaveAttribute('data-visible', 'true');
  await expect(stars.first()).toHaveCSS('animation-play-state', 'running');
  await expect(stars.first()).toHaveCSS('animation-name', 'garba-star-twinkle');
  const durations = await stars.evaluateAll((elements) =>
    elements.map((el) => getComputedStyle(el).animationDuration),
  );
  expect(new Set(durations).size).toBeGreaterThan(10);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(stars.first()).toHaveCSS('animation-name', 'none');
  await expect(stars.first()).toBeVisible();
  await page.locator('.hero').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await expect(sky).toHaveAttribute('data-visible', 'false');
});
