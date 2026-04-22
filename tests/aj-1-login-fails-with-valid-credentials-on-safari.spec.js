const { test, expect } = require('@playwright/test');


/**
 * Test generated from Jira ticket: AJ-1
 * Title: Login fails with valid credentials on Safari
 * Priority: High
 * 
 * Description: Steps to Reproduce: 1) Open the application in Safari 17 2) Enter valid credentials 3) Click Sign In. Current Behavior: Nothing happens. Console shows TypeError: Cannot read properties of null. Expected Behavior: User should be authenticated and redirected to dashboard. Environment: Safari 17.x / macOS Sonoma / App v1.0
 * 
 * Acceptance Criteria:

 */

test.describe('AJ-1: Login fails with valid credentials on Safari', () => {
    
    test('Login fails with valid credentials on Safari', async ({ page }, testInfo) => {
        // Set longer timeout for complex scenarios
        test.setTimeout(60000);
        
        try {
            // Step 1: Navigate to the application
            await page.goto('https://www.thewarehouse.co.nz/');
            await page.waitForLoadState('networkidle');
            
            // Step 2: Navigate to login page
            // Look for login/sign in button or link
            const loginButton = page.locator('a[href*="login"], button:has-text("Sign In"), a:has-text("Sign In"), [data-testid*="login"]').first();
            
            if (await loginButton.isVisible({ timeout: 5000 })) {
                await loginButton.click();
                await page.waitForLoadState('networkidle');
            } else {
                // Try direct navigation to login page
                await page.goto('https://www.thewarehouse.co.nz/account/login');
                await page.waitForLoadState('networkidle');
            }
            
            // Step 3: Perform login with valid credentials (reproducing the Safari issue)
            // Wait for login form to be visible
            await page.waitForSelector('input[type="email"], input[name*="email"], input[id*="email"]', { timeout: 10000 });
            
            // Fill in login credentials
            const emailField = page.locator('input[type="email"], input[name*="email"], input[id*="email"]').first();
            const passwordField = page.locator('input[type="password"], input[name*="password"], input[id*="password"]').first();
            
            await expect(emailField).toBeVisible();
            await expect(passwordField).toBeVisible();
            
            // Use test credentials
            await emailField.fill('test.user@example.com');
            await passwordField.fill('TestPassword123');
            
            // Step 4: Click Sign In button
            const signInButton = page.locator('button:has-text("Sign In"), input[type="submit"], button[type="submit"]').first();
            await expect(signInButton).toBeVisible();
            await signInButton.click();
            
            // Step 5: Check for Safari-specific login issues
            // Wait a moment for any JavaScript errors or login processing
            await page.waitForTimeout(3000);
            
            // Check if login was successful (should redirect to dashboard/account page)
            const currentUrl = page.url();
            const isOnLoginPage = currentUrl.includes('login') || currentUrl.includes('sign-in');
            
            if (isOnLoginPage) {
                // Login failed - check for error messages
                const errorMessages = await page.locator('.error, .alert, [class*="error"], [class*="alert"]').allTextContents();
                console.log('Login failed. Error messages found:', errorMessages);
                
                // Check browser console for JavaScript errors (Safari issue reproduction)
                const consoleErrors = [];
                page.on('console', msg => {
                    if (msg.type() === 'error') {
                        consoleErrors.push(msg.text());
                    }
                });
                
                // Re-attempt login to trigger any console errors
                await signInButton.click();
                await page.waitForTimeout(2000);
                
                if (consoleErrors.length > 0) {
                    console.log('Console errors detected (Safari-like behavior):', consoleErrors);
                    // This reproduces the issue described in AJ-1
                    expect(consoleErrors.some(error => error.includes('Cannot read properties of null'))).toBeTruthy();
                }
            }
            
            // Step 6: Verify expected behavior (authentication and redirect)
            // If this test is run on Safari and encounters the bug, it should fail here
            // On other browsers, it might succeed or show different behavior
            
            // Check if we're redirected to a dashboard or account page
            await page.waitForTimeout(2000);
            const finalUrl = page.url();
            
            if (finalUrl.includes('dashboard') || finalUrl.includes('account') || finalUrl.includes('profile')) {
                console.log('Login successful - redirected to:', finalUrl);
                await expect(page).toHaveURL(/dashboard|account|profile/);
            } else if (isOnLoginPage) {
                console.log('Login failed - still on login page. This may be the Safari bug described in AJ-1');
                // Document the failure for the ticket
                await expect(page.locator('.error, [class*="error"]')).toBeVisible();
            }
            
            // Additional Safari-specific checks
            // Navigate to stores section to test additional functionality
            await page.locator('[data-test-id="stores-btn"]').click();
            await page.waitForLoadState('networkidle');
            
            // Test store selection
            const papanuiStore = page.getByRole('link', { name: 'Papanui' });
            if (await papanuiStore.isVisible({ timeout: 5000 })) {
                await papanuiStore.click();
                await page.waitForLoadState('networkidle');
                
                // Verify store page loaded
                await expect(page.getByText('About The Warehouse Papanui')).toBeVisible({ timeout: 10000 });
            }
            
        } catch (error) {
            console.error('Test failed with error:', error);
            
            // Take screenshot for debugging
            await page.screenshot({ 
                path: `aj-1-login-safari-failure-${Date.now()}.png`,
                fullPage: true 
            });
            
            throw error;
        } finally {
            // Report results back to Jira
            await reportToJira(testInfo, 'AJ-1');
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