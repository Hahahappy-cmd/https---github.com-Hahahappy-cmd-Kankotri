import { test, expect } from '@playwright/test';

test('native mobile touch swipes cannot scroll or expose the closed invitation', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto(baseURL!);
  await expect(page.getByRole('dialog')).toBeVisible();
  const cdp = await context.newCDPSession(page);
  for (const direction of [1, -1]) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: 8, y: direction === 1 ? 760 : 120 }],
    });
    for (let step = 1; step <= 12; step++)
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: 8, y: (direction === 1 ? 760 : 120) - direction * step * 45 }],
      });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await expect(page.locator('.invitation-content')).toBeHidden();
    await expect(page.locator('.envelope-letter')).toBeHidden();
  }
  await page.getByRole('button', { name: 'આમંત્રણ ખોલો', exact: true }).last().tap();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('body')).not.toHaveCSS('position', 'fixed');
  await context.close();
});
