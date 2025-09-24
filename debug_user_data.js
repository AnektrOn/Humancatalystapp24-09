// Debug user data issues
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

async function debugUserData() {
  console.log('🔍 Debugging user data...\n');

  try {
    // Check all user progress records
    console.log('📋 Checking all user progress records...');
    const { data: allUsers, error: allUsersError } = await supabase
      .from('user_progress')
      .select('user_id, lessons_completed, total_xp')
      .limit(10);

    if (allUsersError) {
      console.log(`❌ All users error: ${allUsersError.message}`);
      return;
    }

    console.log(`✅ Found ${allUsers.length} user progress records:`);
    allUsers.forEach((user, index) => {
      console.log(`  ${index + 1}. User: ${user.user_id}`);
      console.log(`     Lessons: ${user.lessons_completed}`);
      console.log(`     XP: ${user.total_xp}`);
    });

    // Check specific user with different approach
    console.log('\n📋 Checking specific user with limit...');
    const testUserId = "30d7e7b8-2f26-4079-ba98-9d2e9e974126";
    const { data: specificUser, error: specificError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', testUserId)
      .limit(1);

    if (specificError) {
      console.log(`❌ Specific user error: ${specificError.message}`);
    } else {
      console.log(`✅ Specific user found: ${specificUser.length} records`);
      if (specificUser.length > 0) {
        console.log(`📊 User data:`, specificUser[0]);
      }
    }

    // Check if user exists in any form
    console.log('\n📋 Checking if user exists in any form...');
    const { data: userExists, error: existsError } = await supabase
      .from('user_progress')
      .select('user_id')
      .ilike('user_id', `%${testUserId}%`);

    if (existsError) {
      console.log(`❌ User exists check error: ${existsError.message}`);
    } else {
      console.log(`✅ User exists check: ${userExists.length} matches`);
      userExists.forEach(user => {
        console.log(`  - ${user.user_id}`);
      });
    }

  } catch (err) {
    console.error('❌ Debug failed:', err);
  }
}

debugUserData().catch(console.error);
