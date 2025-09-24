// Create simple user progress record
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function createSimpleUserProgress() {
  console.log('🔧 Creating simple user progress record...\n');

  const testUserId = "30d7e7b8-2f26-4079-ba98-9d2e9e974126";

  try {
    // Create minimal user progress record
    const { data, error } = await supabase
      .from('user_progress')
      .insert({
        user_id: testUserId,
        total_xp: 0,
        lessons_completed: [],
        last_activity_date: new Date().toISOString(),
        updated_at: new Date().toISOString()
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

createSimpleUserProgress().catch(console.error);
