// Check user_progress table structure and constraints
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function checkUserProgressStructure() {
  console.log('🔍 Checking user_progress table structure...\n');

  // Get a sample record to see the structure
  const { data: sampleRecord, error } = await supabase
    .from('user_progress')
    .select('*')
    .limit(1)
    .single();

  if (error) {
    console.log(`❌ Error: ${error.message}`);
    return;
  }

  console.log('📊 Sample record structure:');
  Object.keys(sampleRecord).forEach(key => {
    console.log(`  ${key}: ${typeof sampleRecord[key]} = ${sampleRecord[key]}`);
  });

  // Test updating without the problematic field
  console.log('\n🧪 Testing update without total_lessons_completed...');
  
  const testUserId = "30d7e7b8-2f26-4079-ba98-9d2e9e974126";
  const testLessonId = "test-lesson-123";

  try {
    const { data: currentProgress } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', testUserId)
      .single();

    const updatedLessonsCompleted = [...(currentProgress.lessons_completed || []), testLessonId];
    const newXP = (currentProgress.total_xp || 0) + 50;

    const { error: updateError } = await supabase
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

    if (updateError) {
      console.log(`❌ Update error: ${updateError.message}`);
    } else {
      console.log(`✅ Update successful without total_lessons_completed!`);
    }

  } catch (err) {
    console.log(`❌ Test error: ${err.message}`);
  }
}

checkUserProgressStructure().catch(console.error);
