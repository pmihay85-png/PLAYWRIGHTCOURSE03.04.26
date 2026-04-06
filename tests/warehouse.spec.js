const { test, expect } = require('@playwright/test');
const { WarehousePage } = require('../pages/WarehousePage');

test('warehouse test - navigate to Lounge then Rugs', async ({ page }) => {
    const warehousePage = new WarehousePage(page);

    // Add longer timeout for Firefox stability
    test.setTimeout(60000);
    
    await warehousePage.navigate();
    
    // Wait for page to be fully loaded before navigation
    await page.waitForLoadState('networkidle', { timeout: 10000 });
    
    await warehousePage.navigateToLounge();
    
    // Verify we successfully navigated to the Lounge category with explicit waits
    await expect(page).toHaveURL(/.*lounge.*/, { timeout: 10000 });
    await page.waitForSelector('h1', { timeout: 10000 });
    await expect(page.locator('h1').first()).toContainText(/lounge/i);
    
    // Wait a bit before navigating to rugs to ensure page is stable
    await page.waitForTimeout(1000);
    
    // Now navigate from Lounge to Rugs section
    await warehousePage.navigateFromLoungeToRugs();
    
    // Verify we successfully navigated to the Rugs category with more robust selectors
    await expect(page).toHaveURL(/.*rugs.*/, { timeout: 10000 });
    
    // Wait for content to load and use a specific selector for rugs verification
    await page.waitForLoadState('domcontentloaded');
    
    // Use a specific h1 selector to avoid strict mode violation
    await expect(page.locator('h1').filter({ hasText: /rug/i })).toBeVisible({ timeout: 10000 });

});