// Create user progress record for testing
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function createUserProgress() {
  console.log('🔧 Creating user progress record...\n');

  const testUserId = "30d7e7b8-2f26-4079-ba98-9d2e9e974126";

  try {
    // Create initial user progress record
    const { data, error } = await supabase
      .from('user_progress')
      .insert({
        user_id: testUserId,
        total_xp: 0,
        current_level: 1,
        xp_to_next_level: 1000,
        level_progress_percentage: 0,
        current_school: 'ignition',
        school_progress: {},
        daily_streak: 0,
        longest_streak: 0,
        last_activity_date: new Date().toISOString(),
        streak_last_reset_date: new Date().toISOString().split('T')[0],
        weekly_xp_earned: 0,
        weekly_lessons_completed: 0,
        weekly_study_time_minutes: 0,
        weekly_reset_date: new Date().toISOString().split('T')[0],
        courses_enrolled: [],
        courses_completed: [],
        chapters_completed: [],
        lessons_started: [],
        lessons_completed: [],
        lessons_in_progress: {},
        quizzes_completed: [],
        videos_watched: [],
        current_course_id: null,
        current_chapter_id: null,
        current_lesson_id: null,
        achievements_count: 0,
        achievements_unlocked: [],
        last_achievement_earned_at: null,
        unlocked_features: ['habits', 'courses', 'stellar-map'],
        challenges_completed: [],
        tasks_completed: [],
        friends_count: 0,
        groups_joined: 0,
        posts_created: 0,
        total_watch_time_minutes: 0,
        total_habits_completed: 0,
        total_quizzes_passed: 0,
        last_lesson_started_at: null,
        last_lesson_completed_at: null,
        last_study_session_at: null,
        last_flare_claim: null,
        streak_shields: 0,
        streak_frozen_until: null,
        revealed_nodes: [],
        school_level: 1,
        school_xp_required: 2000,
        total_lessons_started: 0,
        total_lessons_completed: 0,
        total_achievements: 0,
        total_courses_enrolled: 0,
        total_courses_completed: 0
      })
      .select();

    if (error) {
      console.log(`❌ Error creating user progress: ${error.message}`);
      return;
    }

    console.log(`✅ User progress record created successfully!`);
    console.log(`📊 User ID: ${data[0].user_id}`);
    console.log(`📊 Total XP: ${data[0].total_xp}`);
    console.log(`📊 Lessons completed: ${data[0].lessons_completed}`);

    // Now test lesson completion
    console.log('\n🧪 Testing lesson completion...');
    const testLessonId = 'test-lesson-completion';
    
    const { error: updateError } = await supabase
      .from('user_progress')
      .upsert({
        user_id: testUserId,
        lessons_completed: [testLessonId],
        total_xp: 50,
        last_activity_date: new Date().toISOString(),
        last_lesson_completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });

    if (updateError) {
      console.log(`❌ Lesson completion error: ${updateError.message}`);
      return;
    }

    console.log(`✅ Lesson completion test successful!`);

    // Verify the update
    const { data: updatedUser, error: verifyError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', testUserId)
      .single();

    if (verifyError) {
      console.log(`❌ Verification error: ${verifyError.message}`);
      return;
    }

    console.log(`✅ Verification successful!`);
    console.log(`📊 Updated lessons completed: ${updatedUser.lessons_completed}`);
    console.log(`📊 Updated total XP: ${updatedUser.total_xp}`);

  } catch (err) {
    console.error('❌ Create user progress failed:', err);
  }
}

createUserProgress().catch(console.error);
