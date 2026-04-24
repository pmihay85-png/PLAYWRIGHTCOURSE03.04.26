// Global test configuration and fixtures
export const testConfig = {
    // API Configuration
    api: {
        baseUrl: 'https://api.eventhub.rahulshettyacademy.com/api',
        timeout: 30000,
        retries: 2
    },
    
    // Test Data Templates
    eventTemplates: {
        basicEvent: {
            title: 'Basic Test Event',
            description: 'Standard test event',
            category: 'Testing',
            venue: 'Test Venue',
            city: 'Bangalore',
            price: 100,
            totalSeats: 50,
            availableSeats: 50
        },
        
        conferenceEvent: {
            title: 'Tech Conference',
            description: 'Technology conference event',
            category: 'Conference',
            venue: 'Convention Center',
            city: 'Mumbai',
            price: 500,
            totalSeats: 200,
            availableSeats: 200
        },
        
        freeEvent: {
            title: 'Free Community Event',
            description: 'Free event for community',
            category: 'Community',
            venue: 'Community Center',
            city: 'Delhi',
            price: 0,
            totalSeats: 100,
            availableSeats: 100
        }
    },
    
    // Test Users
    users: {
        standard: {
            email: "student@example.com",
            password: "secret123"
        },
        // Add more test users as needed
    },
    
    // Test Environment Settings
    environment: {
        cleanupAfterTests: true,
        logLevel: 'info',
        screenshotOnFailure: true
    }
};

// Utility functions for fixtures
export const fixtureHelpers = {
    // Generate unique test data
    generateUniqueEventData(template = 'basicEvent') {
        const baseEvent = testConfig.eventTemplates[template];
        const timestamp = Date.now();
        
        return {
            ...baseEvent,
            title: `${baseEvent.title} ${timestamp}`,
            eventDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days from now
        };
    },
    
    // Create multiple events with different templates
    generateMultipleEvents(count = 3) {
        const templates = Object.keys(testConfig.eventTemplates);
        const events = [];
        
        for (let i = 0; i < count; i++) {
            const template = templates[i % templates.length];
            events.push(this.generateUniqueEventData(template));
        }
        
        return events;
    },
    
    // Wait for a condition with timeout
    async waitForCondition(conditionFn, timeout = 5000, interval = 500) {
        const start = Date.now();
        
        while (Date.now() - start < timeout) {
            if (await conditionFn()) {
                return true;
            }
            await new Promise(resolve => setTimeout(resolve, interval));
        }
        
        throw new Error(`Condition not met within ${timeout}ms`);
    }
};