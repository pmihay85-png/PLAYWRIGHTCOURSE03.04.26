const fs = require('fs');
const path = require('path');
const { JiraClient } = require('./JiraClient');

/**
 * Test Generator for creating Playwright tests from Jira tickets
 */
class TestGenerator {
    constructor(configPath = './jira-config.json') {
        // Resolve the config path relative to the project root
        let resolvedPath;
        if (path.isAbsolute(configPath)) {
            resolvedPath = configPath;
        } else if (configPath.startsWith('./')) {
            // If calling from utils directory, go up one level
            resolvedPath = path.join(__dirname, '..', configPath.substring(2));
        } else {
            // If calling from project root
            resolvedPath = path.join(process.cwd(), configPath);
        }
        
        this.config = require(resolvedPath);
        this.jiraClient = new JiraClient(this.config);
        this.testsDir = path.join(__dirname, '../tests');
    }

    /**
     * Generate test file from Jira ticket
     * @param {string} ticketId - Jira ticket ID
     * @param {Object} options - Generation options
     */
    async generateTestFromTicket(ticketId, options = {}) {
        try {
            console.log(`📋 Fetching Jira ticket: ${ticketId}`);
            const ticket = await this.jiraClient.getTicket(ticketId);
            const testCaseData = this.jiraClient.extractTestCaseData(ticket);
            
            console.log(`🔧 Generating test for: ${testCaseData.title}`);
            const testContent = this.generateTestContent(testCaseData, options);
            
            const fileName = this.generateFileName(ticketId, testCaseData.title);
            const filePath = path.join(this.testsDir, fileName);
            
            fs.writeFileSync(filePath, testContent);
            console.log(`✅ Test generated: ${filePath}`);
            
            return {
                filePath,
                testCaseData,
                fileName
            };
        } catch (error) {
            console.error(`❌ Error generating test for ${ticketId}:`, error);
            throw error;
        }
    }

    /**
     * Generate test content based on test case data
     * @param {Object} testCaseData - Test case information
     * @param {Object} options - Generation options
     * @returns {string} Test file content
     */
    generateTestContent(testCaseData, options = {}) {
        const {
            ticketId,
            title,
            description,
            priority,
            acceptanceCriteria,
            testSteps
        } = testCaseData;

        const testTemplate = `const { test, expect } = require('@playwright/test');
${options.usePageObjects ? "const { WarehousePage } = require('../pages/WarehousePage');" : ""}

/**
 * Test generated from Jira ticket: ${ticketId}
 * Title: ${title}
 * Priority: ${priority}
 * 
 * Description: ${description}
 * 
 * Acceptance Criteria:
${acceptanceCriteria.map(criteria => ` * - ${criteria}`).join('\n')}
 */

test.describe('${ticketId}: ${title}', () => {
    ${this.generateTestMethods(testCaseData, options)}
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
}`;

        return testTemplate;
    }

