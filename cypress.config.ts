import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173',
    viewportWidth: 1280,
    viewportHeight: 720,
    video: false,
    screenshotOnRunFailure: true,
    defaultCommandTimeout: 10000,
    requestTimeout: 10000,
    responseTimeout: 10000,
    pageLoadTimeout: 30000,
    retries: {
      runMode: 2,
      openMode: 0,
    },
    env: {
      // Supabase configuration for testing
      SUPABASE_URL: 'https://isxubfqqyfhycfdaceem.supabase.co',
      SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g',
      // Test user credentials
      TEST_USER_EMAIL: 'cypress-test-user@example.com',
      TEST_USER_PASSWORD: 'cypress-test-password-123',
    },
    setupNodeEvents(on, config) {
      // Task for creating test data
      on('task', {
        async createTestUser() {
          const { createClient } = require('@supabase/supabase-js');
          
          const supabase = createClient(
            config.env.SUPABASE_URL,
            config.env.SUPABASE_ANON_KEY
          );

          try {
            // First, try to delete any existing test user
            const { data: existingUser } = await supabase.auth.admin.getUserByEmail(
              config.env.TEST_USER_EMAIL
            );
            
            if (existingUser?.user) {
              await supabase.auth.admin.deleteUser(existingUser.user.id);
            }

            // Create new test user
            const { data: authData, error: authError } = await supabase.auth.signUp({
              email: config.env.TEST_USER_EMAIL,
              password: config.env.TEST_USER_PASSWORD,
              options: {
                emailRedirectTo: undefined, // Skip email confirmation for tests
              }
            });

            if (authError) {
              throw new Error(`Auth error: ${authError.message}`);
            }

            const userId = authData.user?.id;
            if (!userId) {
              throw new Error('No user ID returned from signup');
            }

            // Create profile
            const { error: profileError } = await supabase
              .from('profiles')
              .insert({
                id: userId,
                first_name: 'Test',
                last_name: 'User',
                display_name: 'Test User',
                level: 5,
                title: 'Stellar Apprentice',
              });

            if (profileError) {
              console.warn('Profile creation error (may be expected):', profileError);
            }

            // Create user progress with specific XP (just below level 6 threshold)
            // Level 6 requires 13,500 XP, so set to 13,450
            const { error: progressError } = await supabase
              .from('user_progress')
              .insert({
                user_id: userId,
                total_xp: 13450,
                current_school: 'insight',
                lessons_completed: [],
                courses_completed: [],
                chapters_completed: [],
                quizzes_completed: [],
                daily_streak: 0,
                longest_streak: 0,
                last_activity_date: new Date().toISOString(),
              });

            if (progressError) {
              console.warn('Progress creation error (may be expected):', progressError);
            }

            return { success: true, userId, email: config.env.TEST_USER_EMAIL };
          } catch (error) {
            console.error('Error creating test user:', error);
            return { success: false, error: error.message };
          }
        },

        async cleanupTestUser() {
          const { createClient } = require('@supabase/supabase-js');
          
          const supabase = createClient(
            config.env.SUPABASE_URL,
            config.env.SUPABASE_ANON_KEY
          );

          try {
            // Get test user
            const { data: userData } = await supabase.auth.admin.getUserByEmail(
              config.env.TEST_USER_EMAIL
            );

            if (userData?.user) {
              // Delete user (cascades to other tables)
              await supabase.auth.admin.deleteUser(userData.user.id);
            }

            return { success: true };
          } catch (error) {
            console.error('Error cleaning up test user:', error);
            return { success: false, error: error.message };
          }
        },

        async createTestLesson() {
          const { createClient } = require('@supabase/supabase-js');
          
          const supabase = createClient(
            config.env.SUPABASE_URL,
            config.env.SUPABASE_ANON_KEY
          );

          try {
            // Create test course first
            const { data: courseData, error: courseError } = await supabase
              .from('courses')
              .insert({
                title: 'Cypress Test Course',
                description: 'A course created for Cypress testing',
                instructor: 'Test Instructor',
                difficulty: 'beginner',
                xp_reward: 100,
                is_published: true,
              })
              .select()
              .single();

            if (courseError) {
              throw new Error(`Course creation error: ${courseError.message}`);
            }

            // Create test lesson
            const { data: lessonData, error: lessonError } = await supabase
              .from('lessons')
              .insert({
                course_id: courseData.id,
                title: 'Test Lesson for Cypress',
                content: 'This is a test lesson created for Cypress e2e testing.',
                order_index: 1,
                duration_minutes: 10,
                xp_reward: 50,
              })
              .select()
              .single();

            if (lessonError) {
              throw new Error(`Lesson creation error: ${lessonError.message}`);
            }

            return { 
              success: true, 
              courseId: courseData.id, 
              lessonId: lessonData.id 
            };
          } catch (error) {
            console.error('Error creating test lesson:', error);
            return { success: false, error: error.message };
          }
        },
      });

      return config;
    },
  },
});
