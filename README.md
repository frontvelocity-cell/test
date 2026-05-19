# Figma Website Automation Tests

This project contains Playwright automation tests for the Figma website (https://www.figma.com/). The test suite covers various aspects of the website including homepage functionality, navigation, authentication flows, and performance testing.

## Project Structure

```
├── package.json              # Project dependencies and scripts
├── playwright.config.js      # Playwright configuration
├── tests/                    # Test files
│   ├── homepage.spec.js      # Homepage functionality tests
│   ├── navigation.spec.js    # Navigation and menu tests
│   ├── authentication.spec.js # Login/signup flow tests
│   └── performance.spec.js   # Performance and load tests
└── README.md                # This file
```

## Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager

## Installation

1. Clone this repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Install Playwright browsers:
   ```bash
   npm run install:browsers
   ```

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in headed mode (visible browser)
```bash
npm run test:headed
```

### Run tests with UI mode
```bash
npm run test:ui
```

### Debug tests
```bash
npm run test:debug
```

### Run specific test file
```bash
npx playwright test tests/homepage.spec.js
```

### Run tests on specific browser
```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

## Test Files Description

### homepage.spec.js
Tests the main homepage functionality:
- Page loading and title verification
- Main navigation visibility
- Call-to-action buttons
- Mobile responsiveness
- Console error checking

### navigation.spec.js
Tests website navigation:
- Product page navigation
- Pricing page access
- Community/resources links
- Mobile navigation menu
- Navigation state persistence

### authentication.spec.js
Tests authentication flows:
- Login page access and form validation
- Signup page access
- Social login options
- Password reset functionality
- Form field validation

### performance.spec.js
Tests website performance:
- Page load times
- Core Web Vitals metrics
- Concurrent user simulation
- Network throttling handling
- Resource optimization
- Responsive design across viewports

## Test Features

### Best Practices Implemented
- **Robust Selectors**: Uses multiple selector strategies with fallbacks
- **Proper Waits**: Implements explicit waits and networkidle states
- **Increased Timeouts**: Configured appropriate timeouts for different operations
- **Element Visibility Checks**: Verifies elements are visible before interaction
- **Error Handling**: Graceful handling of missing elements
- **Cross-browser Testing**: Tests across Chromium, Firefox, and WebKit
- **Mobile Testing**: Includes mobile-specific test scenarios

### Configuration Features
- Multiple browser support (Chrome, Firefox, Safari)
- Mobile device testing (Pixel 5, iPhone 12)
- Parallel test execution
- Automatic retries on CI
- Screenshot and video capture on failures
- Trace recording for debugging
- HTML and JUnit reporting

## Reporting

After running tests, view the HTML report:
```bash
npm run report
```

The report includes:
- Test results with pass/fail status
- Screenshots of failures
- Video recordings of failed tests
- Trace files for debugging

## CI/CD Integration

The tests are configured to work in CI environments with:
- Reduced parallelization for stability
- Automatic retries on failure
- JUnit XML output for integration
- Artifact collection (screenshots, videos, traces)

## Troubleshooting

### Common Issues

1. **Browser installation issues**:
   ```bash
   npx playwright install --force
   ```

2. **Timeout errors**:
   - Check network connectivity
   - Increase timeout in playwright.config.js
   - Verify website accessibility

3. **Element not found errors**:
   - Website structure may have changed
   - Update selectors in test files
   - Check if elements are loaded asynchronously

4. **Flaky tests**:
   - Add appropriate waits
   - Increase timeout values
   - Check for race conditions

### Debug Mode

For debugging failing tests:
```bash
npm run test:debug
```

This opens Playwright Inspector where you can:
- Step through tests
- Inspect page elements
- View console logs
- Take screenshots

## Environment Variables

Optional environment variables:
- `CI=true` - Enables CI-specific configurations
- `HEADED=true` - Runs tests in headed mode
- `SLOWMO=1000` - Adds delay between actions (in ms)

## Contributing

1. Follow the existing test structure
2. Use descriptive test names
3. Add appropriate waits and assertions
4. Test across multiple browsers
5. Update documentation for new features

## Notes

- Tests are designed to be resilient to minor UI changes
- Selectors use multiple fallback strategies
- Tests include both positive and negative scenarios
- Performance tests provide baseline metrics
- Mobile tests ensure responsive design compliance

For more information about Playwright, visit: https://playwright.dev/