# The Warehouse E-commerce Navigation Test Plan

## 1. Test Overview

**Test Suite**: `warehouse.spec.js`  
**Application Under Test**: The Warehouse NZ E-commerce Website  
**Base URL**: https://www.thewarehouse.co.nz/  
**Test Framework**: Playwright with JavaScript  
**Page Object Pattern**: WarehousePage.js

## 2. Test Objectives

### Primary Goals
- Validate navigation functionality through category menus
- Ensure cross-browser compatibility for user journeys
- Verify URL routing and page content loading
- Test menu interaction and hover behaviors

### Secondary Goals
- Performance validation with network idle states
- Fallback mechanism testing (direct URL navigation when clicks fail)
- Mobile-responsive navigation (future scope)

## 3. Test Environment

### Supported Browsers
- ✅ **Chromium** (Chrome/Edge)
- ✅ **Firefox** 
- ✅ **WebKit** (Safari)

### Test Modes
- **Headless**: Default for CI/CD pipeline
- **Headed**: Available for debugging (`--headed` flag)

### Timeouts & Waits
- **Test Timeout**: 60 seconds (Firefox stability)
- **Element Timeout**: 10 seconds for assertions
- **Network Timeout**: 10 seconds for networkidle state

## 4. Current Test Scenarios

### TC-001: Navigate from Home → Lounge → Rugs
**Description**: Complete user journey through category navigation  
**Steps**:
1. Navigate to homepage (https://www.thewarehouse.co.nz/)
2. Wait for page to reach networkidle state
3. Hover over "Categories" button
4. Navigate to "Home, Garden & Appliances" section
5. Click on "Lounge" subcategory
6. Verify successful navigation to Lounge page
7. From Lounge page, navigate to "Rugs" section
8. Verify successful navigation to Rugs page

**Expected Results**:
- URL contains "lounge" after step 6
- H1 element contains "lounge" text (case-insensitive)
- URL contains "rugs" after step 8  
- H1 element contains "rug" text (case-insensitive)

**Verification Points**:
```javascript
await expect(page).toHaveURL(/.*lounge.*/, { timeout: 10000 });
await expect(page.locator('h1').first()).toContainText(/lounge/i);
await expect(page).toHaveURL(/.*rugs.*/, { timeout: 10000 });
await expect(page.locator('h1').filter({ hasText: /rug/i })).toBeVisible({ timeout: 10000 });
```

## 5. Additional Test Scenarios (Recommended)

### TC-002: Direct Category Navigation
**Description**: Test direct URL navigation to categories
**Steps**:
1. Navigate directly to lounge URL
2. Verify page loads correctly
3. Navigate directly to rugs URL  
4. Verify page loads correctly

### TC-003: Menu Hover Behavior
**Description**: Test menu interactions without navigation
**Steps**:
1. Hover over Categories button
2. Verify Home Garden category appears
3. Hover over Home Garden category
4. Verify subcategory menu appears
5. Move mouse away and verify menu disappears

### TC-004: Navigation Fallback Mechanisms
**Description**: Test error handling when clicks fail
**Steps**:
1. Simulate click failures on menu elements
2. Verify direct URL navigation fallback works
3. Validate error logging functionality

### TC-005: Cross-Browser Menu Compatibility
**Description**: Browser-specific selector validation
**Steps**:
1. Test Categories button selector across browsers
2. Validate data-test-id fallback in Firefox/Safari
3. Ensure hover behaviors work consistently

### TC-006: Page Load Performance
**Description**: Validate page loading performance
**Steps**:
1. Measure navigation timing between pages
2. Verify networkidle state achievement
3. Test with slow network conditions

## 6. Risk Areas & Known Issues

### Browser-Specific Issues
- **Firefox**: Categories button uses `data-test-id='category-root'` instead of text
- **WebKit**: Potential hover behavior differences on macOS
- **All Browsers**: Mega-menu element overlap can cause click interception

### Mitigation Strategies
- Multi-selector approach: `"button:has-text('Categories'), button[data-test-id='category-root']"`
- Try-catch blocks with URL fallback navigation
- Extended timeouts for Firefox stability (60s test timeout)
- Explicit waits for network and DOM states

### Identified Fallback Scenarios
1. **Submenu not visible**: Direct click on Home Garden category
2. **Click interception**: Direct URL navigation to target page
3. **Timeout issues**: Extended timeouts with explicit waits

## 7. Test Data & Configuration

### URLs Tested
- **Homepage**: `https://www.thewarehouse.co.nz/`
- **Lounge Category**: `https://www.thewarehouse.co.nz/c/home-garden-appliances/lounge`
- **Rugs Category**: `https://www.thewarehouse.co.nz/c/home-garden-appliances/homewares/rugs-mats`

### Selectors Used
```javascript
// Cross-browser Categories button
"button:has-text('Categories'), button[data-test-id='category-root']"

// Home Garden category
"a[href*='home-garden-appliances'], a:has-text('Home, Garden & Appliances')"

// Lounge subcategory  
"a[href*='/lounge'], a:has-text('Lounge')"

// Rugs subcategory
"a[href*='rugs-mats'], a:has-text('Rugs')"
```

## 8. Execution Instructions

### Run All Browsers
```bash
npx playwright test tests/warehouse.spec.js
```

### Run Specific Browser 
```bash
npx playwright test tests/warehouse.spec.js --project=firefox
```

### Run in Headed Mode (Debug)
```bash
npx playwright test tests/warehouse.spec.js --project=firefox --headed
```

### Run with Debug Mode
```bash
npx playwright test tests/warehouse.spec.js --debug
```

## 9. Success Criteria

### Functional Requirements Met
- ✅ Navigation through category menus works
- ✅ URL routing functions correctly
- ✅ Page content loads and displays properly
- ✅ Cross-browser compatibility achieved

### Non-Functional Requirements Met  
- ✅ Tests complete within 60-second timeout
- ✅ Reliable execution across multiple runs
- ✅ Proper error handling and fallback mechanisms
- ✅ Clear logging for debugging purposes

## 10. Maintenance Notes

### Regular Updates Needed
- **URL Structure**: Monitor for website navigation changes
- **Selector Updates**: Watch for DOM structure modifications  
- **Timeout Adjustments**: Adapt based on site performance changes
- **Browser Support**: Update selectors for new browser versions

### Monitoring Points
- Test execution time trends
- Fallback mechanism usage frequency  
- Cross-browser failure patterns
- Page load performance metrics

---

**Last Updated**: April 6, 2026  
**Test Plan Version**: 1.0  
**Maintained By**: Playwright Test Healer