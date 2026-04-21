# Jira-Playwright Integration

## Overview

This project integrates Jira ticket management with Playwright test automation, allowing you to:
- Generate test cases automatically from Jira tickets
- Link test execution results back to Jira
- Create traceability between requirements and tests
- Update ticket status based on test outcomes

## 🚀 Quick Setup

### 1. Configure Jira Connection

Run the interactive setup to configure your Jira credentials:

```bash
npm run jira:setup
```

This will guide you through:
- Setting your email address
- Creating and configuring an API token
- Testing the connection to your Jira instance

**Your Jira Details:**
- **URL**: `https://pmihay85-1775022559432.atlassian.net`
- **Project**: `AJ`

### 2. Generate API Token

1. Go to [Atlassian API Tokens](https://id.atlassian.com/manage-profile/security/api-tokens)
2. Click "Create API token"
3. Label it "Playwright Testing" 
4. Copy the generated token
5. Use it in the setup script

## 📋 Usage Examples

### Generate Test from Single Ticket

```bash
# Generate test for a specific Jira ticket
npm run jira:generate AJ-123

# With page objects pattern
npm run jira:generate AJ-123 -- --page-objects

# With custom base URL
npm run jira:generate AJ-123 -- --base-url=https://your-app.com
```

### Generate Tests from Search

```bash
# Generate tests for all "To Do" tickets
npm run jira:search "project = AJ AND status = 'To Do'"

# Generate tests for high priority items
npm run jira:search "project = AJ AND priority = High"

# Generate tests for specific component
npm run jira:search "project = AJ AND component = 'User Interface'"
```

### View Ticket Information

```bash
# Display detailed ticket information
npm run jira:ticket AJ-123
```

## 🔧 Generated Test Structure

When you generate a test from a Jira ticket, it creates:

```javascript
const { test, expect } = require('@playwright/test');
const { WarehousePage } = require('../pages/WarehousePage');

/**
 * Test generated from Jira ticket: AJ-123
 * Title: User login functionality
 * Priority: High
 * 
 * Description: As a user, I want to log into the system...
 * 
 * Acceptance Criteria:
 * - User can enter valid credentials
 * - System validates credentials
 * - User is redirected to dashboard
 */

test.describe('AJ-123: User login functionality', () => {
    
    test('Login with valid credentials', async ({ page }, testInfo) => {
        // Auto-generated test steps based on acceptance criteria
        // TODO items for manual customization
        // Automatic Jira reporting integration
    });
});
```

## 📊 Test Reporting Integration

### Enable Jira Reporting

Run tests with Jira reporting enabled:

```bash
npm run test:jira
```

This will:
- Execute your Playwright tests normally
- Automatically post results to linked Jira tickets
- Create comments with execution details
- Include error information for failed tests

### Manual Reporting

You can also manually report results to specific tickets:

```javascript
// In your test file
const { JiraClient } = require('../utils/JiraClient');

test.afterEach(async ({ }, testInfo) => {
    if (process.env.JIRA_REPORTING === 'true') {
        const config = require('../jira-config.json');
        const jiraClient = new JiraClient(config);
        
        await jiraClient.updateTicketWithResults('AJ-123', {
            status: testInfo.status,
            duration: testInfo.duration,
            errors: testInfo.errors?.map(err => err.message) || [],
            testFile: testInfo.file,
            browserName: testInfo.project?.name || 'unknown'
        });
    }
});
```

## 🔄 JQL Query Examples

Use these JQL queries to find relevant tickets for test generation:

```bash
# All open tickets in your project
npm run jira:search "project = AJ AND status != Done"

# Recent high-priority items
npm run jira:search "project = AJ AND priority in (High, Critical) AND created >= -7d"

# Tickets assigned to you
npm run jira:search "project = AJ AND assignee = currentUser()"

# Tickets with specific labels
npm run jira:search "project = AJ AND labels = automation"

# Tickets in current sprint
npm run jira:search "project = AJ AND sprint in openSprints()"
```

## 📁 File Structure

```
├── utils/
│   ├── JiraClient.js          # Jira API integration
│   └── TestGenerator.js       # Test generation logic
├── tests/
│   └── [generated-tests].spec.js
├── jira-config.json           # Jira configuration
├── jira-test-cli.js          # Command line interface
├── setup-jira.js             # Interactive setup
└── demo-jira-integration.js  # Feature demonstration
```

## 🛠️ Configuration

The `jira-config.json` file contains:

```json
{
  "jiraConfig": {
    "baseUrl": "https://pmihay85-1775022559432.atlassian.net",
    "email": "your-email@company.com",
    "apiToken": "your-api-token",
    "projectKey": "AJ"
  },
  "testCaseFields": {
    "summary": "summary",
    "description": "description",
    "acceptanceCriteria": "customfield_10000",
    "testSteps": "customfield_10001",
    "priority": "priority",
    "labels": "labels"
  },
  "automation": {
    "updateTicketOnExecution": true,
    "createTestResultComments": true,
    "statusMapping": {
      "passed": "Done",
      "failed": "In Progress", 
      "skipped": "To Do"
    }
  }
}
```

## 🔍 Available Commands

| Command | Description | Example |
|---------|-------------|---------|
| `npm run jira:setup` | Interactive configuration setup | |
| `npm run jira:config` | View current configuration | |
| `npm run jira:generate` | Generate test from ticket ID | `npm run jira:generate AJ-123` |
| `npm run jira:search` | Generate tests from JQL query | `npm run jira:search "project = AJ"` |
| `npm run jira:ticket` | View ticket details | `npm run jira:ticket AJ-123` |
| `npm run test:jira` | Run tests with Jira reporting | |

## 🚨 Troubleshooting

### Authentication Issues
- Verify your email address is correct
- Check that your API token hasn't expired
- Ensure you have permission to access the project

### Connection Issues
- Verify the Jira URL is accessible
- Check firewall/proxy settings
- Ensure the project key is correct

### Test Generation Issues
- Check that the ticket exists and is accessible
- Verify you have permission to view ticket details
- Ensure ticket has description or acceptance criteria

## 🔗 Useful Links

- [Jira API Documentation](https://developer.atlassian.com/cloud/jira/platform/rest/v3/)
- [Playwright Documentation](https://playwright.dev/)
- [Your Jira Project](https://pmihay85-1775022559432.atlassian.net/jira/software/c/projects/AJ/boards/34)
- [API Token Management](https://id.atlassian.com/manage-profile/security/api-tokens)

## 📈 Benefits

- **Traceability**: Direct link between requirements and tests
- **Automation**: Generate tests automatically from tickets
- **Reporting**: Automatic test result updates in Jira
- **Efficiency**: Reduce manual test creation effort
- **Coverage**: Ensure all requirements have corresponding tests
- **Collaboration**: Better communication between QA and development teams