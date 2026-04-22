import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://www.thewarehouse.co.nz/');
 await page.getByRole('button', { name: 'Categories' }).click();
  await page.getByRole('link', { name: 'Health & Beauty', exact: true }).click();
  await page.getByRole('dialog', { name: 'Search region selection' }).getByLabel('Close').click();
  await page.getByRole('link', { name: 'Monday haircare', exact: true }).click();
  await page.getByRole('dialog', { name: 'Search region selection' }).getByLabel('Close').click();
  await page.getByRole('link', { name: 'Monday Haircare Hair Mask' }).first().click();
  await expect(page.locator('h1')).toContainText('Monday Haircare Hair Mask Deep Moisture 250ml');
  await page.getByRole('button', { name: 'Write a Review (opens pop-up' }).click();
  await page.getByRole('radio', { name: '5 star, select to rate the' }).click();
  await page.getByRole('button', { name: 'Close My review modal.' }).click();
  await page.getByRole('button', { name: 'Add to Cart' }).click();
  await page.locator('#region-selection-modal').getByRole('button', { name: 'Close' }).click();
  await page.getByRole('link', { name: 'Wishlist' }).click();
  await page.getByRole('link', { name: 'Start shopping' }).click();
  await page.getByRole('link', { name: 'Kids\' Clothing' }).click();
  await page.getByRole('dialog', { name: 'Search region selection' }).getByLabel('Close').click();
  await page.getByRole('link', { name: 'Girls Girls' }).click();
  await page.getByRole('dialog', { name: 'Search region selection' }).getByLabel('Close').click();
});