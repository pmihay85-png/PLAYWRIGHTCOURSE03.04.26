# Playwright API Testing Framework with Fixtures

## 📁 Framework Structure

```
tests/
├── fixtures/
│   ├── api-fixtures.js       # Main fixtures for API testing
│   └── test-config.js        # Configuration and helpers
├── API_SWAGGER/
│   ├── put_request.spec.js                    # Updated with fixtures
│   ├── get_request.spec.js                    # Existing GET test
│   ├── post_request.spec.js                   # Existing POST test
│   └── comprehensive-fixtures-test.spec.js    # Demo of all fixtures
```

## 🧰 Available Fixtures

### 1. **authToken** 
Automatically handles authentication and provides JWT token.
```javascript
test('my test', async ({ authToken }) => {
    // Token is ready to use
    console.log('Token:', authToken);
});
```

### 2. **authenticatedAPI** 
Pre-configured API client with authentication and helper methods.
```javascript
test('api test', async ({ authenticatedAPI }) => {
    // Create, read, update, delete events
    const event = await authenticatedAPI.createEvent(eventData);
    const updated = await authenticatedAPI.updateEvent(id, newData);
    await authenticatedAPI.deleteEvent(id);
});
```

### 3. **testEvent** 
Creates a test event and automatically cleans it up.
```javascript
test('event test', async ({ testEvent, authenticatedAPI }) => {
    // testEvent is already created and will be cleaned up
    await authenticatedAPI.updateEvent(testEvent.id, newData);
});
```

### 4. **testEvents**
Creates multiple test events with different categories.
```javascript
test('bulk test', async ({ testEvents }) => {
    // Array of 3 different test events
    console.log(`Working with ${testEvents.length} events`);
});
```

### 5. **apiValidator** 
Validation helpers for API responses.
```javascript
test('validation test', async ({ apiValidator, authenticatedAPI }) => {
    const response = await authenticatedAPI.getEvents();
    await apiValidator.validateSuccessResponse(response);
});
```

## 🚀 Running the Tests

### Run all API tests with fixtures:
```bash
npx playwright test tests/API_SWAGGER/
```

### Run specific fixture tests:
```bash
npx playwright test put_request.spec.js
npx playwright test comprehensive-fixtures-test.spec.js
```

### Run with verbose output:
```bash
npx playwright test --reporter=line
```

## 💡 Key Benefits of Fixtures

### ✅ **Before (without fixtures):**
```javascript
test('old way', async ({ request }) => {
    // Manual login every time
    const loginResponse = await request.post('/auth/login', {...});
    const token = loginResponse.json().token;
    
    // Manual API setup every time
    const response = await request.put('/events/1', {
        headers: { 'Authorization': `Bearer ${token}` },
        data: {...}
    });
    
    // Manual validation every time
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toHaveProperty('success', true);
    
    // Manual cleanup (if any)
});
```

### ✅ **After (with fixtures):**
```javascript
test('new way', async ({ authenticatedAPI, testEvent, apiValidator }) => {
    // Everything is pre-configured!
    const response = await authenticatedAPI.updateEvent(testEvent.id, newData);
    await apiValidator.validateSuccessResponse(response);
    
    // Automatic cleanup handled by fixtures
});
```

## 🔧 Configuration

### API Configuration
All API settings are centralized in `test-config.js`:
- Base URL
- Timeouts  
- Retry settings
- Test data templates
- User credentials

### Event Templates
Pre-defined event templates for different test scenarios:
- **basicEvent**: Simple test event
- **conferenceEvent**: Conference with higher price
- **freeEvent**: Community event with no cost

## 📊 Test Examples

### Simple PUT Request:
```javascript
import { test, expect } from '../fixtures/api-fixtures.js';

test('update event', async ({ authenticatedAPI, testEvent }) => {
    const response = await authenticatedAPI.updateEvent(testEvent.id, {
        title: 'Updated Title'
    });
    expect(response.status()).toBe(200);
});
```

### Error Handling:
```javascript
test('handle errors', async ({ authenticatedAPI, apiValidator }) => {
    const response = await authenticatedAPI.updateEvent(999999, {});
    await apiValidator.validateErrorResponse(response, 404);
});
```

### Bulk Operations:
```javascript
test('bulk update', async ({ authenticatedAPI, testEvents }) => {
    const promises = testEvents.map(event => 
        authenticatedAPI.updateEvent(event.id, newData)
    );
    const responses = await Promise.all(promises);
    // All events updated in parallel
});
```

## 🛡️ Automatic Cleanup

All fixtures automatically handle cleanup:
- **authToken**: Can add logout if needed
- **testEvent**: Deletes created event after test
- **testEvents**: Deletes all created events after test
- **authenticatedAPI**: No cleanup needed

## 📈 Next Steps

1. **Run the tests** to see fixtures in action
2. **Add more fixtures** for specific needs:
   - Database fixtures
   - User management fixtures  
   - File upload fixtures
3. **Extend API client** with more helper methods
4. **Add custom validators** for specific response types

## 🎯 Best Practices

1. **Use fixtures for setup/teardown** - Avoid repetitive code
2. **Keep tests focused** - Each test should test one thing
3. **Use descriptive names** - Make tests self-documenting  
4. **Validate responses** - Always check structure and data
5. **Handle cleanup** - Prevent test data pollution

Your framework now provides clean, reusable, and maintainable API tests! 🚀