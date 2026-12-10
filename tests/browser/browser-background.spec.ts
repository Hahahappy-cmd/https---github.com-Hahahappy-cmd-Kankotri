import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

test.use({ hasTouch: true, isMobile: true });

const surfaces = [
  'html',
  'body',
  '#root',
  '.invitation-app',
  '.invitation-content',
  '.browser-bottom-edge',
];

async function expectPageBackground(page: Page, hex: string, rgb: string) {
  await expect(page.locator('meta[name="theme-color"]')).toHaveCount(1);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', hex);
  for (const selector of surfaces)
    await expect(page.locator(selector)).toHaveCSS('background-color', rgb);
  expect(
    await page.locator('html').evaluate((el) => el.style.getPropertyValue('--page-background')),
  ).toBe(hex);
}

test('all Safari sampling surfaces share the active background through open and replay', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expectPageBackground(page, '#641E2B', 'rgb(100, 30, 43)');
  await expect(page.locator('.invitation-content')).toBeHidden();
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
    'content',
    /viewport-fit=cover/,
  );
  await page.getByRole('button', { name: 'આમંત્રણ ખોલો', exact: true }).last().click();
  await expect(page.locator('.opening')).toHaveCount(0);
  await expect(page.locator('.opening-grain, .opening-mandala')).toHaveCount(0);
  await expectPageBackground(page, '#FFF7E6', 'rgb(255, 247, 230)');
  await expect(page.locator('.site-header')).toHaveCSS('background-color', 'rgb(255, 247, 230)');
  await expect(page.locator('.site-header')).toHaveCSS('background-image', 'none');
  await expect(page.locator('.site-header')).toHaveCSS('backdrop-filter', 'none');
  await expect(page.locator('.site-header')).toHaveCSS('opacity', '1');
  await expect(page.locator('.site-header')).toHaveCSS('position', 'sticky');
  expect(
    await page
      .locator('.invitation-app')
      .evaluate((el) => getComputedStyle(el, '::after').position),
  ).toBe('absolute');
  expect(await page.locator('body').evaluate((el) => getComputedStyle(el, '::after').content)).toBe(
    'none',
  );
  await expect(page.locator('.toast')).toHaveCSS('visibility', 'hidden');
  await expect(page.locator('.skip-link')).toHaveCSS('position', 'absolute');
  await page.locator('.skip-link').focus();
  await expect(page.locator('.skip-link')).toHaveCSS('position', 'fixed');
  await expect(page.locator('.skip-link')).toHaveCSS('top', '15px');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toHaveCSS('position', 'absolute');
  await page.getByRole('button', { name: 'આમંત્રણ ફરી જુઓ', exact: true }).click();
  await expect(page.locator('.opening')).toBeVisible();
  await expectPageBackground(page, '#641E2B', 'rgb(100, 30, 43)');
});

test('bottom-edge tint surface meets WebKit sampling geometry without intercepting taps', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const plane = page.locator('.browser-bottom-edge');
  expect(await plane.evaluate((el) => el.parentElement === document.body)).toBe(true);
  await expect(plane).toHaveCSS('position', 'fixed');
  await expect(plane).toHaveCSS('z-index', '210');
  await expect(plane).toHaveCSS('pointer-events', 'none');
  const bounds = (await plane.boundingBox())!;
  expect(bounds.x).toBeLessThanOrEqual(0);
  expect(bounds.y).toBeGreaterThanOrEqual(844 - 6);
  expect(bounds.y).toBeLessThanOrEqual(844 - 4);
  expect(bounds.height).toBeGreaterThan(10);
  expect(bounds.x + bounds.width).toBeGreaterThanOrEqual(390);
  expect(bounds.y + bounds.height).toBeGreaterThanOrEqual(844);
  await page.getByRole('button', { name: 'આમંત્રણ ખોલો', exact: true }).last().click();
  await expect(page.locator('.opening')).toHaveCount(0);
  const header = (await page.locator('.site-header').boundingBox())!;
  expect(header.height).toBe(72);
  expect(header.y).toBe(0);
  await page.getByRole('button', { name: 'English', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect(
    await page.evaluate(() =>
      document.elementFromPoint(2, innerHeight - 2)?.classList.contains('browser-bottom-edge'),
    ),
  ).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('palette changes propagate to every background and stale theme declarations cannot win', async ({
  page,
}) => {
  await page.route('**/src/config/weddingConfig.ts*', async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body:
        (await response.text()) +
        `\nweddingConfig.palette.maroon='#751C32';weddingConfig.palette.ivory='#FFF1D9';`,
    });
  });
  await page.goto('/');
  await expectPageBackground(page, '#751C32', 'rgb(117, 28, 50)');
  await page.evaluate(() => {
    document.documentElement.style.backgroundColor = '#641e2b';
    document.body.style.backgroundColor = '#641e2b';
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.content = '#641e2b';
    document.head.append(meta);
  });
  await page.getByRole('button', { name: 'આમંત્રણ ખોલો', exact: true }).last().click();
  await expect(page.locator('.opening')).toHaveCount(0);
  await expectPageBackground(page, '#FFF1D9', 'rgb(255, 241, 217)');
  await expect(page.locator('.site-header')).toHaveCSS('background-color', 'rgb(255, 241, 217)');
});
