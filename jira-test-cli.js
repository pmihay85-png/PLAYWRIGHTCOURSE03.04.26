#!/usr/bin/env node
/**
 * CLI Tool for Jira-Playwright Integration
 * Usage: node jira-test-cli.js [command] [options]
 */

const { TestGenerator } = require('./utils/TestGenerator');
const { JiraClient } = require('./utils/JiraClient');
const fs = require('fs');
const path = require('path');

// Command line argument parsing
const args = process.argv.slice(2);
const command = args[0];

async function main() {
    if (!command) {
        printUsage();
        return;
    }

    try {
        // Check if config exists
        if (!fs.existsSync('./jira-config.json')) {
            console.log('⚠️  No jira-config.json found. Please configure your Jira connection first.');
            console.log('📝 Creating template configuration...');
            await createConfigTemplate();
            return;
        }

        const generator = new TestGenerator('./jira-config.json');

        switch (command) {
            case 'generate':
                await handleGenerate(generator, args.slice(1));
                break;
            case 'search':
                await handleSearch(generator, args.slice(1));
                break;
            case 'ticket':
                await handleTicket(generator, args.slice(1));
                break;
            case 'config':
                await handleConfig();
                break;
            case 'help':
                printUsage();
                break;
            default:
                console.log(`❌ Unknown command: ${command}`);
                printUsage();
        }
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

/**
 * Handle test generation from ticket ID
 */
async function handleGenerate(generator, args) {
    const ticketId = args[0];
    const usePageObjects = args.includes('--page-objects');
    const baseUrl = getArgValue(args, '--base-url');

    if (!ticketId) {
        console.log('❌ Please provide a ticket ID');
        console.log('📖 Usage: node jira-test-cli.js generate TEST-123 [--page-objects] [--base-url=https://example.com]');
        return;
    }

    console.log(`🚀 Generating test for ticket: ${ticketId}`);
    
    const options = {
        usePageObjects,
        baseUrl
    };

    const result = await generator.generateTestFromTicket(ticketId, options);
    
    console.log('📁 Generated files:');
    console.log(`   📄 ${result.fileName}`);
    console.log('');
    console.log('🔥 Next steps:');
    console.log('   1. Review and customize the generated test');
    console.log('   2. Update TODO items with actual selectors');
    console.log('   3. Run the test: npx playwright test ' + result.fileName);
}

/**
 * Handle JQL search and bulk generation
 */
async function handleSearch(generator, args) {
    const jql = args.join(' ');
    
    if (!jql) {
        console.log('❌ Please provide a JQL query');
        console.log('📖 Usage: node jira-test-cli.js search "project = TEST AND status = \\"To Do\\""');
        return;
    }

    console.log(`🔍 Searching with JQL: ${jql}`);
    
    const options = {
        usePageObjects: args.includes('--page-objects'),
        baseUrl: getArgValue(args, '--base-url')
    };

    const results = await generator.generateTestsFromJQL(jql, options);
    
    console.log('');
    console.log(`📊 Generated ${results.length} tests:`);
    results.forEach(result => {
        console.log(`   📄 ${result.fileName} (${result.ticketId})`);
    });
}

/**
 * Handle ticket information display
 */
async function handleTicket(generator, args) {
    const ticketId = args[0];
    
    if (!ticketId) {
        console.log('❌ Please provide a ticket ID');
        console.log('📖 Usage: node jira-test-cli.js ticket TEST-123');
        return;
    }

    console.log(`📋 Fetching ticket information: ${ticketId}`);
    
    const ticket = await generator.jiraClient.getTicket(ticketId);
    const testCaseData = generator.jiraClient.extractTestCaseData(ticket);
    
    console.log('');
    console.log('📊 Ticket Information:');
    console.log(`   🎫 ID: ${testCaseData.ticketId}`);
    console.log(`   📝 Title: ${testCaseData.title}`);
    console.log(`   ⚡ Priority: ${testCaseData.priority}`);
    console.log(`   🏷️  Labels: ${testCaseData.labels.join(', ') || 'None'}`);
    console.log(`   🔄 Status: ${testCaseData.status}`);
    console.log('');
    console.log('📖 Description:');
    console.log(`   ${testCaseData.description}`);
    console.log('');
    console.log('✅ Acceptance Criteria:');
    testCaseData.acceptanceCriteria.forEach((criteria, index) => {
        console.log(`   ${index + 1}. ${criteria}`);
    });
    console.log('');
    console.log('🔧 Proposed Test Steps:');
    testCaseData.testSteps.forEach((step, index) => {
        console.log(`   ${index + 1}. ${step}`);
    });
}

/**
 * Handle configuration
 */
async function handleConfig() {
    console.log('⚙️ Configuration Management');
    console.log('');
    
    if (fs.existsSync('./jira-config.json')) {
        const config = require('./jira-config.json');
        console.log('📋 Current Configuration:');
        console.log(`   🌐 Base URL: ${config.jiraConfig.baseUrl}`);
        console.log(`   📧 Email: ${config.jiraConfig.email}`);
        console.log(`   🔑 API Token: ${config.jiraConfig.apiToken ? '✅ Set' : '❌ Not set'}`);
        console.log(`   📁 Project Key: ${config.jiraConfig.projectKey}`);
        console.log('');
        console.log('📝 To update configuration, edit jira-config.json');
    } else {
        console.log('❌ No configuration found');
        await createConfigTemplate();
    }
}

/**
 * Create configuration template
 */
async function createConfigTemplate() {
    const template = {
        jiraConfig: {
            baseUrl: "https://your-company.atlassian.net",
            email: "your-email@company.com",
            apiToken: "your-api-token",
            projectKey: "TEST"
        },
        testCaseFields: {
            summary: "summary",
            description: "description",
            acceptanceCriteria: "customfield_10000",
            testSteps: "customfield_10001",
            priority: "priority",
            labels: "labels"
        },
        automation: {
            updateTicketOnExecution: true,
            createTestResultComments: true,
            statusMapping: {
                passed: "Done",
                failed: "In Progress",
                skipped: "To Do"
            }
        }
    };

    fs.writeFileSync('./jira-config.json', JSON.stringify(template, null, 2));
    
    console.log('✅ Created jira-config.json template');
    console.log('');
    console.log('🔧 Please update the configuration:');
    console.log('   1. Set your Jira base URL');
    console.log('   2. Add your email address');
    console.log('   3. Generate and add API token from Jira');
    console.log('   4. Set your project key');
    console.log('');
    console.log('🔗 API Token: https://id.atlassian.com/manage-profile/security/api-tokens');
}

/**
 * Get argument value
 */
function getArgValue(args, argName) {
    const arg = args.find(a => a.startsWith(argName + '='));
    return arg ? arg.split('=')[1] : null;
}

/**
 * Print usage information
 */
function printUsage() {
    console.log('🔧 Jira-Playwright Test Generator CLI');
    console.log('');
    console.log('📖 Usage:');
    console.log('   node jira-test-cli.js generate <ticket-id> [options]');
    console.log('   node jira-test-cli.js search "<jql-query>" [options]');
    console.log('   node jira-test-cli.js ticket <ticket-id>');
    console.log('   node jira-test-cli.js config');
    console.log('   node jira-test-cli.js help');
    console.log('');
    console.log('🎯 Commands:');
    console.log('   generate     Generate test from single Jira ticket');
    console.log('   search       Generate tests from JQL search results');
    console.log('   ticket       Display ticket information');
    console.log('   config       Show/create configuration');
    console.log('   help         Show this help message');
    console.log('');
    console.log('⚙️ Options:');
    console.log('   --page-objects    Use existing page object pattern');
    console.log('   --base-url=URL    Set base URL for navigation');
    console.log('');
    console.log('💡 Examples:');
    console.log('   node jira-test-cli.js generate TEST-123 --page-objects');
    console.log('   node jira-test-cli.js search "project = TEST AND status = \\"To Do\\""');
    console.log('   node jira-test-cli.js ticket TEST-456');
}

// Run the CLI
main();