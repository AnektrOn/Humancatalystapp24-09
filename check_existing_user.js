// Check existing user data
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function checkExistingUser() {
  console.log('🔍 Checking existing user data...\n');

  const testUserId = "30d7e7b8-2f26-4079-ba98-9d2e9e974126";

  try {
    // Check if user exists
    const { data: userData, error: userError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', testUserId);

    if (userError) {
      console.log(`❌ User check error: ${userError.message}`);
      return;
    }

    console.log(`✅ Found ${userData.length} user records:`);
    userData.forEach((user, index) => {
      console.log(`\n📊 User ${index + 1}:`);
      console.log(`   ID: ${user.user_id}`);
      console.log(`   Total XP: ${user.total_xp}`);
      console.log(`   Lessons completed: ${user.lessons_completed}`);
      console.log(`   Last activity: ${user.last_activity_date}`);
      console.log(`   Updated at: ${user.updated_at}`);
    });

    // Test lesson completion with existing user
    if (userData.length > 0) {
      console.log('\n🧪 Testing lesson completion with existing user...');
      const testLessonId = 'frontend-test-lesson';
      const currentLessons = userData[0].lessons_completed || [];
      const currentXP = userData[0].total_xp || 0;

      console.log(`📊 Current lessons: ${currentLessons}`);
      console.log(`📊 Current XP: ${currentXP}`);

      if (currentLessons.includes(testLessonId)) {
        console.log(`⚠️ Test lesson already completed, removing for clean test...`);
        const filteredLessons = currentLessons.filter(id => id !== testLessonId);
        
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
          console.log(`❌ Remove test lesson error: ${removeError.message}`);
          return;
        }
        console.log(`✅ Test lesson removed for clean testing`);
      }

      // Now test completion
      const updatedLessons = [...currentLessons, testLessonId];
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

      console.log(`✅ Lesson completion test successful!`);
      console.log(`📊 Updated lessons: ${updatedLessons}`);
      console.log(`📊 New XP: ${newXP}`);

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
      console.log(`📊 Final lessons completed: ${updatedUser.lessons_completed}`);
      console.log(`📊 Final total XP: ${updatedUser.total_xp}`);
    }

  } catch (err) {
    console.error('❌ Check existing user failed:', err);
  }
}

checkExistingUser().catch(console.error);
