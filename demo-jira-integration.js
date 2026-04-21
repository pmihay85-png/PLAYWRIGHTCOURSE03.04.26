/**
 * Demo script showing how to use Jira-Playwright integration
 * This demonstrates various ways to integrate Jira with your test automation
 */

const { TestGenerator } = require('./utils/TestGenerator');
const { JiraClient } = require('./utils/JiraClient');

async function runDemo() {
    console.log('🚀 Jira-Playwright Integration Demo');
    console.log('=====================================');
    
    try {
        // Initialize the generator (will use demo config)
        const generator = new TestGenerator('./jira-config.json');
        
        console.log('\n📋 Demo 1: Fetching ticket information');
        console.log('--------------------------------------');
        await demoTicketInfo(generator);
        
        console.log('\n🔧 Demo 2: Generating test from mock ticket');
        console.log('-------------------------------------------');
        await demoTestGeneration();
        
        console.log('\n🔍 Demo 3: Search and bulk generation');
        console.log('-------------------------------------');
        await demoSearchAndGenerate(generator);
        
        console.log('\n✅ Demo completed successfully!');
        
    } catch (error) {
        console.error('❌ Demo failed:', error.message);
        console.log('\n💡 This is expected if you haven\'t configured Jira credentials yet.');
        console.log('   Run: npm run jira:config to set up your configuration.');
    }
}

async function demoTicketInfo(generator) {
    console.log('📝 This would fetch real ticket information from Jira:');
    console.log('   - Ticket summary and description');
    console.log('   - Acceptance criteria');
    console.log('   - Priority and labels');
    console.log('   - Generate appropriate test structure');
    
    // Demo with mock ticket data
    const mockTicketData = {
        ticketId: 'DEMO-123',
        title: 'User should be able to search for products',
        description: 'As a user, I want to search for products so that I can find what I need quickly.',
        priority: 'High',
        labels: ['e-commerce', 'search', 'user-experience'],
        status: 'To Do',
        acceptanceCriteria: [
            'Search box should be visible on homepage',
            'User can enter search terms',
            'Search results display relevant products',
            'Search results can be filtered by category'
        ],
        testSteps: [
            'Navigate to homepage',
            'Locate search box',
            'Enter search term',
            'Verify search results display',
            'Test filtering functionality'
        ]
    };
    
    console.log('\n📊 Mock Ticket Data:');
    console.log(`   🎫 ID: ${mockTicketData.ticketId}`);
    console.log(`   📝 Title: ${mockTicketData.title}`);
    console.log(`   ⚡ Priority: ${mockTicketData.priority}`);
    console.log(`   ✅ Acceptance Criteria: ${mockTicketData.acceptanceCriteria.length} items`);
}

async function demoTestGeneration() {
    console.log('🔧 Generating sample test structure...');
    
    const testContent = `const { test, expect } = require('@playwright/test');
const { WarehousePage } = require('../pages/WarehousePage');

/**
 * Test generated from Jira ticket: DEMO-123
 * Title: User should be able to search for products
 * Priority: High
 * 
 * Description: As a user, I want to search for products so that I can find what I need quickly.
 * 
 * Acceptance Criteria:
 * - Search box should be visible on homepage
 * - User can enter search terms
 * - Search results display relevant products
 * - Search results can be filtered by category
 */

test.describe('DEMO-123: User should be able to search for products', () => {
    
    test('Search functionality test', async ({ page }, testInfo) => {
        const warehousePage = new WarehousePage(page);
        
        // Set longer timeout for complex scenarios
        test.setTimeout(60000);
        
        try {
            // Step 1: Navigate to homepage
            await warehousePage.navigate();
            await page.waitForLoadState('networkidle', { timeout: 10000 });
            
            // Step 2: Locate search box
            // TODO: Implement search box location
            await expect(page.locator('[data-testid="search-box"]')).toBeVisible();
            
            // Step 3: Enter search term
            await page.fill('[data-testid="search-box"]', 'laptop');
            
            // Step 4: Verify search results display
            await page.click('[data-testid="search-button"]');
            await expect(page.locator('[data-testid="search-results"]')).toBeVisible();
            
            // Step 5: Test filtering functionality
            await page.click('[data-testid="category-filter"]');
            
        } catch (error) {
            console.error('Test failed:', error);
            throw error;
        }
    });
});`;

    console.log('✅ Generated test structure with:');
    console.log('   📋 Ticket information in comments');
    console.log('   🔧 Structured test steps');
    console.log('   ✅ Acceptance criteria validation');
    console.log('   📊 Error handling and reporting');
}

async function demoSearchAndGenerate(generator) {
    console.log('🔍 Example JQL queries you could use:');
    console.log('   - project = TEST AND status = "To Do"');
    console.log('   - project = TEST AND labels = "automation"');
    console.log('   - assignee = currentUser() AND status != Done');
    console.log('   - priority in (High, Critical) AND created >= -7d');
    
    console.log('\n📝 This would:');
    console.log('   1. Search Jira using the JQL query');
    console.log('   2. Generate a test file for each matching ticket');
    console.log('   3. Include ticket references and acceptance criteria');
    console.log('   4. Create proper file structure and naming');
}

// Advanced integration examples
function showAdvancedExamples() {
    console.log('\n🚀 Advanced Integration Examples');
    console.log('===============================');
    
    console.log('\n1. 🔄 CI/CD Integration:');
    console.log('   - Run tests with JIRA_REPORTING=true');
    console.log('   - Automatically update tickets with results');
    console.log('   - Create test execution reports');
    
    console.log('\n2. 📊 Test Reporting:');
    console.log('   - Link test results back to Jira tickets');
    console.log('   - Create automated comments with execution details');
    console.log('   - Update ticket status based on test outcomes');
    
    console.log('\n3. 🔗 Traceability:');
    console.log('   - Map requirements to test cases');
    console.log('   - Track coverage of acceptance criteria');
    console.log('   - Generate traceability reports');
    
    console.log('\n4. 📈 Metrics and Analytics:');
    console.log('   - Test execution trends');
    console.log('   - Defect discovery rates');
    console.log('   - Test coverage by feature/epic');
}

// Run the demo
if (require.main === module) {
    runDemo().then(() => {
        showAdvancedExamples();
        console.log('\n💡 Next Steps:');
        console.log('   1. Configure your Jira credentials: npm run jira:config');
        console.log('   2. Generate test from ticket: npm run jira:generate TICKET-123');
        console.log('   3. Run tests with reporting: npm run test:jira');
        console.log('\n📖 For more help: node jira-test-cli.js help');
    });
}

module.exports = { runDemo };