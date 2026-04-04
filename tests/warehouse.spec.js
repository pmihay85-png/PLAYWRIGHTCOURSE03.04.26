const { test, expect } = require('@playwright/test');
const { WarehousePage } = require('../pages/WarehousePage');

// Configure this test file to always run in headed mode
test.use({ headless: false });

test('warehouse test - navigate to Lounge', async ({ page }) => {
    const warehousePage = new WarehousePage(page);

    await warehousePage.navigate();
    await warehousePage.navigateToLounge();
    
    // Verify we successfully navigated to the Lounge category
    await expect(page).toHaveURL(/.*lounge.*/);
    await expect(page.locator('h1').first()).toContainText(/lounge/i);
});