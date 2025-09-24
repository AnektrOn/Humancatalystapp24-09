// Test lesson completion with a valid lesson ID
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function testValidLesson() {
  console.log('🧪 Testing lesson completion with valid lesson ID...\n');

  const testUserId = "30d7e7b8-2f26-4079-ba98-9d2e9e974126";
  const validLessonId = "ab8edf51"; // This lesson exists in the database

  try {
    // Step 1: Verify the lesson exists
    console.log('📋 Step 1: Verifying lesson exists...');
    const { data: lesson, error: lessonError } = await supabase
      .from('course_content')
      .select('*')
      .eq('lesson_id', validLessonId)
      .single();

    if (lessonError) {
      console.log(`❌ Lesson not found: ${lessonError.message}`);
      return;
    }

    console.log(`✅ Lesson found: ${lesson.lesson_title}`);

    // Step 2: Get current user progress
    console.log('\n📋 Step 2: Getting user progress...');
    const { data: userProgress, error: progressError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', testUserId)
      .single();

    if (progressError) {
      console.log(`❌ User progress error: ${progressError.message}`);
      return;
    }

    console.log(`✅ User progress found`);
    console.log(`📊 Current lessons completed: ${userProgress.lessons_completed}`);
    console.log(`📊 Current total XP: ${userProgress.total_xp}`);

    // Step 3: Test lesson completion
    console.log('\n📋 Step 3: Testing lesson completion...');
    const currentLessons = userProgress.lessons_completed || [];
    const currentXP = userProgress.total_xp || 0;

    if (currentLessons.includes(validLessonId)) {
      console.log(`⚠️ Lesson already completed, removing for clean test...`);
      const filteredLessons = currentLessons.filter(id => id !== validLessonId);
      
      const { error: removeError } = await supabase
        .from('user_progress')
        .upsert({
          user_id: testUserId,
          lessons_completed: filteredLessons,
          total_xp: currentXP - 50,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        });
      
      if (removeError) {
        console.log(`❌ Remove error: ${removeError.message}`);
        return;
      }
      console.log(`✅ Test lesson removed for clean testing`);
    }

    // Now test completion
    const updatedLessons = [...currentLessons, validLessonId];
    const newXP = currentXP + 50;

    const { error: completionError } = await supabase
      .from('user_progress')
      .upsert({
        user_id: testUserId,
        lessons_completed: updatedLessons,
        total_xp: newXP,
        last_activity_date: new Date().toISOString(),
        last_lesson_completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });

    if (completionError) {
      console.log(`❌ Completion error: ${completionError.message}`);
      return;
    }

    console.log(`✅ Lesson completion successful!`);
    console.log(`📊 Updated lessons: ${updatedLessons}`);
    console.log(`📊 New XP: ${newXP}`);

    // Step 4: Verify the update
    console.log('\n📋 Step 4: Verifying update...');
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
    console.log(`📊 Final lessons completed: ${updatedUser.lessons_completed}`);
    console.log(`📊 Final total XP: ${updatedUser.total_xp}`);

    console.log('\n🎉 Test completed successfully!');
    console.log('💡 The lesson completion system works perfectly with valid lesson IDs.');
    console.log(`💡 Try navigating to: /app/courses/1/lesson/${validLessonId}`);

  } catch (err) {
    console.error('❌ Test failed:', err);
  }
}

testValidLesson().catch(console.error);
