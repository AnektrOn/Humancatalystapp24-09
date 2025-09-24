// Test the fixed lesson completion
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function testFixedLessonCompletion() {
  console.log('🧪 Testing fixed lesson completion...\n');

  const testUserId = "30d7e7b8-2f26-4079-ba98-9d2e9e974126";
  const testLessonId = "test-lesson-fixed-123";

  try {
    // Get current user progress
    const { data: existingProgress, error: fetchError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', testUserId)
      .single();

    if (fetchError) {
      console.log(`❌ Error fetching user progress: ${fetchError.message}`);
      return;
    }

    console.log(`📊 Current lessons completed: ${existingProgress.lessons_completed}`);
    console.log(`📊 Current total XP: ${existingProgress.total_xp}`);

    // Check if lesson is already completed
    if (existingProgress.lessons_completed.includes(testLessonId)) {
      console.log(`⚠️ Lesson already completed, removing it first for testing...`);
      
      // Remove the test lesson for clean testing
      const filteredLessons = existingProgress.lessons_completed.filter(id => id !== testLessonId);
      await supabase
        .from('user_progress')
        .upsert({
          user_id: testUserId,
          lessons_completed: filteredLessons,
          total_xp: existingProgress.total_xp - 50,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        });
      
      console.log(`✅ Test lesson removed for clean testing`);
    }

    // Now test the completion
    const currentLessonsCompleted = existingProgress.lessons_completed || [];
    const currentXP = existingProgress.total_xp || 0;

    const updatedLessonsCompleted = [...currentLessonsCompleted, testLessonId];
    const newXP = currentXP + 50;

    console.log(`\n🔄 Updating user progress...`);
    console.log(`📊 Adding lesson: ${testLessonId}`);
    console.log(`📊 New lessons completed: ${updatedLessonsCompleted}`);
    console.log(`📊 New total XP: ${newXP}`);

    const { error: upsertError } = await supabase
      .from('user_progress')
      .upsert({
        user_id: testUserId,
        lessons_completed: updatedLessonsCompleted,
        total_xp: newXP,
        last_activity_date: new Date().toISOString(),
        last_lesson_completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });

    if (upsertError) {
      console.log(`❌ Update error: ${upsertError.message}`);
      return;
    }

    console.log(`✅ Lesson completion successful!`);

    // Verify the update
    const { data: updatedProgress, error: verifyError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', testUserId)
      .single();

    if (verifyError) {
      console.log(`❌ Verification error: ${verifyError.message}`);
      return;
    }

    console.log(`\n✅ Verification successful!`);
    console.log(`📊 Updated lessons completed: ${updatedProgress.lessons_completed}`);
    console.log(`📊 Updated total XP: ${updatedProgress.total_xp}`);
    console.log(`📊 Last lesson completed at: ${updatedProgress.last_lesson_completed_at}`);

  } catch (err) {
    console.error('❌ Test failed:', err);
  }
}

testFixedLessonCompletion().catch(console.error);
