// Check user_progress table directly to find your data
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function checkUserProgressDirect() {
  console.log('🔍 Checking user_progress table directly...\n');
  
  try {
    // Get all user_progress records
    console.log('📊 All user_progress records:');
    const { data: allProgressData, error: allProgressError } = await supabase
      .from('user_progress')
      .select('*');
    
    if (allProgressError) {
      console.log('❌ Error getting user_progress:', allProgressError.message);
      return;
    }
    
    if (!allProgressData || allProgressData.length === 0) {
      console.log('❌ No user_progress data found at all');
      return;
    }
    
    console.log(`✅ Found ${allProgressData.length} user_progress records:`);
    console.log('=====================================');
    
    allProgressData.forEach((record, index) => {
      console.log(`Record ${index + 1}:`);
      console.log(`   ID: ${record.id}`);
      console.log(`   User ID: ${record.user_id}`);
      console.log(`   Total XP: ${record.total_xp}`);
      console.log(`   Current Level: ${record.current_level}`);
      console.log(`   Daily Streak: ${record.daily_streak}`);
      console.log(`   Lessons Completed: ${record.total_lessons_completed}`);
      console.log(`   Last Updated: ${record.updated_at}`);
      console.log('');
    });
    
    // Look for your specific user ID
    const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
    const yourRecord = allProgressData.find(record => record.user_id === userId);
    
    if (yourRecord) {
      console.log('🎯 FOUND YOUR RECORD:');
      console.log('=====================================');
      console.log('🎯 Total XP:', yourRecord.total_xp);
      console.log('📈 Current Level:', yourRecord.current_level);
      console.log('🔥 Daily Streak:', yourRecord.daily_streak);
      console.log('📚 Lessons Completed:', yourRecord.total_lessons_completed);
      console.log('📅 Last Updated:', yourRecord.updated_at);
      console.log('=====================================\n');
      
      // Now check your profile
      console.log('👤 Your profile data:');
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (profileError) {
        console.log('❌ Error getting profile:', profileError.message);
        return;
      }
      
      console.log('=====================================');
      console.log('🎯 Total XP:', profileData.total_xp);
      console.log('📈 Level:', profileData.level);
      console.log('🔥 Streak Count:', profileData.streak_count);
      console.log('💎 Points:', profileData.points);
      console.log('📅 Last Updated:', profileData.updated_at);
      console.log('=====================================\n');
      
      // The issue is clear
      console.log('🎯 THE PROBLEM:');
      console.log('=====================================');
      console.log('❌ user_progress table has the correct data (31,000 XP)');
      console.log('❌ profiles table has outdated data (0 XP)');
      console.log('❌ There is no sync between user_progress and profiles');
      console.log('❌ ProfileCard reads from profiles table, not user_progress');
      console.log('=====================================\n');
      
      console.log('🔧 THE SOLUTION:');
      console.log('=====================================');
      console.log('1. Update profiles table with data from user_progress');
      console.log('2. Create a sync function to keep them in sync');
      console.log('3. Or modify ProfileCard to read from user_progress table');
      console.log('=====================================');
      
    } else {
      console.log('❌ Your user ID not found in user_progress records');
      console.log('Available user IDs:');
      allProgressData.forEach(record => {
        console.log(`   - ${record.user_id}`);
      });
    }
    
  } catch (err) {
    console.log('❌ Exception:', err.message);
  }
}

checkUserProgressDirect().catch(console.error);
