import {test, expect} from '@playwright/test';

test('API test - GET request', async ({request}) => {
    // Send a GET request to the API endpoint
    const response = await request.get('https://jsonplaceholder.typicode.com/posts/1');
    // Verify the response status code
    expect(response.status()).toBe(200);
    // Parse the response body as JSON
    const responseBody = await response.json();
    // Verify the response body contains expected data
    expect(responseBody).toHaveProperty('id', 1);
    expect(responseBody).toHaveProperty('title');
    expect(responseBody).toHaveProperty('body');

});

test('API test - POST request', async ({request}) => {
    // Send a POST request to the API endpoint with a JSON payload
    const response = await request.post('https://jsonplaceholder.typicode.com/comments', {
        data: {
            postId: 1,
            name: 'Test User',
            email: 'test@example.com',
            body: 'This is a test comment.'
        }
    });
    // Verify the response status code
    expect(response.status()).toBe(201);    
    // Parse the response body as JSON
    const responseBody = await response.json();
    // Verify the response body contains expected data
    expect(responseBody).toHaveProperty('id');
    expect(responseBody).toHaveProperty('name', 'Test User');
    expect(responseBody).toHaveProperty('email', 'test@example.com');
    expect(responseBody).toHaveProperty('body', 'This is a test comment.');
});

test ('API test - PUT request', async ({request}) => {
    // Send a PUT request to the API endpoint with a JSON payload
    const response = await request.put('https://jsonplaceholder.typicode.com/posts/1', {
        data: {
            title: 'Updated Post',
            body: 'This is an updated test',
            userId: 1
        }
    });
    // Verify the response status code
    expect(response.status()).toBe(200);
    // Parse the response body as JSON
    const responseBody = await response.json();
    // Verify the response body contains expected data
    expect(responseBody).toHaveProperty('id', 1);
    expect(responseBody).toHaveProperty('title', 'Updated Post');
    expect(responseBody).toHaveProperty('body', 'This is an updated test');
    expect(responseBody).toHaveProperty('userId', 1);
});

test('API test - DELETE request', async ({request}) => {
    // Send a DELETE request to the API endpoint
    const response = await request.delete('https://jsonplaceholder.typicode.com/posts/1');
    // Verify the response status code
    expect(response.status()).toBe(200);
    
    // For DELETE requests, the response might be empty or contain minimal data
    // Some APIs return 204 (No Content), others return 200 with empty object
    const responseText = await response.text();
    console.log('Delete response:', responseText);

});




