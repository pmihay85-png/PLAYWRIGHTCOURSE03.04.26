import { test, expect } from '@playwright/test';

test('API test - GET request with authentication', async ({ request }) => {
    // Step 1: Login to get authentication token
    console.log('Logging in to get auth token...');
    const loginResponse = await request.post('https://api.eventhub.rahulshettyacademy.com/api/auth/login', {
        data: {
            "email": "student@example.com",
            "password": "secret123"
        }
    });
    
    // Verify login was successful
    expect(loginResponse.status()).toBe(200);
    const loginBody = await loginResponse.json();
    expect(loginBody).toHaveProperty('token');
    expect(loginBody.token).toBeTruthy();
    
    console.log('Login successful, token received');
    
    // Step 2: Use the token to make authenticated GET request
    const response = await request.get('https://api.eventhub.rahulshettyacademy.com/api/events?category=Conference&city=Bangalore&search=summit&page=1&limit=10', {
        headers: {
            'Authorization': `Bearer ${loginBody.token}`,
            'Content-Type': 'application/json'
        }
    });
    
    // Verify response status
    expect(response.status()).toBe(200);
    
    // Parse and verify the response body
    const responseBody = await response.json();
    console.log('GET Response Status:', response.status());
    console.log('GET Response Body:', responseBody);
    
    // Verify response structure and properties
    expect(responseBody).toBeDefined();
    expect(responseBody).toHaveProperty('success');
    expect(responseBody).toHaveProperty('data');
    expect(responseBody).toHaveProperty('pagination');
    
    // Verify data is an array (can be empty)
    expect(Array.isArray(responseBody.data)).toBe(true);
    
    // Verify pagination structure
    expect(responseBody.pagination).toHaveProperty('total');
    expect(responseBody.pagination).toHaveProperty('page');
    expect(responseBody.pagination).toHaveProperty('limit');
    expect(responseBody.pagination).toHaveProperty('totalPages');
    expect(responseBody.pagination.page).toBe(1);
    expect(responseBody.pagination.limit).toBe(10);
    
    // Handle both empty and populated results
    if (responseBody.data.length > 0) {
        console.log(`Found ${responseBody.data.length} events matching the criteria`);
        
        // Verify first event structure when data exists
        const event = responseBody.data[0];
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
        expect(event).toHaveProperty('imageUrl');
        expect(event).toHaveProperty('createdAt');
        expect(event).toHaveProperty('updatedAt');
        
        // Verify filter criteria worked correctly
        expect(event.category).toContain('Conference');
        expect(event.city).toContain('Bangalore');
        
    } else {
        console.log('No events found matching the filter criteria (Conference, Bangalore, summit)');
        console.log('This is a valid response - the API is working correctly');
        expect(responseBody.pagination.total).toBe(0);
        expect(responseBody.pagination.totalPages).toBe(0);
    }
    
    console.log('✅ All API validations passed successfully!');
});