/**
 * Jira API Client for Test Case Management
 * Handles fetching tickets and updating test results
 */

const fetch = require('node-fetch');

class JiraClient {
    constructor(config) {
        this.baseUrl = config.jiraConfig.baseUrl;
        this.email = config.jiraConfig.email;
        this.apiToken = config.jiraConfig.apiToken;
        this.projectKey = config.jiraConfig.projectKey;
        this.config = config;
        
        // Create authorization header
        this.auth = Buffer.from(`${this.email}:${this.apiToken}`).toString('base64');
    }

    /**
     * Fetch a Jira ticket by ID
     * @param {string} ticketId - Jira ticket ID (e.g., 'TEST-123')
     * @returns {Object} Jira ticket data
     */
    async getTicket(ticketId) {
        try {
            const response = await fetch(`${this.baseUrl}/rest/api/3/issue/${ticketId}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Basic ${this.auth}`,
                    'Accept': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch ticket ${ticketId}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`Error fetching Jira ticket ${ticketId}:`, error);
            throw error;
        }
    }

    /**
     * Search for tickets using JQL
     * @param {string} jql - JQL query string
     * @returns {Array} Array of Jira tickets
     */
    async searchTickets(jql) {
        try {
            const searchPayload = {
                jql: jql,
                maxResults: 50,
                fields: ['summary', 'description', 'priority', 'labels', 'status']
            };

            const response = await fetch(
                `${this.baseUrl}/rest/api/3/search/jql`, 
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Basic ${this.auth}`,
                        'Accept': 'application/json',
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(searchPayload)
                }
            );

            if (!response.ok) {
                const errorText = await response.text();
                console.log('Search API Response:', response.status, errorText);
                throw new Error(`Failed to search tickets: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            return data.issues || [];
        } catch (error) {
            console.error('Error searching Jira tickets:', error);
            throw error;
        }
    }

    /**
     * Extract test case information from a Jira ticket
     * @param {Object} ticket - Jira ticket object
     * @returns {Object} Test case data
     */
    extractTestCaseData(ticket) {
        const fields = ticket.fields;
        const testCase = {
            ticketId: ticket.key,
            title: fields.summary,
            description: fields.description?.content?.[0]?.content?.[0]?.text || fields.description || '',
            priority: fields.priority?.name || 'Medium',
            labels: fields.labels || [],
            status: fields.status?.name || 'To Do',
            acceptanceCriteria: this.extractAcceptanceCriteria(fields.description),
            testSteps: this.generateTestSteps(fields.description, fields.summary)
        };

        return testCase;
    }

    /**
     * Extract acceptance criteria from ticket description
     * @param {Object|string} description - Ticket description
     * @returns {Array} Acceptance criteria list
     */
    extractAcceptanceCriteria(description) {
        if (!description) return [];
        
        const descText = typeof description === 'string' ? 
            description : 
            description.content?.[0]?.content?.[0]?.text || '';
            
        const criteriaMatch = descText.match(/acceptance criteria:?\s*[\r\n]+(.*?)(?=\n\n|\n[A-Z]|$)/is);
        if (!criteriaMatch) return [];
        
        return criteriaMatch[1]
            .split('\n')
            .map(line => line.replace(/^[-*•]\s*/, '').trim())
            .filter(line => line.length > 0);
    }

    /**
     * Generate test steps from ticket information
     * @param {Object|string} description - Ticket description
     * @param {string} summary - Ticket summary
     * @returns {Array} Test steps
     */
    generateTestSteps(description, summary) {
        const descText = typeof description === 'string' ? 
            description : 
            description.content?.[0]?.content?.[0]?.text || '';
            
        // Look for existing test steps in description
        const stepsMatch = descText.match(/test steps:?\s*[\r\n]+(.*?)(?=\n\n|\n[A-Z]|$)/is);
        if (stepsMatch) {
            return stepsMatch[1]
                .split('\n')
                .map(line => line.replace(/^\d+\.\s*/, '').trim())
                .filter(line => line.length > 0);
        }
        
        // Generate basic test steps from summary
        const steps = [
            `Navigate to the application`,
            `Perform action: ${summary}`,
            `Verify expected behavior`,
            `Confirm success criteria are met`
        ];
        
        return steps;
    }

    /**
     * Update Jira ticket with test execution results
     * @param {string} ticketId - Jira ticket ID
     * @param {Object} testResults - Test execution results
     */
    async updateTicketWithResults(ticketId, testResults) {
        try {
            const comment = this.formatTestResultComment(testResults);
            
            await fetch(`${this.baseUrl}/rest/api/3/issue/${ticketId}/comment`, {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${this.auth}`,
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    body: {
                        content: [
                            {
                                content: [
                                    {
                                        text: comment,
                                        type: "text"
                                    }
                                ],
                                type: "paragraph"
                            }
                        ],
                        type: "doc",
                        version: 1
                    }
                })
            });
            
            console.log(`Updated Jira ticket ${ticketId} with test results`);
        } catch (error) {
            console.error(`Error updating Jira ticket ${ticketId}:`, error);
        }
    }

    /**
     * Format test results for Jira comment
     * @param {Object} testResults - Test execution results
     * @returns {string} Formatted comment
     */
    formatTestResultComment(testResults) {
        const { status, duration, errors, testFile, browserName } = testResults;
        const timestamp = new Date().toISOString();
        
        let comment = `🤖 Automated Test Execution Results\n\n`;
        comment += `📊 Status: ${status.toUpperCase()}\n`;
        comment += `⏱️ Duration: ${duration}ms\n`;
        comment += `🌐 Browser: ${browserName}\n`;
        comment += `📄 Test File: ${testFile}\n`;
        comment += `🕐 Executed: ${timestamp}\n\n`;
        
        if (status === 'failed' && errors && errors.length > 0) {
            comment += `❌ Error Details:\n${errors.join('\n')}\n\n`;
        }
        
        if (status === 'passed') {
            comment += `✅ All test steps executed successfully!\n`;
        }
        
        return comment;
    }
}

module.exports = { JiraClient };