// Check the real profile data in Supabase database
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function checkRealProfileData() {
  console.log('🔍 Checking REAL profile data in Supabase database...\n');
  
  const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
  
  try {
    // Get the complete profile data
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (profileError) {
      console.log('❌ Profile query error:', profileError.message);
      return;
    }
    
    console.log('📊 COMPLETE PROFILE DATA:');
    console.log('=====================================');
    console.log('👤 User ID:', profileData.id);
    console.log('📝 Display Name:', profileData.display_name);
    console.log('🎯 Total XP:', profileData.total_xp);
    console.log('📈 Level:', profileData.level);
    console.log('🔥 Streak Count:', profileData.streak_count);
    console.log('💎 Points:', profileData.points);
    console.log('🏆 Reach Count:', profileData.reach_count);
    console.log('📧 Email:', profileData.email);
    console.log('🎨 Avatar URL:', profileData.avatar_url);
    console.log('🖼️ Dashboard Image URL:', profileData.dashboard_image_url ? 'Present' : 'None');
    console.log('👑 Subscription Tier:', profileData.subscription_tier);
    console.log('🎭 Role:', profileData.role);
    console.log('✅ Is Active:', profileData.is_active);
    console.log('📅 Created At:', profileData.created_at);
    console.log('🔄 Updated At:', profileData.updated_at);
    console.log('=====================================\n');
    
    // Check if there's user progress data
    console.log('🔍 Checking user_progress table...');
    const { data: progressData, error: progressError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId);
    
    if (progressError) {
      console.log('❌ Progress query error:', progressError.message);
    } else {
      console.log('📈 USER PROGRESS DATA:');
      console.log('=====================================');
      if (progressData && progressData.length > 0) {
        progressData.forEach((progress, index) => {
          console.log(`📊 Progress ${index + 1}:`);
          console.log(`   Course ID: ${progress.course_id}`);
          console.log(`   Lessons Completed: ${progress.lessons_completed}`);
          console.log(`   Total XP: ${progress.total_xp}`);
          console.log(`   Last Updated: ${progress.updated_at}`);
        });
      } else {
        console.log('❌ No progress data found');
      }
      console.log('=====================================\n');
    }
    
    // Check if there are any XP-related tables
    console.log('🔍 Checking for XP-related tables...');
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .like('table_name', '%xp%');
    
    if (tablesError) {
      console.log('❌ Tables query error:', tablesError.message);
    } else {
      console.log('📋 XP-related tables found:');
      if (tables && tables.length > 0) {
        tables.forEach(table => {
          console.log(`   - ${table.table_name}`);
        });
      } else {
        console.log('   No XP-related tables found');
      }
    }
    
  } catch (err) {
    console.log('❌ Exception:', err.message);
  }
}

checkRealProfileData().catch(console.error);
