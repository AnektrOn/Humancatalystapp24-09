// Debug the complete lesson flow
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function debugCompleteFlow() {
  console.log('🔍 Debugging complete lesson flow...\n');

  const testUserId = "30d7e7b8-2f26-4079-ba98-9d2e9e974126"; // Note The Founder
  const testLessonId = "ab8edf51"; // From course_content

  console.log(`🧪 Testing with User: ${testUserId}`);
  console.log(`📚 Testing with Lesson: ${testLessonId}\n`);

  try {
    // Step 1: Check current user progress
    console.log('📋 Step 1: Current user progress...');
    const { data: currentProgress, error: fetchError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', testUserId)
      .single();

    if (fetchError) {
      console.log(`❌ Error fetching user progress: ${fetchError.message}`);
      return;
    }

    console.log(`✅ User progress found`);
    console.log(`📊 Current lessons completed: ${currentProgress.lessons_completed}`);
    console.log(`📊 Current total XP: ${currentProgress.total_xp}`);

    // Step 2: Check if lesson is already completed
    const isAlreadyCompleted = currentProgress.lessons_completed.includes(testLessonId);
    console.log(`\n📋 Step 2: Lesson completion status...`);
    console.log(`✅ Lesson already completed: ${isAlreadyCompleted}`);

    // Step 3: Test lesson completion (if not already completed)
    if (!isAlreadyCompleted) {
      console.log(`\n📋 Step 3: Testing lesson completion...`);
      
      const updatedLessonsCompleted = [...currentProgress.lessons_completed, testLessonId];
      const newXP = currentProgress.total_xp + 50;

      console.log(`📊 Updated lessons completed: ${updatedLessonsCompleted}`);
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
    }

    // Step 4: Verify final state
    console.log(`\n📋 Step 4: Verifying final state...`);
    const { data: finalProgress, error: verifyError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', testUserId)
      .single();

    if (verifyError) {
      console.log(`❌ Verification error: ${verifyError.message}`);
      return;
    }

    console.log(`✅ Final verification successful!`);
    console.log(`📊 Final lessons completed: ${finalProgress.lessons_completed}`);
    console.log(`📊 Final total XP: ${finalProgress.total_xp}`);
    console.log(`📊 Lesson ${testLessonId} completed: ${finalProgress.lessons_completed.includes(testLessonId)}`);

    // Step 5: Test chapter page logic
    console.log(`\n📋 Step 5: Testing chapter page logic...`);
    const chapterLessons = ["ab8edf51", "lesson-1", "lesson-2", "lesson-3"];
    console.log(`📚 Chapter lessons: ${chapterLessons}`);
    
    chapterLessons.forEach(lessonId => {
      const isCompleted = finalProgress.lessons_completed.includes(lessonId);
      console.log(`  ${lessonId}: ${isCompleted ? '✅ Mastered' : '⏳ Begin Quest'}`);
    });

  } catch (err) {
    console.error('❌ Debug failed:', err);
  }
}

debugCompleteFlow().catch(console.error);
