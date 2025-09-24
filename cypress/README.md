# 🧪 End-to-End Testing with Cypress

## Overview

This directory contains comprehensive end-to-end tests for the Human Catalyst Beacon application, specifically focusing on the critical **"Lesson Completion → Level-Up → Achievement"** workflow.

## 🎯 What This Tests

The main test verifies the complete user journey:

1. **User completes a lesson** by clicking "Mark as Complete"
2. **XP is awarded** (50 XP for lesson completion)
3. **Level-up is triggered** when XP crosses threshold (Level 5 → Level 6)
4. **Achievement is unlocked** for reaching the new level
5. **All UI components update** in real-time to reflect the changes

## 📁 File Structure

```
cypress/
├── e2e/
│   └── level-up-workflow.cy.ts    # Main test file
├── support/
│   ├── commands.ts                 # Custom Cypress commands
│   └── e2e.ts                     # Global configuration
├── fixtures/
│   └── add-test-attributes.md     # Guide for adding test attributes
└── README.md                      # This file
```

## 🚀 Quick Start

### Prerequisites

1. **Development server running:** `npm run dev` (on localhost:5173)
2. **Supabase database** accessible and properly configured
3. **Node.js and npm** installed

### Installation

```bash
# Install Cypress (if not already installed)
npm install

# Verify installation
npx cypress verify
```

### Running Tests

#### Option 1: Interactive Mode (Development)
```bash
# Open Cypress GUI
npm run test:e2e:open

# Or use the script
./scripts/run-e2e-tests.sh
```

#### Option 2: Headless Mode (CI/CD)
```bash
# Run tests in terminal
npm run test:e2e

# Or use the script
./scripts/run-e2e-tests.sh --headless
```

## 🔧 Configuration

### Environment Variables

The tests use these environment variables (configured in `cypress.config.ts`):

```typescript
env: {
  SUPABASE_URL: 'https://isxubfqqyfhycfdaceem.supabase.co',
  SUPABASE_ANON_KEY: 'your-anon-key',
  TEST_USER_EMAIL: 'cypress-test-user@example.com',
  TEST_USER_PASSWORD: 'cypress-test-password-123',
}
```

### Test Data Setup

Before each test run, the system automatically:

1. **Creates a test user** with specific XP (13,450 - just below Level 6)
2. **Creates a test course and lesson** for completion
3. **Sets initial user state** (Level 5: "Stellar Apprentice")

After tests complete, all test data is automatically cleaned up.

## 📝 Test Scenarios

### Main Workflow Test

**File:** `level-up-workflow.cy.ts`

**Steps:**
1. Login as test user
2. Navigate to test lesson page
3. Verify initial state (Level 5, 13,450 XP)
4. Click "Mark as Complete" button
5. Wait for level-up notification (Level 6: "Acolyte of Insight")
6. Verify achievement notification appears
7. Assert PlayerRank component updates
8. Verify XP counter shows 13,500 XP
9. Check progress bar updates for next level
10. Verify state persists across page navigation
11. Perform database verification

### Edge Case Tests

1. **Rapid Multiple Clicks:** Ensures duplicate XP isn't awarded
2. **State Persistence:** Verifies data survives page refresh
3. **Error Handling:** Tests network failure scenarios

## 🏗️ Custom Commands

The test suite includes custom Cypress commands for common operations:

```typescript
// Authentication
cy.loginAsTestUser()

// Assertions
cy.assertPlayerRank(6, 'Acolyte of Insight')
cy.assertXPCount(13500)
cy.waitForLevelUpNotification(6, 'Acolyte of Insight')

// Actions
cy.completeLessonAndWait()
cy.waitForNetworkIdle()

// Data Management
cy.setupTestData()
cy.cleanupTestData()
cy.verifyUserProgress(13500, 6)
```

## 🎨 Required Test Attributes

For Cypress to locate elements, components need `data-cy` attributes:

```tsx
// Essential attributes needed
<div data-cy="player-rank">        // PlayerRank component
<Badge data-cy="level-badge">      // Level badge
<Button data-cy="mark-complete-button"> // Lesson complete button
<div data-cy="achievement-toast">  // Achievement notification
<Progress data-cy="progress-bar">  // XP progress bar
<span data-cy="total-xp">         // XP counter
```

See `cypress/fixtures/add-test-attributes.md` for complete list.

## 🚨 Troubleshooting

### Common Issues

**1. Test User Creation Fails**
```bash
# Check Supabase connection
curl -X GET "https://isxubfqqyfhycfdaceem.supabase.co/rest/v1/profiles" \
  -H "apikey: your-anon-key"
```

**2. Elements Not Found**
- Verify `data-cy` attributes are added to components
- Check if component structure changed
- Increase timeout values if needed

**3. Level-Up Not Triggering**
- Verify database triggers are working
- Check XP calculation logic
- Ensure level thresholds are correct in database

**4. Database Cleanup Issues**
```typescript
// Manual cleanup if needed
cy.task('cleanupTestUser')
```

### Debug Mode

Enable verbose logging:

```javascript
// In cypress.config.ts
video: true,
screenshotOnRunFailure: true,
```

## 📊 Test Reports

After running tests, view results:

- **Screenshots:** `cypress/screenshots/` (on failure)
- **Videos:** `cypress/videos/` (if enabled)
- **Console logs:** Available in Cypress GUI

## 🔄 CI/CD Integration

For automated testing in CI/CD pipelines:

```yaml
# Example GitHub Actions
- name: Run E2E Tests
  run: |
    npm run dev &
    wait-on http://localhost:5173
    npm run test:e2e
```

## 🤝 Contributing

When adding new tests:

1. **Follow naming convention:** `feature-name.cy.ts`
2. **Add data-cy attributes** to new components
3. **Use custom commands** for common operations
4. **Include cleanup** in `afterEach` hooks
5. **Document test scenarios** in comments

## 📚 Resources

- [Cypress Documentation](https://docs.cypress.io/)
- [Supabase Testing Guide](https://supabase.com/docs/guides/testing)
- [React Testing Best Practices](https://testing-library.com/docs/guiding-principles)

---

**Happy Testing! 🎉**

This comprehensive test suite ensures the core gamification workflow of Human Catalyst Beacon works flawlessly across all user interactions.
