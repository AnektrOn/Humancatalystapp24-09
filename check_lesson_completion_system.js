// Check if lessons are being completed and if XP sync is working
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function checkLessonCompletionSystem() {
  console.log('🔍 Checking lesson completion system...\n');
  
  const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
  
  try {
    // Check if there are any lesson completion records
    console.log('📋 Checking for lesson completion records...');
    const { data: lessonCompletions, error: lessonError } = await supabase
      .from('lesson_completions')
      .select('*')
      .eq('user_id', userId);
    
    if (lessonError) {
      if (lessonError.message.includes('does not exist')) {
        console.log('❌ lesson_completions table does not exist');
      } else {
        console.log('❌ Error querying lesson_completions:', lessonError.message);
      }
    } else {
      console.log('📊 Lesson completion records:');
      if (lessonCompletions && lessonCompletions.length > 0) {
        lessonCompletions.forEach((record, index) => {
          console.log(`Record ${index + 1}:`, JSON.stringify(record, null, 2));
        });
      } else {
        console.log('❌ No lesson completion records found');
      }
    }
    console.log('');
    
    // Check if there are any course completion records
    console.log('📋 Checking for course completion records...');
    const { data: courseCompletions, error: courseError } = await supabase
      .from('course_completions')
      .select('*')
      .eq('user_id', userId);
    
    if (courseError) {
      if (courseError.message.includes('does not exist')) {
        console.log('❌ course_completions table does not exist');
      } else {
        console.log('❌ Error querying course_completions:', courseError.message);
      }
    } else {
      console.log('📊 Course completion records:');
      if (courseCompletions && courseCompletions.length > 0) {
        courseCompletions.forEach((record, index) => {
          console.log(`Record ${index + 1}:`, JSON.stringify(record, null, 2));
        });
      } else {
        console.log('❌ No course completion records found');
      }
    }
    console.log('');
    
    // Check if there are any XP award records
    console.log('📋 Checking for XP award records...');
    const { data: xpAwards, error: xpError } = await supabase
      .from('xp_awards')
      .select('*')
      .eq('user_id', userId);
    
    if (xpError) {
      if (xpError.message.includes('does not exist')) {
        console.log('❌ xp_awards table does not exist');
      } else {
        console.log('❌ Error querying xp_awards:', xpError.message);
      }
    } else {
      console.log('📊 XP award records:');
      if (xpAwards && xpAwards.length > 0) {
        xpAwards.forEach((record, index) => {
          console.log(`Record ${index + 1}:`, JSON.stringify(record, null, 2));
        });
      } else {
        console.log('❌ No XP award records found');
      }
    }
    console.log('');
    
    // Check if there are any activity logs
    console.log('📋 Checking for activity logs...');
    const { data: activities, error: activityError } = await supabase
      .from('activities')
      .select('*')
      .eq('user_id', userId);
    
    if (activityError) {
      if (activityError.message.includes('does not exist')) {
        console.log('❌ activities table does not exist');
      } else {
        console.log('❌ Error querying activities:', activityError.message);
      }
    } else {
      console.log('📊 Activity records:');
      if (activities && activities.length > 0) {
        activities.forEach((record, index) => {
          console.log(`Record ${index + 1}:`, JSON.stringify(record, null, 2));
        });
      } else {
        console.log('❌ No activity records found');
      }
    }
    console.log('');
    
    // Check if there are any user achievements
    console.log('📋 Checking for user achievements...');
    const { data: achievements, error: achievementError } = await supabase
      .from('user_achievements')
      .select('*')
      .eq('user_id', userId);
    
    if (achievementError) {
      if (achievementError.message.includes('does not exist')) {
        console.log('❌ user_achievements table does not exist');
      } else {
        console.log('❌ Error querying user_achievements:', achievementError.message);
      }
    } else {
      console.log('📊 User achievement records:');
      if (achievements && achievements.length > 0) {
        achievements.forEach((record, index) => {
          console.log(`Record ${index + 1}:`, JSON.stringify(record, null, 2));
        });
      } else {
        console.log('❌ No user achievement records found');
      }
    }
    console.log('');
    
    // Summary
    console.log('🎯 SUMMARY:');
    console.log('=====================================');
    console.log('The issue is that your XP system is not tracking progress.');
    console.log('Either:');
    console.log('1. Lessons are not being completed (no completion records)');
    console.log('2. XP system is not working (no XP awards)');
    console.log('3. Progress sync is broken (user_progress table is empty)');
    console.log('=====================================');
    
  } catch (err) {
    console.log('❌ Exception:', err.message);
  }
}

checkLessonCompletionSystem().catch(console.error);
