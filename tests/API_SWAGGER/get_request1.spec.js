import {test, expect} from '@playwright/test';

test('API test - GET request with authentication', async ({request}) => {
    // Step 1: Login to get authentication token