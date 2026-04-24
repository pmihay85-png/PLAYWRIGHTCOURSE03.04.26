import { test as base, expect } from '@playwright/test';

// API Configuration
const API_BASE_URL = 'https://api.eventhub.rahulshettyacademy.com/api';

// Test Data
const TEST_CREDENTIALS = {
    email: "student@example.com",
    password: "secret123"
};

// Extended test with custom fixtures
export const test = base.extend({
    // Authentication fixture - automatically logs in and provides token
    authToken: async ({ request }, use) => {
        console.log('🔐 Setting up authentication...');
        
        const loginResponse = await request.post(`${API_BASE_URL}/auth/login`, {
            data: TEST_CREDENTIALS
        });
        
        expect(loginResponse.status()).toBe(200);
        const loginBody = await loginResponse.json();
        const token = loginBody.token;
        
        console.log('✅ Authentication fixture ready');
        await use(token);
        
        // Teardown - could add logout here if needed
        console.log('🔒 Authentication fixture cleanup complete');
    },

    // Authenticated API client fixture
    authenticatedAPI: async ({ request, authToken }, use) => {
        const apiClient = {
            baseURL: API_BASE_URL,
            token: authToken,
            
            // Helper method for authenticated requests
            async makeAuthenticatedRequest(method, endpoint, data = null) {
                const config = {
                    headers: {
                        'Authorization': `Bearer ${this.token}`,
                        'Content-Type': 'application/json'
                    }
                };
                
                if (data) {
                    config.data = data;
                }
                
                return await request[method.toLowerCase()](`${this.baseURL}${endpoint}`, config);
            },

            // Specific API methods
            async getEvents(queryParams = '') {
                return this.makeAuthenticatedRequest('GET', `/events${queryParams}`);
            },
            
            async createEvent(eventData) {
                return this.makeAuthenticatedRequest('POST', '/events', eventData);
            },
            
            async updateEvent(eventId, eventData) {
                return this.makeAuthenticatedRequest('PUT', `/events/${eventId}`, eventData);
            },
            
            async deleteEvent(eventId) {
                return this.makeAuthenticatedRequest('DELETE', `/events/${eventId}`);
            }
        };
        
        await use(apiClient);
    },

    // Test event fixture - creates and cleans up test events
    testEvent: async ({ authenticatedAPI }, use) => {
        console.log('📝 Creating test event...');
        
        const eventData = {
            title: `Test Event ${Date.now()}`,
            description: 'Automated test event',
            category: 'Testing',
            venue: 'Test Venue',
            city: 'Bangalore',
            eventDate: '2026-12-31T23:59:00Z',
            price: 100,
            totalSeats: 50,
            availableSeats: 50
        };
        
        const response = await authenticatedAPI.createEvent(eventData);
        expect(response.status()).toBe(201);
        
        const responseBody = await response.json();
        const testEvent = responseBody.data;
        
        console.log(`✅ Test event created with ID: ${testEvent.id}`);
        
        await use(testEvent);
        
        // Cleanup - delete the test event
        try {
            console.log(`🗑️ Cleaning up test event ${testEvent.id}...`);
            await authenticatedAPI.deleteEvent(testEvent.id);
            console.log('✅ Test event cleanup complete');
        } catch (error) {
            console.log('ℹ️ Test event cleanup skipped (may have been deleted in test)');
        }
    },

    // Multiple test events fixture
    testEvents: async ({ authenticatedAPI }, use) => {
        console.log('📝 Creating multiple test events...');
        
        const events = [];
        const eventTemplates = [
            {
                title: `Conference Event ${Date.now()}`,
                category: 'Conference',
                city: 'Mumbai',
                price: 500
            },
            {
                title: `Workshop Event ${Date.now()}`,
                category: 'Workshop', 
                city: 'Delhi',
                price: 300
            },
            {
                title: `Meetup Event ${Date.now()}`,
                category: 'Meetup',
                city: 'Bangalore',
                price: 0
            }
        ];
        
        for (const template of eventTemplates) {
            const eventData = {
                ...template,
                description: `Test ${template.category.toLowerCase()}`,
                venue: `${template.city} Venue`,
                eventDate: '2026-12-31T23:59:00Z',
                totalSeats: 100,
                availableSeats: 100
            };
            
            const response = await authenticatedAPI.createEvent(eventData);
            if (response.status() === 201) {
                const responseBody = await response.json();
                events.push(responseBody.data);
            }
        }
        
        console.log(`✅ Created ${events.length} test events`);
        await use(events);
        
        // Cleanup all test events
        console.log('🗑️ Cleaning up test events...');
        for (const event of events) {
            try {
                await authenticatedAPI.deleteEvent(event.id);
            } catch (error) {
                console.log(`ℹ️ Cleanup skipped for event ${event.id}`);
            }
        }
        console.log('✅ Test events cleanup complete');
    },

    // API response validator fixture
    apiValidator: async ({}, use) => {
        const validator = {
            // Validate standard API response structure
            validateApiResponse(response, expectedStatus = 200) {
                expect(response.status()).toBe(expectedStatus);
                return response;
            },

            // Validate successful response structure
            async validateSuccessResponse(response) {
                const body = await response.json();
                expect(body).toHaveProperty('success', true);
                expect(body).toHaveProperty('data');
                return body;
            },

            // Validate error response structure
            async validateErrorResponse(response, expectedStatus = 400) {
                expect(response.status()).toBe(expectedStatus);
                const body = await response.json();
                expect(body).toHaveProperty('success', false);
                expect(body).toHaveProperty('error');
                return body;
            },

            // Validate event structure
            validateEventStructure(event) {
                expect(event).toHaveProperty('id');
                expect(event).toHaveProperty('title');
                expect(event).toHaveProperty('description');
                expect(event).toHaveProperty('category');
                expect(event).toHaveProperty('venue');
                expect(event).toHaveProperty('city');
                expect(event).toHaveProperty('eventDate');
                expect(event).toHaveProperty('price');
                expect(event).toHaveProperty('totalSeats');
                expect(event).toHaveProperty('availableSeats');
                return true;
            }
        };

        await use(validator);
    }
});

export { expect } from '@playwright/test';