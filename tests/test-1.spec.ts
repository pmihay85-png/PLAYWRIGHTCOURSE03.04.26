import { test, expect } from '@playwright/test';

// Comprehensive helper function to handle all types of region selection modals
async function handleAllModals(page) {
  const modalSelectors = [
    '#region-selector-modal[aria-label="Search region selection"]',
    '#region-selection-modal',
    'div[role="dialog"][aria-label="Search region selection"]',
    '.region-selector-modal',
    '.modal.show:has-text("region")'
  ];
  
  for (const selector of modalSelectors) {
    try {
      const modal = page.locator(selector);
      const isVisible = await modal.isVisible().catch(() => false);
      
      if (isVisible) {
        console.log(`Closing modal with selector: ${selector}`);
        
        // Try multiple close button selectors
        const closeSelectors = [
          'button[aria-label="Close"]',
          '.close',
          'button.close',
          '.btn-close',
          'button:has-text("Close")',
          '[data-dismiss="modal"]',
          'button[type="button"]:visible'
        ];
        
        let modalClosed = false;
        for (const closeSelector of closeSelectors) {
          try {
            const closeButton = modal.locator(closeSelector).first();
            if (await closeButton.isVisible().catch(() => false)) {
              await closeButton.click({ timeout: 3000 });
              await modal.waitFor({ state: 'hidden', timeout: 5000 });
              console.log(`Modal closed using: ${closeSelector}`);
              modalClosed = true;
              break;
            }
          } catch (e) {
            continue;
          }
        }
        
        // If standard close didn't work, try clicking outside the modal
        if (!modalClosed) {
          try {
            await page.keyboard.press('Escape');
            await modal.waitFor({ state: 'hidden', timeout: 3000 });
            console.log('Modal closed using Escape key');
          } catch (e) {
            console.log('Failed to close modal, will proceed anyway');
          }
        }
      }
    } catch (error) {
      // Continue to next selector
      continue;
    }
  }
}

// Enhanced click function that handles modal interference
async function clickWithModalHandling(page, locator, elementName = 'element', maxRetries = 5) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`Attempting to click ${elementName} (attempt ${attempt}/${maxRetries})`);
      
      // Handle any modals before clicking
      await handleAllModals(page);
      await page.waitForTimeout(500); // Brief pause after modal handling
      
      // Ensure element is ready
      await locator.waitFor({ state: 'visible', timeout: 10000 });
      await locator.scrollIntoViewIfNeeded();
      
      // Attempt the click
      await locator.click({ timeout: 5000 });
      console.log(`Successfully clicked ${elementName}`);
      return; // Success!
      
    } catch (error) {
      console.log(`Click attempt ${attempt} failed for ${elementName}: ${error.message}`);
      
      if (attempt < maxRetries) {
        await handleAllModals(page);
        await page.waitForTimeout(1000 * attempt); // Increasing delay
      } else {
        throw new Error(`Failed to click ${elementName} after ${maxRetries} attempts. Last error: ${error.message}`);
      }
    }
  }
}

test.describe('Warehouse Navigation Test', () => {
  test('Complete e-commerce navigation flow', async ({ page }) => {
    // Configure test settings
    test.setTimeout(120000); // 2 minutes
    await page.context().setDefaultTimeout(30000);
    
    // Handle unexpected dialogs
    page.on('dialog', async dialog => {
      console.log(`Dialog: ${dialog.message()}`);
      await dialog.accept();
    });

    // Navigate to homepage
    console.log('Navigating to The Warehouse homepage...');
    await page.goto('https://www.thewarehouse.co.nz/', { waitUntil: 'networkidle' });
    
    // Close any promotional banners
    try {
      const bannerClose = page.locator('button:has-text("Close"), [aria-label="Close"]:visible').first();
      if (await bannerClose.isVisible().catch(() => false)) {
        await bannerClose.click({ timeout: 3000 });
        console.log('Closed promotional banner');
      }
    } catch (e) {
      console.log('No promotional banner to close');
    }
    
    // Step 1: Navigate to Categories
    console.log('Opening Categories menu...');
    await clickWithModalHandling(page, page.getByRole('button', { name: 'Categories' }), 'Categories button');
    await page.waitForTimeout(2000);
    
    // Step 2: Go to Health & Beauty
    console.log('Navigating to Health & Beauty...');
    await clickWithModalHandling(page, page.getByRole('link', { name: 'Health & Beauty', exact: true }), 'Health & Beauty link');
    await page.waitForLoadState('networkidle');
    
    // Step 3: Click Monday haircare
    console.log('Clicking Monday haircare...');
    await clickWithModalHandling(page, page.getByRole('link', { name: 'Monday haircare', exact: true }), 'Monday haircare link');
    await page.waitForLoadState('networkidle');
    
    // Step 4: Select hair mask product
    console.log('Selecting Monday Haircare Hair Mask...');
    await clickWithModalHandling(page, page.getByRole('link', { name: 'Monday Haircare Hair Mask' }).first(), 'Hair Mask product');
    await page.waitForLoadState('networkidle');
    
    // Verify we're on the product page
    await expect(page.locator('h1')).toContainText('Monday Haircare Hair Mask Deep Moisture 250ml', { timeout: 15000 });
    console.log('Successfully reached product page');
    
    // Step 5: Write a review
    console.log('Opening review modal...');
    await clickWithModalHandling(page, page.getByRole('button', { name: 'Write a Review (opens pop-up' }), 'Review button');
    await page.waitForTimeout(2000);
    
    console.log('Selecting 5-star rating...');
    await clickWithModalHandling(page, page.getByRole('radio', { name: '5 star, select to rate the' }), '5-star rating');
    
    console.log('Closing review modal...');
    await clickWithModalHandling(page, page.getByRole('button', { name: 'Close My review modal.' }), 'Close review button');
    await page.waitForTimeout(1000);
    
    // Step 6: Add to cart
    console.log('Adding product to cart...');
    await clickWithModalHandling(page, page.getByRole('button', { name: 'Add to Cart' }), 'Add to Cart button');
    await page.waitForLoadState('networkidle');
    
    // Step 7: Navigate to wishlist
    console.log('Navigating to Wishlist...');
    await clickWithModalHandling(page, page.getByRole('link', { name: 'Wishlist' }), 'Wishlist link');
    await page.waitForLoadState('networkidle');
    
    // Step 8: Start shopping
    console.log('Starting shopping...');
    await clickWithModalHandling(page, page.getByRole('link', { name: 'Start shopping' }), 'Start shopping link');
    await page.waitForLoadState('networkidle');
    
    // Step 9: Go to Kids' Clothing
    console.log('Navigating to Kids\' Clothing...');
    await clickWithModalHandling(page, page.getByRole('link', { name: 'Kids\' Clothing' }), 'Kids\' Clothing link');
    await page.waitForLoadState('networkidle');
    
    // Step 10: Final navigation to Girls section
    console.log('Navigating to Girls section...');
    await clickWithModalHandling(page, page.getByRole('link', { name: 'Girls Girls' }), 'Girls section link');
    await page.waitForLoadState('networkidle');
    
    // Final verification
    console.log('Verifying final page load...');
    await expect(page.locator('h1').first()).toBeVisible({ timeout: 15000 });
    
    // Additional verification to ensure we're on the Girls Clothing page
    await expect(page.locator('h1')).toContainText('Girls Clothing', { timeout: 10000 });
    
    console.log('✅ Warehouse Navigation Test completed successfully!');
  });
});