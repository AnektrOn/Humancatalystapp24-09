/// <reference types="cypress" />

import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client for Cypress
const supabase = createClient(
  Cypress.env('SUPABASE_URL'),
  Cypress.env('SUPABASE_ANON_KEY')
);

// ***********************************************
// Custom Commands for Supabase Integration
// ***********************************************

/**
 * Login as test user
 */
Cypress.Commands.add('loginAsTestUser', () => {
  cy.session('testUser', () => {
    cy.visit('/auth');
    
    // Fill in login form
    cy.get('[data-cy="email-input"]', { timeout: 10000 })
      .should('be.visible')
      .type(Cypress.env('TEST_USER_EMAIL'));
    
    cy.get('[data-cy="password-input"]')
      .should('be.visible')
      .type(Cypress.env('TEST_USER_PASSWORD'));
    
    // Submit login form
    cy.get('[data-cy="signin-button"]')
      .should('be.visible')
      .click();
    
    // Wait for successful login redirect
    cy.url({ timeout: 15000 }).should('include', '/app');
    
    // Verify user is logged in by checking for user elements
    cy.get('[data-cy="user-avatar"]', { timeout: 10000 }).should('exist');
  });
});

/**
 * Get Supabase client for direct database operations
 */
Cypress.Commands.add('supabase', () => {
  return cy.wrap(supabase);
});

/**
 * Wait for element and assert it contains text
 */
Cypress.Commands.add('waitForTextContent', (selector: string, expectedText: string, timeout: number = 10000) => {
  cy.get(selector, { timeout })
    .should('be.visible')
    .and('contain.text', expectedText);
});

/**
 * Wait for notification toast to appear
 */
Cypress.Commands.add('waitForToast', (expectedText: string, timeout: number = 15000) => {
  cy.get('[data-cy="toast"], .toast, [role="alert"]', { timeout })
    .should('be.visible')
    .and('contain.text', expectedText);
});

/**
 * Wait for level-up modal or notification
 */
Cypress.Commands.add('waitForLevelUpNotification', (expectedLevel: number, expectedTitle: string) => {
  // Check for level-up modal/toast
  cy.get('[data-cy="level-up-notification"], [data-cy="achievement-toast"]', { timeout: 15000 })
    .should('be.visible')
    .and('contain.text', `Level ${expectedLevel}`)
    .and('contain.text', expectedTitle);
});

/**
 * Assert player rank component shows correct level and title
 */
Cypress.Commands.add('assertPlayerRank', (expectedLevel: number, expectedTitle: string) => {
  // Look for PlayerRank component elements
  cy.get('[data-cy="player-rank"], [data-cy="level-badge"]', { timeout: 10000 })
    .should('be.visible')
    .and('contain.text', `Lvl ${expectedLevel}`)
    .and('contain.text', expectedTitle);
});

/**
 * Assert XP counter shows expected value
 */
Cypress.Commands.add('assertXPCount', (expectedXP: number) => {
  const expectedXPText = expectedXP.toLocaleString();
  cy.get('[data-cy="xp-counter"], [data-cy="total-xp"]', { timeout: 10000 })
    .should('be.visible')
    .and('contain.text', expectedXPText);
});

/**
 * Click lesson complete button and wait for processing
 */
Cypress.Commands.add('completeLessonAndWait', () => {
  // Click the mark as complete button
  cy.get('[data-cy="mark-complete-button"], [data-cy="complete-lesson-button"]', { timeout: 10000 })
    .should('be.visible')
    .and('not.be.disabled')
    .click();
  
  // Wait for the action to process
  cy.waitForStableDOM();
});

/**
 * Setup test data before running tests
 */
Cypress.Commands.add('setupTestData', () => {
  // Create test user
  cy.task('createTestUser').then((result: any) => {
    expect(result.success).to.be.true;
    cy.wrap(result).as('testUser');
  });
  
  // Create test lesson
  cy.task('createTestLesson').then((result: any) => {
    expect(result.success).to.be.true;
    cy.wrap(result).as('testLesson');
  });
});

/**
 * Cleanup test data after tests
 */
Cypress.Commands.add('cleanupTestData', () => {
  cy.task('cleanupTestUser').then((result: any) => {
    expect(result.success).to.be.true;
  });
});

/**
 * Direct database query for verification
 */
Cypress.Commands.add('verifyUserProgress', (expectedXP: number, expectedLevel: number) => {
  cy.supabase().then(async (supabase) => {
    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    expect(user).to.exist;
    
    // Check user progress
    const { data: progress } = await supabase
      .from('user_progress')
      .select('total_xp')
      .eq('user_id', user!.id)
      .single();
    
    expect(progress?.total_xp).to.equal(expectedXP);
    
    // Check user profile level
    const { data: profile } = await supabase
      .from('profiles')
      .select('level, title')
      .eq('id', user!.id)
      .single();
    
    expect(profile?.level).to.equal(expectedLevel);
    
    cy.wrap({ progress, profile }).as('databaseVerification');
  });
});

/**
 * Wait for all network requests to complete
 */
Cypress.Commands.add('waitForNetworkIdle', () => {
  // Wait for any pending requests to complete
  cy.wait(1000);
  
  // Check that no loading indicators are visible
  cy.get('[data-cy="loading"], .loading, [data-loading="true"]', { timeout: 5000 })
    .should('not.exist');
});

// ***********************************************
// TypeScript Declarations
// ***********************************************

declare global {
  namespace Cypress {
    interface Chainable {
      loginAsTestUser(): Chainable<void>;
      supabase(): Chainable<any>;
      waitForTextContent(selector: string, expectedText: string, timeout?: number): Chainable<void>;
      waitForToast(expectedText: string, timeout?: number): Chainable<void>;
      waitForLevelUpNotification(expectedLevel: number, expectedTitle: string): Chainable<void>;
      assertPlayerRank(expectedLevel: number, expectedTitle: string): Chainable<void>;
      assertXPCount(expectedXP: number): Chainable<void>;
      completeLessonAndWait(): Chainable<void>;
      setupTestData(): Chainable<void>;
      cleanupTestData(): Chainable<void>;
      verifyUserProgress(expectedXP: number, expectedLevel: number): Chainable<void>;
      waitForNetworkIdle(): Chainable<void>;
    }
  }
}
