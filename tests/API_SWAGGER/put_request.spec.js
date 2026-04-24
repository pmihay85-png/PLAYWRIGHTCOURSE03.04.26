
import { test, expect } from '../fixtures/api-fixtures.js';

test('API test - PUT request with fixtures', async ({ authenticatedAPI, testEvent, apiValidator }) => {
    // Test updating an event using fixtures
    console.log('🔄 Testing PUT request with fixtures...');
    
    const updatedData = {
        title: '🎉 UPDATED via Fixtures!',
        description: 'Event updated using Playwright fixtures',
        category: 'Updated Category',
        venue: 'Updated Venue',
        city: 'Updated City',
        eventDate: '2026-08-15T16:00:00Z',
        price: 999,
        totalSeats: 200,
        availableSeats: 150
    };
    
    // Use the authenticated API fixture to update the test event
    const response = await authenticatedAPI.updateEvent(testEvent.id, updatedData);
    
    console.log(`📊 PUT Response Status: ${response.status()}`);
    
    // Validate response using the validator fixture
    const responseBody = await apiValidator.validateSuccessResponse(response);
    
    console.log('🎉 SUCCESS! PUT request with fixtures completed');
    console.log('📋 Updated Event:', responseBody.data);
    
    // Verify the updated data
    const updatedEvent = responseBody.data;
    expect(updatedEvent.title).toBe('🎉 UPDATED via Fixtures!');
    expect(updatedEvent.description).toBe('Event updated using Playwright fixtures');
    expect(updatedEvent.category).toBe('Updated Category');
    expect(updatedEvent.price).toBe('999');
    expect(updatedEvent.totalSeats).toBe(200);
    
    // Validate event structure using fixture validator
    apiValidator.validateEventStructure(updatedEvent);
    
    console.log('✅ All validations passed with fixtures!');
});

test('API test - GET request with multiple events fixture', async ({ authenticatedAPI, testEvents, apiValidator }) => {
    console.log('📋 Testing GET request with multiple events...');
    
    // Get all events
    const response = await authenticatedAPI.getEvents();
    apiValidator.validateApiResponse(response);
    
    const responseBody = await apiValidator.validateSuccessResponse(response);
    
    // Verify our test events are in the response
    const eventTitles = responseBody.data.map(event => event.title);
    console.log(`Found ${responseBody.data.length} total events`);
    
    // Check that at least some of our test events are present
    let foundTestEvents = 0;
    for (const testEvent of testEvents) {
        if (eventTitles.some(title => title.includes(testEvent.title))) {
            foundTestEvents++;
        }
    }
    
    console.log(`✅ Found ${foundTestEvents} of our ${testEvents.length} test events in response`);
    expect(foundTestEvents).toBeGreaterThan(0);
});

test('API test - Error handling with fixtures', async ({ authenticatedAPI, apiValidator }) => {
    console.log('❌ Testing error handling with fixtures...');
    
    // Try to update a non-existent event  
    const response = await authenticatedAPI.updateEvent(999999, {
        title: 'This should fail'
    });
    
    // API returns 400 for invalid event ID, not 404
    const errorBody = await apiValidator.validateErrorResponse(response, 400);
    
    console.log('✅ Error handling validated:', errorBody.error);
    expect(errorBody.error).toBeTruthy();
});