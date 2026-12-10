import { test, expect } from '@playwright/test';
import sharp from 'sharp';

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
  [844, 390],
] as const;

for (const [width, height] of viewports)
  for (const language of ['gu', 'en'] as const) {
    test(`${language} cover fills ${width} × ${height} without revealing or scrolling the invitation`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript(
        (language) => localStorage.setItem('kankotri-language', language),
        language,
      );
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);
      const cover = page.getByRole('dialog');
      await expect(cover).toBeVisible();
      await expect(page.locator('.invitation-content')).toBeHidden();
      await expect(page.locator('.envelope-letter')).toBeHidden();
      await expect(page.locator('html')).toHaveAttribute('data-invitation-locked', '');
      await expect(page.locator('body')).toHaveCSS('position', 'fixed');
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#641E2B');
      expect(await cover.evaluate((el) => el.parentElement === document.body)).toBe(true);
      const bounds = await cover.boundingBox();
      expect(bounds).toEqual({ x: 0, y: 0, width, height });
      for (const selector of [
        '.opening-heading',
        '.envelope-stage',
        '.open-invitation',
        '.opening-footnote',
        '.opening-bottom',
        '.opening-language',
        '.envelope-face h1',
        '.envelope-face .couple-names',
      ]) {
        const element = page.locator(selector);
        await expect(element).toBeVisible();
        const box = (await element.boundingBox())!;
        expect(box.x, selector).toBeGreaterThanOrEqual(0);
        expect(box.y, selector).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width, selector).toBeLessThanOrEqual(width + 1);
        expect(box.y + box.height, selector).toBeLessThanOrEqual(height + 1);
      }
      const envelope = (await page.locator('.envelope-stage').boundingBox())!;
      expect(Math.abs(envelope.x + envelope.width / 2 - width / 2)).toBeLessThanOrEqual(1);
      expect(Math.abs(envelope.y + envelope.height / 2 - height / 2)).toBeLessThan(height * 0.12);
      const seal = (await page.locator('.wax-seal').boundingBox())!;
      const names = (await page.locator('.envelope-face .couple-names').boundingBox())!;
      const heading = (await page.locator('.envelope-face h1').boundingBox())!;
      expect(seal.y + seal.height, 'seal does not cover names').toBeLessThanOrEqual(names.y + 1);
      expect(heading.y + heading.height, 'seal does not cover heading').toBeLessThanOrEqual(
        seal.y + 1,
      );
      await page.mouse.wheel(0, 1000);
      await page.evaluate(() => window.scrollTo(0, 1000));
      expect(await page.evaluate(() => scrollY)).toBe(0);
      expect(await cover.evaluate((el) => el.scrollTop)).toBe(0);
      const cancelled = await page.evaluate(() => {
        // Desktop WebKit does not expose a constructible Touch. Dispatch a
        // cancelable event to verify the non-passive iOS containment handler.
        const event = new Event('touchmove', { bubbles: true, cancelable: true });
        Object.defineProperty(event, 'touches', {
          value: [{ identifier: 1, clientX: 15, clientY: 100 }],
        });
        document.dispatchEvent(event);
        return event.defaultPrevented;
      });
      expect(cancelled).toBe(true);
      const { data, info } = await sharp(await page.screenshot())
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      for (const [x, y] of [
        [0, 0],
        [width - 1, 0],
        [0, height - 1],
        [width - 1, height - 1],
        [Math.floor(width / 2), height - 1],
      ]) {
        const i = (y * info.width + x) * info.channels;
        expect(data[i], 'maroon reaches viewport edges').toBeGreaterThan(60);
        expect(data[i + 1], 'no ivory strip at viewport edges').toBeLessThan(100);
        expect(data[i + 2]).toBeLessThan(125);
      }
      // Both changing languages and tapping the cover are accessible without scrolling.
      await page
        .getByRole('button', { name: language === 'gu' ? 'ભાષા બદલો' : 'Change language' })
        .click();
      await expect(page.locator('html')).toHaveAttribute('lang', language === 'gu' ? 'en' : 'gu');
      await expect(page.locator('.invitation-content')).toBeHidden();
      expect(await page.evaluate(() => scrollY)).toBe(0);
    });
  }

test('cover stays outside transformed app roots and follows viewport height/orientation changes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#root').evaluate((el) => {
    el.style.transform = 'translate(15px, 20px)';
  });
  expect(await page.getByRole('dialog').boundingBox()).toEqual({
    x: 0,
    y: 0,
    width: 390,
    height: 844,
  });
  for (const viewport of [
    { width: 390, height: 720 },
    { width: 390, height: 844 },
    { width: 844, height: 390 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await expect
      .poll(() => page.getByRole('dialog').boundingBox())
      .toEqual({ x: 0, y: 0, ...viewport });
    await expect(page.locator('.invitation-content')).toBeHidden();
    expect(await page.evaluate(() => scrollY)).toBe(0);
  }
});

test('normal opening keeps scrolling locked until the full exit animation completes', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#641E2B');
  for (const selector of ['html', 'body']) {
    await expect(page.locator(selector)).toHaveCSS('background-color', 'rgb(100, 30, 43)');
  }
  await page.locator('.envelope-open-target').click({ position: { x: 24, y: 24 } });
  await expect(page.getByRole('dialog')).toHaveClass(/is-opening/);
  await expect(page.locator('.envelope-letter')).toBeVisible();
  await expect(page.locator('.invitation-content')).toBeHidden();
  await expect(page.locator('body')).toHaveCSS('position', 'fixed');
  await expect(page.locator('.invitation-content')).not.toHaveAttribute('hidden', '');
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('.invitation-content')).toHaveAttribute('inert', '');
  await expect(page.locator('body')).toHaveCSS('position', 'fixed');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#641E2B');
  for (const selector of ['html', 'body']) {
    await expect(page.locator(selector)).toHaveCSS('background-color', 'rgb(100, 30, 43)');
  }
  await page.mouse.wheel(0, 1000);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.invitation-content')).not.toHaveAttribute('inert', '');
  await expect(page.locator('html')).not.toHaveAttribute('data-invitation-locked', '');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#FFF7E6');
  for (const selector of ['html', 'body']) {
    await expect(page.locator(selector)).toHaveCSS('background-color', 'rgb(255, 247, 230)');
  }
  await expect(page.locator('#main')).toBeFocused();
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'આમંત્રણ ફરી જુઓ', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('.invitation-content')).toBeHidden();
  await expect(page.locator('body')).toHaveCSS('position', 'fixed');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#641E2B');
  for (const selector of ['html', 'body']) {
    await expect(page.locator(selector)).toHaveCSS('background-color', 'rgb(100, 30, 43)');
  }
});

test('the initial HTML paints maroon before application scripts run', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 568 },
  });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(100, 30, 43)');
  await expect(page.locator('body')).toHaveCSS('position', 'fixed');
  await context.close();
});
