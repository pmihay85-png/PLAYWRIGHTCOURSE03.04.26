const { test, expect } = require('@playwright/test');


/**
 * Test generated from Jira ticket: AJ-3
 * Title: Search results page breaks on empty query submission
 * Priority: High
 * 
 * Description: Steps to Reproduce: 1) Navigate to the search page 2) Leave the search field empty 3) Click Search or press Enter. Current Behavior: HTTP 500 error. Page shows generic error screen. Expected Behavior: Show empty results state with message: Please enter a search term. Environment: All browsers / App v1.0
 * 
 * Acceptance Criteria:

 */

test.describe('AJ-3: Search results page breaks on empty query submission', () => {
    
    test('Search results page breaks on empty query submission', async ({ page }, testInfo) => {
        
        
        // Set longer timeout for complex scenarios
        test.setTimeout(60000);
        
        try {
            
            // Step 1: Navigate to the application
            await page.goto('https://www.thewarehouse.co.nz/');
            await page.waitForLoadState('networkidle');
            
            // Step 2: Perform action: Search results page breaks on empty query submission
            // TODO: Implement step: Perform action: Search results page breaks on empty query submission
            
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
            await reportToJira(testInfo, 'AJ-3');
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