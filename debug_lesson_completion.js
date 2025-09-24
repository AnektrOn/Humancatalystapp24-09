// Debug lesson completion functionality
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function debugLessonCompletion() {
  console.log('🔍 Debugging lesson completion...\n');

  // Test with a real user and lesson
  const testUserId = "30d7e7b8-2f26-4079-ba98-9d2e9e974126"; // Note The Founder
  const testLessonId = "ab8edf51"; // From course_content

  console.log(`🧪 Testing with User: ${testUserId}`);
  console.log(`📚 Testing with Lesson: ${testLessonId}\n`);

  // Step 1: Get current user progress
  console.log('📋 Step 1: Getting current user progress...');
  try {
    const { data: existingProgress, error: fetchError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', testUserId)
      .single();

    if (fetchError) {
      console.log(`❌ Error fetching user progress: ${fetchError.message}`);
      return;
    }

    console.log(`✅ User progress found`);
    console.log(`📊 Current lessons completed: ${existingProgress.lessons_completed}`);
    console.log(`📊 Current total XP: ${existingProgress.total_xp}`);
    console.log(`📊 Current total lessons completed: ${existingProgress.total_lessons_completed}`);

    // Step 2: Check if lesson is already completed
    const isAlreadyCompleted = existingProgress.lessons_completed.includes(testLessonId);
    console.log(`\n📋 Step 2: Checking if lesson is already completed...`);
    console.log(`✅ Lesson already completed: ${isAlreadyCompleted}`);

    if (isAlreadyCompleted) {
      console.log(`⚠️ Lesson is already completed, skipping update`);
      return;
    }

    // Step 3: Prepare update data
    console.log(`\n📋 Step 3: Preparing update data...`);
    const currentLessonsCompleted = existingProgress.lessons_completed || [];
    const currentXP = existingProgress.total_xp || 0;
    const currentTotalLessons = existingProgress.total_lessons_completed || 0;

    const updatedLessonsCompleted = [...currentLessonsCompleted, testLessonId];
    const newXP = currentXP + 50;
    const newTotalLessons = currentTotalLessons + 1;

    console.log(`📊 Updated lessons completed: ${updatedLessonsCompleted}`);
    console.log(`📊 New total XP: ${newXP}`);
    console.log(`📊 New total lessons completed: ${newTotalLessons}`);

    // Step 4: Update user progress
    console.log(`\n📋 Step 4: Updating user progress...`);
    const { error: upsertError } = await supabase
      .from('user_progress')
      .upsert({
        user_id: testUserId,
        lessons_completed: updatedLessonsCompleted,
        total_xp: newXP,
        total_lessons_completed: newTotalLessons,
        last_activity_date: new Date().toISOString(),
        last_lesson_completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });

    if (upsertError) {
      console.log(`❌ Error updating user progress: ${upsertError.message}`);
      return;
    }

    console.log(`✅ User progress updated successfully!`);

    // Step 5: Verify the update
    console.log(`\n📋 Step 5: Verifying the update...`);
    const { data: updatedProgress, error: verifyError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', testUserId)
      .single();

    if (verifyError) {
      console.log(`❌ Error verifying update: ${verifyError.message}`);
      return;
    }

    console.log(`✅ Verification successful!`);
    console.log(`📊 Updated lessons completed: ${updatedProgress.lessons_completed}`);
    console.log(`📊 Updated total XP: ${updatedProgress.total_xp}`);
    console.log(`📊 Updated total lessons completed: ${updatedProgress.total_lessons_completed}`);

  } catch (err) {
    console.error('❌ Debug failed:', err);
  }
}

debugLessonCompletion().catch(console.error);
