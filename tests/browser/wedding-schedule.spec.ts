import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

for (const width of [320, 390, 768, 1440])
  for (const language of ['gu', 'en'] as const) {
    test(`${language}: updated ceremonies and calendars at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.addInitScript((lang) => localStorage.setItem('kankotri-language', lang), language);
      await page.goto('/');
      await page
        .getByRole('button', {
          name: language === 'gu' ? 'આમંત્રણ ખોલો' : 'Open the invitation',
          exact: true,
        })
        .last()
        .click();
      await expect(page.locator('.opening')).toHaveCount(0);
      await expect(page.locator('.scratch-content')).toBeHidden();
      const expected = [
        [
          'mandap-muhurat',
          'મંડપ મુહૂર્ત',
          'Mandap Muhurat',
          'સવારે ૭:૦૦ થી ૯:૦૦ કલાકે',
          '7:00 AM to 9:00 AM',
        ],
        ['mameru', 'મામેરું', 'Mameru', 'સવારે ૯:૦૦ કલાકે', '9:00 AM'],
        ['hasta-melap', 'હસ્ત મેળાપ', 'Hasta Melap (Wedding Ceremony)', 'સાંજે ૭:૦૦ કલાકે', '7:00 PM'],
        ['dinner-24', 'ભોજન', 'Dinner', 'સાંજે ૭:૦૦ કલાકે', '7:00 PM'],
        [
          'kanya-vidai',
          'કન્યા વિદાય',
          "Kanya Vidai (Bride's Farewell)",
          'રાત્રે ૧૦:૦૦ કલાકે',
          '10:00 PM',
        ],
      ];
      for (const [id, guTitle, enTitle, guTime, enTime] of expected) {
        const card = page.locator(`[data-event-id="${id}"]`);
        await expect(card.locator('h3, h4')).toHaveText(language === 'gu' ? guTitle : enTitle);
        await expect(card.locator('.ceremony-time, .schedule-detail-time')).toHaveText(
          language === 'gu' ? guTime : enTime,
        );
      }
      await expect(page.locator('#day-2-title')).toContainText(
        language === 'gu' ? 'શુક્રવાર' : 'Friday',
      );
      await expect(page.locator('#day-4-title')).toContainText(
        language === 'gu' ? 'રવિવાર' : 'Sunday',
      );
      expect(
        await page
          .locator('#day-4 [data-event-id]')
          .evaluateAll((events) => events.map((event) => event.getAttribute('data-event-id'))),
      ).toEqual(['lunch-24', 'baraat', 'wedding', 'hasta-melap', 'dinner-24', 'kanya-vidai']);
      await expect(page.locator('[data-event-id="baraat"] .ceremony-time')).toContainText(
        language === 'gu' ? '૪:૦૦' : '4:00 PM',
      );
      await expect(page.locator('[data-event-id="wedding"] .ceremony-time')).toContainText(
        language === 'gu' ? '૪:૦૦' : '4:00 PM',
      );
      await expect(page.locator('.main-ceremony [data-event-id]')).toHaveAttribute(
        'data-event-id',
        'hasta-melap',
      );
      const venueProgramme = page.locator('.venue-card').last().locator('.venue-events');
      await venueProgramme.locator('summary').click();
      await expect(venueProgramme.locator('.venue-event-list > div')).toHaveCount(5);
      for (const title of expected.slice(2).map((event) => event[language === 'gu' ? 1 : 2]))
        await expect(venueProgramme.getByText(title, { exact: true })).toBeVisible();
      await page
        .getByRole('button', {
          name: language === 'gu' ? 'સ્પર્શ કરીને જુઓ' : 'Tap to reveal',
          exact: true,
        })
        .click();
      await expect(page.locator('.scratch-content > p')).toContainText(
        language === 'gu' ? '૨૪ જાન્યુઆરી' : '24 January',
      );
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      if (width === 390) {
        for (const [id, stamp] of [
          ['hasta-melap', '133000'],
          ['dinner-24', '133000'],
          ['kanya-vidai', '163000'],
        ]) {
          const pending = page.waitForEvent('download');
          await page.locator(`[data-event-id="${id}"] button`).first().click();
          const download = await pending;
          expect(download.suggestedFilename()).toBe(`${id}.ics`);
          const data = (await readFile((await download.path())!, 'utf8')).replace(/\r\n /g, '');
          expect(data).toContain(`DTSTART:20270124T${stamp}Z`);
          expect(data).not.toContain('DTEND:');
        }
        for (const id of ['mandap-muhurat', 'mameru', 'hasta-melap', 'dinner-24', 'kanya-vidai'])
          await page
            .locator(`[data-event-id="${id}"]`)
            .screenshot({ path: `.qa/screenshots/updated-${id}-${language}.png` });
      }
    });
  }

test('the real invitation shows four ordered days, twenty-two entries and confirmed ceremony times', async ({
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
  await expect(page.locator('[data-event-id]')).toHaveCount(22);
  await expect(page.locator('#day-3 h3').first()).toHaveText('Saturday, 23 January 2027');
  await expect(page.locator('[data-event-id="sangeet"]')).toHaveCount(0);
  await expect(page.locator('[data-event-id="mehendi"] h3')).toHaveText('Mehendi Sangeet Ceremony');
  await expect(page.locator('[data-event-id="mehendi"] .ceremony-time')).toHaveText('1:00 PM');
  await expect(page.locator('[data-event-id="raas-garba"]')).toContainText('8:00 PM');
  await expect(page.locator('[data-event-id="bus-to-garba"]')).toContainText(
    '6:00 PM for Becharaji',
  );
  await expect(page.locator('[data-event-id="haldi"]')).toContainText('2:30 PM');
  await expect(page.locator('.wedding-timing-note')).toHaveCount(0);
  await expect(page.locator('.main-ceremony [data-event-id]')).toHaveAttribute(
    'data-event-id',
    'hasta-melap',
  );
  await expect(page.locator('[data-event-id="hasta-melap"] .ceremony-time')).toHaveText('7:00 PM');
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
