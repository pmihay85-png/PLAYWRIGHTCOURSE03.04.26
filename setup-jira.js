#!/usr/bin/env node
/**
 * Interactive Jira Setup Script
 * Helps configure Jira credentials interactively
 */

const readline = require('readline');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function question(query) {
    return new Promise(resolve => rl.question(query, resolve));
}

async function setupJiraConfig() {
    console.log('🔧 Jira Configuration Setup');
    console.log('============================');
    console.log('');
    console.log('I\'ve already set your Jira URL to: https://pmihay85-1775022559432.atlassian.net');
    console.log('And your project key to: AJ');
    console.log('');
    console.log('Now we need to set up your credentials...');
    console.log('');

    try {
        // Load existing config
        const configPath = path.join(__dirname, 'jira-config.json');
        const config = require(configPath);

        // Get email
        console.log('📧 Email Address:');
        console.log('   This should be the email address you use to log into Jira.');
        const email = await question('   Enter your email: ');
        
        if (!email || !email.includes('@')) {
            console.log('❌ Please enter a valid email address');
            process.exit(1);
        }

        console.log('');
        console.log('🔑 API Token:');
        console.log('   You need to generate an API token from Atlassian.');
        console.log('   1. Go to: https://id.atlassian.com/manage-profile/security/api-tokens');
        console.log('   2. Click "Create API token"');
        console.log('   3. Give it a label like "Playwright Testing"');
        console.log('   4. Copy the generated token');
        console.log('');
        
        const token = await question('   Enter your API token: ');
        
        if (!token || token.length < 20) {
            console.log('❌ API token seems too short. Please check and try again.');
            process.exit(1);
        }

        // Update configuration
        config.jiraConfig.email = email;
        config.jiraConfig.apiToken = token;

        // Save configuration
        fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
        
        console.log('');
        console.log('✅ Configuration saved successfully!');
        console.log('');
        console.log('🧪 Testing connection...');
        
        // Test the connection
        await testConnection(config);
        
    } catch (error) {
        console.error('❌ Setup failed:', error.message);
        process.exit(1);
    } finally {
        rl.close();
    }
}

async function testConnection(config) {
    try {
        const { JiraClient } = require('./utils/JiraClient');
        const jiraClient = new JiraClient(config);
        
        // Test by searching for recent tickets in the project
        const tickets = await jiraClient.searchTickets(`project = ${config.jiraConfig.projectKey} ORDER BY created DESC`);
        
        console.log('');
        console.log('🎉 Connection successful!');
        console.log(`📊 Found ${tickets.length} tickets in project ${config.jiraConfig.projectKey}`);
        
        if (tickets.length > 0) {
            console.log('');
            console.log('📋 Recent tickets:');
            tickets.slice(0, 5).forEach(ticket => {
                console.log(`   🎫 ${ticket.key}: ${ticket.fields.summary}`);
            });
            console.log('');
            console.log('🚀 Ready to generate tests! Try:');
            console.log(`   npm run jira:generate ${tickets[0].key}`);
        }
        
    } catch (error) {
        console.log('');
        console.log('❌ Connection failed:', error.message);
        console.log('');
        console.log('💡 Common issues:');
        console.log('   - Double-check your email address');
        console.log('   - Make sure your API token is correct');
        console.log('   - Verify you have access to the Jira project');
        console.log('   - Check if your Jira URL is correct');
    }
}

// Run setup if called directly
if (require.main === module) {
    setupJiraConfig();
}

module.exports = { setupJiraConfig };