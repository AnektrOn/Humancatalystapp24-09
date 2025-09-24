// cypress/e2e/navigation.cy.ts
describe('Dashboard Navigation', () => {
  beforeEach(() => {
    // Custom command to login as test user
    cy.loginAsTestUser();
    cy.visit('/dashboard');
  });

  it('should navigate to Stellar Nexus', () => {
    // Find and click the Stellar Nexus link in the navigation
    cy.get('[data-cy="navigation-stellar-nexus"]').click();
    
    // Assert that the URL changes to the correct path
    cy.url().should('include', '/stellar-nexus');
  });

  it('should navigate to Habit Tracker', () => {
    // Find and click the Habit Tracker link in the navigation
    cy.get('[data-cy="navigation-habit-tracker"]').click();
    
    // Assert that the URL changes to the correct path
    cy.url().should('include', '/habits');
  });

  it('should navigate to Community', () => {
    // Find and click the Community link in the navigation
    cy.get('[data-cy="navigation-community"]').click();
    
    // Assert that the URL changes to the correct path
    cy.url().should('include', '/community');
  });

  it('should navigate to Profile', () => {
    // Find and click the Profile link in the navigation
    cy.get('[data-cy="navigation-profile"]').click();
    
    // Assert that the URL changes to the correct path
    cy.url().should('include', '/profile');
  });

  it('should navigate to Settings', () => {
    // Find and click the Settings link in the navigation
    cy.get('[data-cy="navigation-settings"]').click();
    
    // Assert that the URL changes to the correct path
    cy.url().should('include', '/settings');
  });

  it('should highlight active navigation item', () => {
    // Check that the Dashboard link is highlighted as active
    cy.get('[data-cy="navigation-dashboard"]')
      .should('have.class', 'bg-blue-50')
      .should('have.class', 'text-blue-700');
  });

  it('should have all navigation items visible', () => {
    // Check that all navigation items are present
    cy.get('[data-cy="navigation-dashboard"]').should('be.visible');
    cy.get('[data-cy="navigation-stellar-nexus"]').should('be.visible');
    cy.get('[data-cy="navigation-habit-tracker"]').should('be.visible');
    cy.get('[data-cy="navigation-community"]').should('be.visible');
    cy.get('[data-cy="navigation-profile"]').should('be.visible');
    cy.get('[data-cy="navigation-settings"]').should('be.visible');
  });

  it('should have proper navigation icons', () => {
    // Check that navigation items have icons
    cy.get('[data-cy="navigation-dashboard"] svg').should('exist');
    cy.get('[data-cy="navigation-stellar-nexus"] svg').should('exist');
    cy.get('[data-cy="navigation-habit-tracker"] svg').should('exist');
    cy.get('[data-cy="navigation-community"] svg').should('exist');
    cy.get('[data-cy="navigation-profile"] svg').should('exist');
    cy.get('[data-cy="navigation-settings"] svg').should('exist');
  });
});