    /**
     * Generate test methods based on test steps
     * @param {Object} testCaseData - Test case data
     * @param {Object} options - Generation options
     * @returns {string} Test methods content
     */
    generateTestMethods(testCaseData, options = {}) {
        const { ticketId, testSteps, acceptanceCriteria } = testCaseData;
        
        let testMethod = `
    test('${testCaseData.title}', async ({ page }, testInfo) => {
        ${options.usePageObjects ? 'const warehousePage = new WarehousePage(page);' : ''}
        
        // Set longer timeout for complex scenarios
        test.setTimeout(60000);
        
        try {`;

        // Generate steps based on test steps or acceptance criteria
        const steps = testSteps.length > 0 ? testSteps : acceptanceCriteria;
        
        steps.forEach((step, index) => {
            testMethod += `
            
            // Step ${index + 1}: ${step}`;
            
            if (step.toLowerCase().includes('navigate')) {
                if (options.usePageObjects) {
                    testMethod += `
            await warehousePage.navigate();
            await page.waitForLoadState('networkidle', { timeout: 10000 });`;
                } else {
                    testMethod += `
            await page.goto('${options.baseUrl || 'https://www.thewarehouse.co.nz/'}');
            await page.waitForLoadState('networkidle');`;
                }
            } else if (step.toLowerCase().includes('click')) {
                const elementName = this.extractElementFromStep(step);
                testMethod += `
            // TODO: Implement click action for: ${elementName}
            // await page.click('selector-for-${elementName.replace(/\s+/g, '-').toLowerCase()}');`;
            } else if (step.toLowerCase().includes('verify') || step.toLowerCase().includes('confirm')) {
                testMethod += `
            // TODO: Add verification for: ${step}
            // await expect(page).toHaveURL(/expected-pattern/);
            // await expect(page.locator('selector')).toBeVisible();`;
            } else {
                testMethod += `
            // TODO: Implement step: ${step}`;
            }
        });

        testMethod += `
            
        } catch (error) {
            console.error('Test failed:', error);
            throw error;
        } finally {
            // Report results back to Jira
            await reportToJira(testInfo, '${ticketId}');
        }
    });`;

        // Add additional test scenarios based on acceptance criteria
        if (acceptanceCriteria.length > 1) {
            acceptanceCriteria.forEach((criteria, index) => {
                if (index > 0) { // Skip first one as it's already covered
                    testMethod += `
    
    test('${testCaseData.title} - Scenario ${index + 1}', async ({ page }, testInfo) => {
        // Test for: ${criteria}
        test.setTimeout(30000);
        
        try {
            // TODO: Implement test for acceptance criteria: ${criteria}
            ${options.usePageObjects ? 'const warehousePage = new WarehousePage(page);' : ''}
            
        } finally {
            await reportToJira(testInfo, '${ticketId}');
        }
    });`;
                }
            });
        }

        return testMethod;
    }

    /**
     * Extract element name from test step
     * @param {string} step - Test step description
     * @returns {string} Element name
     */
    extractElementFromStep(step) {
        const clickMatch = step.match(/click\s+(?:on\s+)?(?:the\s+)?['""]?([^'""\n]+)['""]?/i);
        return clickMatch ? clickMatch[1].trim() : 'element';
    }

    /**
     * Generate filename from ticket ID and title
     * @param {string} ticketId - Jira ticket ID
     * @param {string} title - Test title
     * @returns {string} Filename
     */
    generateFileName(ticketId, title) {
        const cleanTitle = title
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, '')
            .replace(/\s+/g, '-')
            .substring(0, 50);
            
        return `${ticketId.toLowerCase()}-${cleanTitle}.spec.js`;
    }

    /**
     * Generate multiple tests from JQL search
     * @param {string} jql - JQL query
     * @param {Object} options - Generation options
     */
    async generateTestsFromJQL(jql, options = {}) {
        try {
            console.log(`🔍 Searching tickets with JQL: ${jql}`);
            const tickets = await this.jiraClient.searchTickets(jql);
            
            console.log(`📋 Found ${tickets.length} tickets`);
            
            const results = [];
            for (const ticket of tickets) {
                try {
                    const testCaseData = this.jiraClient.extractTestCaseData(ticket);
                    const testContent = this.generateTestContent(testCaseData, options);
                    
                    const fileName = this.generateFileName(ticket.key, testCaseData.title);
                    const filePath = path.join(this.testsDir, fileName);
                    
                    fs.writeFileSync(filePath, testContent);
                    
                    results.push({
                        ticketId: ticket.key,
                        filePath,
                        fileName,
                        title: testCaseData.title
                    });
                    
                    console.log(`✅ Generated: ${fileName}`);
                } catch (error) {
                    console.error(`❌ Failed to generate test for ${ticket.key}:`, error.message);
                }
            }
            
            return results;
        } catch (error) {
            console.error('❌ Error generating tests from JQL:', error);
            throw error;
        }
    }
}

module.exports = { TestGenerator };