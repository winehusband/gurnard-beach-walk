const { test, expect } = require('@playwright/test');

test('Isle of Wight beach picker renders and changes beaches', async ({ page }) => {
  await page.goto('http://127.0.0.1:8001/?beach=totland-bay');

  await expect(page.locator('#beachTitle')).toHaveText('Totland Bay');
  await expect(page.locator('#beachSelect')).toHaveValue('totland-bay');
  await expect(page.locator('.map-pin')).toHaveCount(21);
  await expect(page.locator('#dogRule')).toContainText('Dogs allowed all year');

  await page.locator('#btnDefaultBeach').click();
  await expect(page.locator('#btnDefaultBeach')).toHaveText('Default set');

  await page.locator('#beachSelect').selectOption('ryde-west');
  await expect(page).toHaveURL(/beach=ryde-west/);
  await expect(page.locator('#beachTitle')).toHaveText('Ryde Beach West');
  await expect(page.locator('#dogRule')).toContainText('west-of-pier stretch');

  await page.locator('#beachSelect').selectOption('thorness-bay');
  await expect(page).toHaveURL(/beach=thorness-bay/);
  await expect(page.locator('#beachTitle')).toHaveText('Thorness Bay');
  await expect(page.locator('#confidenceNote')).toContainText('good first guess');
  await expect(page.locator('#confidenceNote a')).toHaveText('Help tune this beach');

  await page.locator('#confidenceNote a').click();
  await expect(page).toHaveURL(/feedback\.html\?beach=thorness-bay/);
  await expect(page.locator('#feedbackBeachName')).toHaveText('Help tune Thorness Bay');
  await expect(page.locator('.rating-guide')).toContainText('3 stars');
  await expect(page.locator('#feedbackTemplate')).toContainText('Beach: Thorness Bay');
});

test('Share button opens the device share sheet when one is available', async ({ page }) => {
  await page.addInitScript(() => {
    window.__shared = null;
    navigator.share = async (data) => { window.__shared = data; };
  });
  await page.goto('http://127.0.0.1:8001/');

  await page.locator('#btnShare').click();

  const shared = await page.evaluate(() => window.__shared);
  expect(shared.url).toBe('https://iow-beach-walk.pages.dev/');
  expect(shared.title).toBe('Isle of Wight Beach Walk');
  await expect(page.locator('#shareOptions')).toBeHidden();
});

test('Share button falls back to WhatsApp, text, email and copy link', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
  });
  await page.goto('http://127.0.0.1:8001/');

  await expect(page.locator('#shareOptions')).toBeHidden();
  await page.locator('#btnShare').click();
  await expect(page.locator('#shareOptions')).toBeVisible();

  const link = encodeURIComponent('https://iow-beach-walk.pages.dev/');
  await expect(page.locator('#shareWhatsApp')).toHaveAttribute('href', new RegExp(`^https://wa\\.me/\\?text=.*${link}$`));
  await expect(page.locator('#shareText')).toHaveAttribute('href', new RegExp(`^sms:\\?&body=.*${link}$`));
  await expect(page.locator('#shareEmail')).toHaveAttribute('href', new RegExp(`^mailto:\\?subject=.*&body=.*${link}$`));

  await page.locator('#shareCopy').click();
  await expect(page.locator('#shareStatus')).toHaveText('Link copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('https://iow-beach-walk.pages.dev/');
});
