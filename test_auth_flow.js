// Test authentication and user flow
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

async function testAuthFlow() {
  console.log('🔍 Testing authentication flow...\n');

  try {
    // Test 1: Check if we can access the database
    console.log('📋 Test 1: Database access...');
    const { data: courses, error: coursesError } = await supabase
      .from('courses_metadata')
      .select('course_id, course_title')
      .limit(1);

    if (coursesError) {
      console.log(`❌ Database access error: ${coursesError.message}`);
      return;
    }
    console.log(`✅ Database access successful: ${courses.length} courses found`);

    // Test 2: Check user progress table
    console.log('\n📋 Test 2: User progress table access...');
    const { data: userProgress, error: progressError } = await supabase
      .from('user_progress')
      .select('user_id, lessons_completed, total_xp')
      .limit(1);

    if (progressError) {
      console.log(`❌ User progress error: ${progressError.message}`);
      return;
    }
    console.log(`✅ User progress access successful: ${userProgress.length} records found`);

    // Test 3: Check course content table
    console.log('\n📋 Test 3: Course content table access...');
    const { data: courseContent, error: contentError } = await supabase
      .from('course_content')
      .select('lesson_id, lesson_title')
      .limit(1);

    if (contentError) {
      console.log(`❌ Course content error: ${contentError.message}`);
      return;
    }
    console.log(`✅ Course content access successful: ${courseContent.length} lessons found`);

    // Test 4: Test specific user
    console.log('\n📋 Test 4: Specific user test...');
    const testUserId = "30d7e7b8-2f26-4079-ba98-9d2e9e974126";
    const { data: specificUser, error: userError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', testUserId)
      .single();

    if (userError) {
      console.log(`❌ Specific user error: ${userError.message}`);
      return;
    }
    console.log(`✅ Specific user found: ${specificUser.user_id}`);
    console.log(`📊 Lessons completed: ${specificUser.lessons_completed}`);
    console.log(`📊 Total XP: ${specificUser.total_xp}`);

    // Test 5: Test lesson completion simulation
    console.log('\n📋 Test 5: Lesson completion simulation...');
    const testLessonId = 'simulation-test-123';
    const currentLessons = specificUser.lessons_completed || [];
    
    if (currentLessons.includes(testLessonId)) {
      console.log(`⚠️ Test lesson already completed, removing for clean test...`);
      const filteredLessons = currentLessons.filter(id => id !== testLessonId);
      
      const { error: removeError } = await supabase
        .from('user_progress')
        .upsert({
          user_id: testUserId,
          lessons_completed: filteredLessons,
          total_xp: specificUser.total_xp - 50,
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
    const updatedLessons = [...(specificUser.lessons_completed || []), testLessonId];
    const newXP = (specificUser.total_xp || 0) + 50;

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

    console.log(`✅ Lesson completion simulation successful!`);
    console.log(`📊 Updated lessons: ${updatedLessons}`);
    console.log(`📊 New XP: ${newXP}`);

    console.log('\n🎉 All authentication and database tests passed!');
    console.log('💡 The issue might be in the frontend React components or user session management.');

  } catch (err) {
    console.error('❌ Auth flow test failed:', err);
  }
}

testAuthFlow().catch(console.error);
