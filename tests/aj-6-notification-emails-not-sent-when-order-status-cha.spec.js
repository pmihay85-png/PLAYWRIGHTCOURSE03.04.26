const { test, expect } = require('@playwright/test');


/**
 * Test generated from Jira ticket: AJ-6
 * Title: Notification emails not sent when order status changes to Shipped
 * Priority: High
 * 
 * Description: Steps to Reproduce: 1) Log in as admin 2) Go to Admin Orders 3) Select any order with status Processing 4) Change status to Shipped and save. Current Behavior: No email sent to customer. Email logs show event was never queued. Expected Behavior: Customer receives shipping confirmation email with tracking info. Environment: All environments / App v1.0
 * 
 * Acceptance Criteria:

 */

test.describe('AJ-6: Notification emails not sent when order status changes to Shipped', () => {
    
    test('Notification emails not sent when order status changes to Shipped', async ({ page }, testInfo) => {
        
        
        // Set longer timeout for complex scenarios
        test.setTimeout(60000);
        
        try {
            
            // Step 1: Navigate to the application
            await page.goto('https://www.thewarehouse.co.nz/');
            await page.waitForLoadState('networkidle');
            
            // Step 2: Perform action: Notification emails not sent when order status changes to Shipped
            // TODO: Implement step: Perform action: Notification emails not sent when order status changes to Shipped
            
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
            await reportToJira(testInfo, 'AJ-6');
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