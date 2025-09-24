/**
 * End-to-End Test: Lesson Completion -> Level-Up -> Achievement Workflow
 * 
 * This test verifies the complete workflow where:
 * 1. User completes a lesson
 * 2. XP is awarded and triggers a level-up
 * 3. Achievement is unlocked
 * 4. All UI components update correctly
 */

describe('Lesson Completion to Level-Up Workflow', () => {
  let testUser: any;
  let testLesson: any;

  // Test data constants
  const INITIAL_XP = 13450; // Just below Level 6 threshold (13,500)
  const LESSON_XP_REWARD = 50;
  const EXPECTED_FINAL_XP = INITIAL_XP + LESSON_XP_REWARD; // 13,500
  const EXPECTED_NEW_LEVEL = 6;
  const EXPECTED_NEW_TITLE = 'Acolyte of Insight';
  const INITIAL_LEVEL = 5;
  const INITIAL_TITLE = 'Stellar Apprentice';

  before(() => {
    // Setup test data before all tests
    cy.setupTestData();
    
    // Store test data references
    cy.get('@testUser').then((user) => {
      testUser = user;
    });
    
    cy.get('@testLesson').then((lesson) => {
      testLesson = lesson;
    });
  });

  after(() => {
    // Cleanup test data after all tests
    cy.cleanupTestData();
  });

  beforeEach(() => {
    // Login before each test
    cy.loginAsTestUser();
  });

  it('should complete the full lesson -> level-up -> achievement workflow', () => {
    // Step 1: Navigate to the test lesson page
    cy.get('@testLesson').then((lesson: any) => {
      const lessonUrl = `/app/courses/${lesson.courseId}/lessons/${lesson.lessonId}`;
      cy.visit(lessonUrl);
    });

    // Step 2: Wait for page to load and verify initial state
    cy.waitForNetworkIdle();

    // Step 3: Assert initial level and XP state
    cy.log('🔍 Verifying initial user state...');
    
    // Check initial PlayerRank component shows correct level
    cy.get('[data-cy="player-rank"]', { timeout: 10000 })
      .should('be.visible')
      .and('contain.text', `Lvl ${INITIAL_LEVEL}`)
      .and('contain.text', INITIAL_TITLE);

    // Check initial XP count
    cy.assertXPCount(INITIAL_XP);

    // Step 4: Verify lesson is not yet completed
    cy.get('[data-cy="mark-complete-button"]')
      .should('be.visible')
      .and('not.be.disabled')
      .and('contain.text', 'Mark as Complete');

    // Step 5: Click "Mark as Complete" button
    cy.log('🎯 Clicking Mark as Complete button...');
    cy.completeLessonAndWait();

    // Step 6: Wait for and verify level-up notification
    cy.log('🎉 Waiting for level-up notification...');
    cy.waitForLevelUpNotification(EXPECTED_NEW_LEVEL, EXPECTED_NEW_TITLE);

    // Step 7: Verify achievement notification appears
    cy.log('🏆 Checking for achievement notification...');
    cy.waitForToast('achievement', 15000);

    // Step 8: Wait for UI updates to complete
    cy.waitForNetworkIdle();

    // Step 9: Verify PlayerRank component updates
    cy.log('👑 Verifying PlayerRank component update...');
    cy.assertPlayerRank(EXPECTED_NEW_LEVEL, EXPECTED_NEW_TITLE);

    // Step 10: Verify XP counter updates
    cy.log('⚡ Verifying XP counter update...');
    cy.assertXPCount(EXPECTED_FINAL_XP);

    // Step 11: Verify progress bar updates (should show progress toward Level 7)
    cy.log('📊 Verifying progress bar update...');
    cy.get('[data-cy="progress-bar"], [data-cy="xp-progress"]', { timeout: 10000 })
      .should('be.visible')
      .and('have.attr', 'value')
      .then((value) => {
        // Progress should be greater than 0 but less than 100
        // (since we just reached Level 6, we should have some progress toward Level 7)
        const progressValue = parseFloat(value.toString());
        expect(progressValue).to.be.greaterThan(0);
        expect(progressValue).to.be.lessThan(100);
      });

    // Step 12: Verify lesson completion state
    cy.log('✅ Verifying lesson completion state...');
    cy.get('[data-cy="lesson-completed"], [data-cy="completion-status"]')
      .should('be.visible')
      .and('contain.text', 'Completed');

    // Step 13: Verify no error messages are displayed
    cy.log('🚫 Checking for error messages...');
    cy.get('[data-cy="error-message"], .error, [role="alert"]')
      .should('not.exist');

    // Step 14: Direct database verification
    cy.log('🔍 Performing database verification...');
    cy.verifyUserProgress(EXPECTED_FINAL_XP, EXPECTED_NEW_LEVEL);

    // Step 15: Verify achievement was recorded in database
    cy.supabase().then(async (supabase) => {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data: achievements } = await supabase
        .from('user_achievements')
        .select(`
          id,
          achievement_id,
          earned_at,
          achievements(title, description)
        `)
        .eq('user_id', user!.id)
        .order('earned_at', { ascending: false })
        .limit(1);

      // Should have at least one achievement
      expect(achievements).to.have.length.greaterThan(0);
      cy.wrap(achievements).as('newAchievements');
    });

    // Step 16: Navigate to profile page to verify persistent state
    cy.log('📋 Verifying persistent state on profile page...');
    cy.visit('/app/profile');
    cy.waitForNetworkIdle();

    // Verify level and title persist on profile page
    cy.assertPlayerRank(EXPECTED_NEW_LEVEL, EXPECTED_NEW_TITLE);
    cy.assertXPCount(EXPECTED_FINAL_XP);

    // Step 17: Navigate back to dashboard to verify global state
    cy.log('🏠 Verifying global state on dashboard...');
    cy.visit('/app');
    cy.waitForNetworkIdle();

    // Verify level and XP are consistent across pages
    cy.assertPlayerRank(EXPECTED_NEW_LEVEL, EXPECTED_NEW_TITLE);
    cy.assertXPCount(EXPECTED_FINAL_XP);

    cy.log('🎊 Workflow test completed successfully!');
  });

  it('should handle multiple rapid lesson completions correctly', () => {
    // Edge case test: Verify system handles rapid consecutive actions
    cy.get('@testLesson').then((lesson: any) => {
      const lessonUrl = `/app/courses/${lesson.courseId}/lessons/${lesson.lessonId}`;
      cy.visit(lessonUrl);
    });

    cy.waitForNetworkIdle();

    // Try to click complete button multiple times rapidly
    cy.get('[data-cy="mark-complete-button"]')
      .should('be.visible')
      .click()
      .click()
      .click(); // Multiple rapid clicks

    // Should only process once - verify XP doesn't get awarded multiple times
    cy.waitForNetworkIdle();
    cy.assertXPCount(EXPECTED_FINAL_XP); // Should still be the same amount

    // Verify button state changes to prevent duplicate completions
    cy.get('[data-cy="mark-complete-button"]')
      .should('not.exist');

    cy.get('[data-cy="lesson-completed"]')
      .should('be.visible');
  });

  it('should maintain state after page refresh', () => {
    // Verify that completed state persists after browser refresh
    cy.get('@testLesson').then((lesson: any) => {
      const lessonUrl = `/app/courses/${lesson.courseId}/lessons/${lesson.lessonId}`;
      cy.visit(lessonUrl);
    });

    cy.waitForNetworkIdle();

    // Complete the lesson
    cy.completeLessonAndWait();
    cy.waitForNetworkIdle();

    // Refresh the page
    cy.reload();
    cy.waitForNetworkIdle();

    // Verify completed state persists
    cy.get('[data-cy="lesson-completed"]')
      .should('be.visible');

    // Verify level and XP persist
    cy.assertPlayerRank(EXPECTED_NEW_LEVEL, EXPECTED_NEW_TITLE);
    cy.assertXPCount(EXPECTED_FINAL_XP);

    // Verify complete button is not available (lesson already completed)
    cy.get('[data-cy="mark-complete-button"]')
      .should('not.exist');
  });

  it('should display proper error handling for network failures', () => {
    // Test error handling by intercepting network requests
    cy.get('@testLesson').then((lesson: any) => {
      const lessonUrl = `/app/courses/${lesson.courseId}/lessons/${lesson.lessonId}`;
      
      // Intercept and fail the XP update request
      cy.intercept('PUT', '**/user_progress**', { statusCode: 500 }).as('failedXPUpdate');
      
      cy.visit(lessonUrl);
    });

    cy.waitForNetworkIdle();

    // Try to complete lesson (should fail gracefully)
    cy.completeLessonAndWait();

    // Wait for failed request
    cy.wait('@failedXPUpdate');

    // Should show appropriate error message
    cy.get('[data-cy="error-message"], .error')
      .should('be.visible')
      .and('contain.text', 'error');

    // Should not show level-up notification on failure
    cy.get('[data-cy="level-up-notification"]')
      .should('not.exist');
  });
});
