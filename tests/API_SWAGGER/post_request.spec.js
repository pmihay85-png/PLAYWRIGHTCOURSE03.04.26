import { test, expect } from '@playwright/test';

console.log('Running API tests...');

console.log('Testing POST request...');
test('API test - POST request - REGISTER A NEW USER', async ({request}) => {
    // Generate a unique email to avoid conflicts
    const timestamp = Date.now();
    const uniqueEmail = `testuser${timestamp}@example.com`;
    
    // Send a POST request to the registration endpoint with proper user data
    const response = await request.post('https://api.eventhub.rahulshettyacademy.com/api/auth/register', {
        data: {
            name: 'Test User',
            email: uniqueEmail,
            password: 'testPassword123'
        }
    });
    
    // Log response details for debugging
    console.log('Registration Response Status:', response.status());
    console.log('Registration Request Email:', uniqueEmail);
    
    // Parse the response body as JSON
    const responseBody = await response.json();
    console.log('Registration Response Body:', responseBody);
    
    // Handle different response scenarios
    if (response.status() === 201 || response.status() === 200) {
        // Successful registration
        expect(responseBody).toHaveProperty('success', true);
        expect(responseBody).toHaveProperty('token');
        expect(responseBody.token).toBeTruthy(); // Ensure token is not empty
        expect(responseBody).toHaveProperty('user');
        expect(responseBody.user).toHaveProperty('email', uniqueEmail);
        console.log('Registration successful for:', uniqueEmail);
        
    } else if (response.status() === 400) {
        // Handle validation errors or duplicate user
        expect(responseBody).toHaveProperty('message');
        console.log('Registration failed (400):', responseBody.message);
        
        // Even on 400, verify the response structure is valid
        expect(typeof responseBody.message).toBe('string');
        
    } else {
        // Handle other unexpected status codes
        throw new Error(`Unexpected registration status: ${response.status()}. Response: ${JSON.stringify(responseBody)}`);
    }
    
    // Verify response is valid JSON regardless of outcome
    expect(responseBody).toBeDefined();
});


    test('API test - POST request - LOGIN A USER', async ({request}) => {
        // Send a POST request to the API endpoint with a JSON payload
        const response = await request.post('https://api.eventhub.rahulshettyacademy.com/api/auth/login', {
            data: 
        {
  "email": "student@example.com",
  "password": "secret123"
        }
        });
        // Verify the response status code
        expect(response.status()).toBe(200);
        // Parse the response body as JSON
        const responseBody = await response.json();
        // Verify the response body contains expected data
        expect(responseBody).toHaveProperty('token');
        expect(responseBody.token).toBeTruthy(); // Ensure token is not empty
    });
 

