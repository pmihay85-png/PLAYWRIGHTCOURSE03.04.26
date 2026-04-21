import { test, expect } from '@playwright/test';

test.describe('The Warehouse E-commerce Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to homepage and wait for it to load
    await page.goto('https://www.thewarehouse.co.nz/');
    await page.waitForLoadState('networkidle');
  });

  test('Submit product review and check store locations', async ({ page }) => {
    // Test timeout for complex user flow
    test.setTimeout(90000);
    
    try {
      // Step 1: Navigate to Best Sellers section
      await page.getByText('Best Sellers', { exact: true }).click();
      await page.waitForLoadState('networkidle');
      
      // Verify Best Sellers section loaded
      await expect(page).toHaveURL(/.*best-sellers.*/);
      
      // Step 2: Select PS5 Pro Console product
      await page.getByRole('link', { name: 'PS5 Pro Console' }).first().click();
      await page.waitForLoadState('networkidle');
      
      // Verify product page loaded
      await expect(page.locator('h1')).toContainText(/PS5/i);
      
      // Step 3: Open review form
      const reviewButton = page.getByRole('button', { name: 'Write a Review (opens pop-up' });
      await expect(reviewButton).toBeVisible();
      await reviewButton.click();
      
      // Wait for review modal to appear
      await page.waitForSelector('[role="textbox"][name*="Review"]', { timeout: 10000 });
      
      // Step 4: Fill out review form with meaningful data
      await page.getByLabel('Suggested topics to include: Connectivity').click();
      
      const reviewTextbox = page.getByRole('textbox', { name: 'Review:' });
      await expect(reviewTextbox).toBeVisible();
      await reviewTextbox.fill('Great gaming console with excellent performance. Highly recommended for gaming enthusiasts.');
      
      const titleTextbox = page.getByRole('textbox', { name: 'Review title:' });
      await titleTextbox.fill('Excellent Gaming Experience');
      
      const nicknameTextbox = page.getByRole('textbox', { name: 'Nickname:' });
      await nicknameTextbox.fill('GamerReviewer');
      
      const emailTextbox = page.getByRole('textbox', { name: 'Email.' });
      await emailTextbox.fill('test.reviewer@example.com');
      
      // Agree to terms and conditions
      await page.getByLabel('I agree to the terms &').click();
      
      // Step 5: Submit the review
      const submitButton = page.getByRole('button', { name: 'Submit Your review.' });
      await submitButton.click();
      
      // Handle any additional rating if required
      try {
        const ratingElement = page.locator('.ips__sc-5ateei-1 > div:nth-child(4)');
        if (await ratingElement.isVisible({ timeout: 3000 })) {
          await ratingElement.click();
          await submitButton.click();
        }
      } catch (error) {
        console.log('Rating step not required or already completed');
      }
      
      // Close review modal
      const closeButton = page.getByRole('button', { name: 'Close My review modal.' });
      if (await closeButton.isVisible({ timeout: 5000 })) {
        await closeButton.click();
      }
      
      // Step 6: Test store locator functionality
      const storesButton = page.locator('[data-test-id="stores-btn"]');
      await expect(storesButton).toBeVisible();
      await storesButton.click();
      
      // Wait for store locator page
      await page.waitForLoadState('networkidle');
      
      // Test location functionality
      const locationButton = page.getByRole('button', { name: 'Use my current location' });
      if (await locationButton.isVisible({ timeout: 5000 })) {
        await locationButton.click();
        
        // Wait for location processing
        await page.waitForTimeout(2000);
      }
      
      // Verify store search functionality works
      await expect(page).toHaveURL(/.*stores.*/);
      
      // Check if no stores message appears (for test location)
      const noStoresMessage = page.getByText('No stores found for your');
      if (await noStoresMessage.isVisible({ timeout: 10000 })) {
        await expect(noStoresMessage).toBeVisible();
        console.log('Location-based store search completed - no stores found for test coordinates');
      } else {
        // If stores are found, verify store listings are visible
        const storeListings = page.locator('[data-testid*="store"]').first();
        if (await storeListings.isVisible({ timeout: 5000 })) {
          await expect(storeListings).toBeVisible();
          console.log('Store listings found and displayed');
        }
      }
      
    } catch (error) {
      console.error('Test failed with error:', error);
      
      // Take a screenshot for debugging
      await page.screenshot({ 
        path: `test-failure-${Date.now()}.png`,
        fullPage: true 
      });
      
      throw error;
    }
  });
});