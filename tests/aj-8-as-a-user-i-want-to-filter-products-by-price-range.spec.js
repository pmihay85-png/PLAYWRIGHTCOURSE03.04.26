const { test, expect } = require('@playwright/test');
const { WarehousePage } = require('../pages/WarehousePage');

/**
 * Test generated from Jira ticket: AJ-8
 * Title: As a user I want to filter products by price range
 * Priority: Medium
 * 
 * Description: Acceptance Criteria: Price range slider visible on product listing page. Slider updates product grid in real-time without full page reload. URL params reflect current filter e.g. ?minPrice=10&maxPrice=50. Sharing URL with params pre-applies the filter. Filter persists when navigating back from product detail page. Show count of filtered results e.g. 24 products found. Out of Scope: Saving filter presets.
 * 
 * Acceptance Criteria:

 */

test.describe('AJ-8: As a user I want to filter products by price range', () => {
    
    test('As a user I want to filter products by price range', async ({ page }, testInfo) => {
        const warehousePage = new WarehousePage(page);
        
        // Set longer timeout for complex scenarios
        test.setTimeout(60000);
        
        try {
            
            // Step 1: Navigate to the application
            await warehousePage.navigate();
            await page.waitForLoadState('networkidle', { timeout: 10000 });
            
            // Step 2: Perform action: As a user I want to filter products by price range
            // TODO: Implement step: Perform action: As a user I want to filter products by price range
            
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
            await reportToJira(testInfo, 'AJ-8');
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