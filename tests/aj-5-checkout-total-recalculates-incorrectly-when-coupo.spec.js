const { test, expect } = require('@playwright/test');


/**
 * Test generated from Jira ticket: AJ-5
 * Title: Checkout total recalculates incorrectly when coupon is removed
 * Priority: Critical
 * 
 * Description: Steps to Reproduce: 1) Add items to cart (total $100.00) 2) Apply coupon SAVE20 (20% off = $80.00) 3) Remove the coupon code. Current Behavior: Total shows $84.00 instead of $100.00. Expected Behavior: Total should revert exactly to $100.00 when coupon is removed. Environment: All browsers / App v1.0
 * 
 * Acceptance Criteria:

 */

test.describe('AJ-5: Checkout total recalculates incorrectly when coupon is removed', () => {
    
    test('Checkout total recalculates incorrectly when coupon is removed', async ({ page }, testInfo) => {
        
        
        // Set longer timeout for complex scenarios
        test.setTimeout(60000);
        
        try {
            
            // Step 1: Navigate to the application
            await page.goto('https://www.thewarehouse.co.nz/');
            await page.waitForLoadState('networkidle');
            
            // Step 2: Perform action: Checkout total recalculates incorrectly when coupon is removed
            // TODO: Implement step: Perform action: Checkout total recalculates incorrectly when coupon is removed
            
            // Step 3: Verify expected behavior
            // TODO: Add verification for: Verify expected behavior
            // await expect(page).toHaveURL(/expected-pattern/);
            // await expect(page.locator('selector')).toBeVisible();
            
            // Step 4: Confirm success criteria are met
            // TODO: Add verification for: Confirm success criteria are met
            // await expect(page).toHaveURL(/expected-pattern/);
            // await expect(page.locator('selector')).toBeVisible();
            
        } catch (error) {
            console.error('Test failed:', error);
            throw error;
        } finally {
            // Report results back to Jira
            await reportToJira(testInfo, 'AJ-5');
        }
    });
});

// Helper function to report results back to Jira
async function reportToJira(testInfo, ticketId) {
    if (process.env.JIRA_REPORTING === 'true') {
        const { JiraClient } = require('../utils/JiraClient');
        const config = require('../jira-config.json');
        const jiraClient = new JiraClient(config);
        
        const testResults = {
            status: testInfo.status,
            duration: testInfo.duration,
            errors: testInfo.errors?.map(err => err.message) || [],
            testFile: testInfo.file,
            browserName: testInfo.project?.name || 'unknown'
        };
        
        try {
            await jiraClient.updateTicketWithResults(ticketId, testResults);
        } catch (error) {
            console.log('Could not update Jira ticket:', error.message);
        }
    }
}