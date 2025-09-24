// Test if user_progress table is now accessible after RLS fix
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testUserProgressAccess() {
  console.log('🔍 Testing user_progress table access after RLS fix...\n');
  
  const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
  
  try {
    // Test 1: Get all user_progress records
    console.log('📊 Test 1: Get all user_progress records');
    const { data: allData, error: allError } = await supabase
      .from('user_progress')
      .select('*');
    
    if (allError) {
      console.log('❌ Error:', allError.message);
    } else {
      console.log(`✅ Found ${allData?.length || 0} records`);
      if (allData && allData.length > 0) {
        console.log('📋 Sample record:', JSON.stringify(allData[0], null, 2));
      }
    }
    console.log('');
    
    // Test 2: Get your specific user_progress record
    console.log('📊 Test 2: Get your specific user_progress record');
    const { data: userData, error: userError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId);
    
    if (userError) {
      console.log('❌ Error:', userError.message);
    } else {
      console.log(`✅ Found ${userData?.length || 0} records for your user`);
      if (userData && userData.length > 0) {
        const record = userData[0];
        console.log('🎯 Your XP Data:');
        console.log('   Total XP:', record.total_xp);
        console.log('   Current Level:', record.current_level);
        console.log('   Daily Streak:', record.daily_streak);
        console.log('   Lessons Completed:', record.total_lessons_completed);
        console.log('   Last Updated:', record.updated_at);
      }
    }
    console.log('');
    
    // Test 3: Count records
    console.log('📊 Test 3: Count user_progress records');
    const { count, error: countError } = await supabase
      .from('user_progress')
      .select('*', { count: 'exact', head: true });
    
    if (countError) {
      console.log('❌ Error:', countError.message);
    } else {
      console.log(`✅ Total records: ${count}`);
    }
    console.log('');
    
    // Test 4: Check if we can now read the data that ProfileCard needs
    console.log('📊 Test 4: Check ProfileCard data access');
    if (userData && userData.length > 0) {
      const record = userData[0];
      console.log('✅ ProfileCard can now access:');
      console.log('   Total XP:', record.total_xp);
      console.log('   Level:', record.current_level);
      console.log('   Streak:', record.daily_streak);
      console.log('   Lessons Completed:', record.total_lessons_completed);
      
      console.log('\n🎯 NEXT STEP:');
      console.log('=====================================');
      console.log('Now we need to update the ProfileCard to read from');
      console.log('user_progress table instead of profiles table, or');
      console.log('create a sync function to update profiles table');
      console.log('with data from user_progress table.');
      console.log('=====================================');
    } else {
      console.log('❌ Still cannot access user_progress data');
    }
    
  } catch (err) {
    console.log('❌ Exception:', err.message);
  }
}

testUserProgressAccess().catch(console.error);
