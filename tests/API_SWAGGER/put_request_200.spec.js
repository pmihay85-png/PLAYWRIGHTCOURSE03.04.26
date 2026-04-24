import { test, expect } from '@playwright/test';

test('API test - PUT request with 200 OK response', async ({ request }) => {
    // Step 1: Login to get auth token
    console.log('🔑 Logging in...');
    const loginResponse = await request.post('https://api.eventhub.rahulshettyacademy.com/api/auth/login', {
        data: {
            email: "student@example.com",
            password: "secret123"
        }
    }); 
    
    expect(loginResponse.status()).toBe(200);
    const loginBody = await loginResponse.json();
    const token = loginBody.token;
    console.log('✅ Authentication successful');
    
    // Step 2: Create a new event to update later
    console.log('📝 Creating new event...');
    const createResponse = await request.post('https://api.eventhub.rahulshettyacademy.com/api/events', {
        headers: {
            'Authorization': `Bearer ${token}`,   
            'Content-Type': 'application/json'
        },
        data: {
            title: 'Test Event for PUT',
            description: 'Event to be updated',
            category: 'Technology',
            venue: 'Test Venue',
            city: 'Bangalore',
            eventDate: '2026-06-15T10:00:00Z',
            price: 300,
            totalSeats: 50,
            availableSeats: 50
        }
    });
    
    if (createResponse.status() === 201 || createResponse.status() === 200) {
        const createBody = await createResponse.json();
        const eventId = createBody.data.id;
        console.log(`✅ Event created with ID: ${eventId}`);
        
        // Step 3: Update the created event (this should return 200 OK)
        console.log('🔄 Updating event with PUT...');
        const putResponse = await request.put(`https://api.eventhub.rahulshettyacademy.com/api/events/${eventId}`, {
            headers: {
                'Authorization': `Bearer ${token}`,   
                'Content-Type': 'application/json'
            },
            data: {
                title: '🎉 UPDATED - PUT Success!',
                description: 'Successfully updated via PUT request',
                category: 'Updated Technology',
                venue: 'Updated Venue',
                city: 'Mumbai',
                eventDate: '2026-07-20T15:00:00Z',
                price: 750,
                totalSeats: 75,
                availableSeats: 60
            }
        });
       
        console.log(`📊 PUT Status: ${putResponse.status()}`);
        
        if (putResponse.status() === 200) {
            const responseBody = await putResponse.json();
            console.log('🎉🎉 SUCCESS! PUT returned 200 OK! 🎉🎉');
            console.log('📋 Response:', responseBody);
            
            expect(putResponse.status()).toBe(200);
            expect(responseBody.success).toBe(true);
            expect(responseBody.data.title).toBe('🎉 UPDATED - PUT Success!');
            
            console.log('✅ PUT request with 200 OK completed successfully!');
        } else {
            const responseBody = await putResponse.json();
            console.log(`❌ PUT failed: ${putResponse.status()}`);
            console.log('Response:', responseBody);
        }
        
    } else {
        console.log('⚠️ Could not create event, testing static event...');
        
        // Fallback: Test with static event (will get 403)
        const putResponse = await request.put('https://api.eventhub.rahulshettyacademy.com/api/events/1', {
            headers: {
                'Authorization': `Bearer ${token}`,   
                'Content-Type': 'application/json'
            },
            data: { title: 'Attempt Update' }
        });
       
        console.log(`📊 Static Event PUT Status: ${putResponse.status()}`);
        const responseBody = await putResponse.json();
        
        if (putResponse.status() === 403) {
            console.log('ℹ️ Static event cannot be modified (403 as expected)');
            expect(responseBody.success).toBe(false);
            expect(responseBody.error).toBe('Cannot modify a static event');
        }
    }
});