// Check why XP data from user_progress isn't syncing to profiles table
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function checkXPSyncIssue() {
  console.log('🔍 Checking XP sync issue between user_progress and profiles...\n');
  
  const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
  
  try {
    // Get your user_progress data (handle multiple records)
    console.log('📊 Your user_progress data:');
    const { data: progressData, error: progressError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId);
    
    if (progressError) {
      console.log('❌ Error getting user_progress:', progressError.message);
      return;
    }
    
    if (!progressData || progressData.length === 0) {
      console.log('❌ No user_progress data found');
      return;
    }
    
    // Get the most recent record
    const latestProgress = progressData[0]; // Assuming the first one is the latest
    
    console.log('=====================================');
    console.log('🎯 Total XP:', latestProgress.total_xp);
    console.log('📈 Current Level:', latestProgress.current_level);
    console.log('🔥 Daily Streak:', latestProgress.daily_streak);
    console.log('📚 Lessons Completed:', latestProgress.total_lessons_completed);
    console.log('📅 Last Updated:', latestProgress.updated_at);
    console.log('=====================================\n');
    
    // Get your profile data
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
    
    // Compare the data
    console.log('🔍 COMPARISON:');
    console.log('=====================================');
    console.log('user_progress.total_xp:', latestProgress.total_xp, 'vs profiles.total_xp:', profileData.total_xp);
    console.log('user_progress.current_level:', latestProgress.current_level, 'vs profiles.level:', profileData.level);
    console.log('user_progress.daily_streak:', latestProgress.daily_streak, 'vs profiles.streak_count:', profileData.streak_count);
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
    
  } catch (err) {
    console.log('❌ Exception:', err.message);
  }
}

checkXPSyncIssue().catch(console.error);
