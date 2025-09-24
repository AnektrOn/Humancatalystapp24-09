// Check user_progress table in detail to find XP data
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function checkUserProgressDetailed() {
  console.log('🔍 Checking user_progress table in detail...\n');
  
  const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
  
  try {
    // First, let's see the structure of user_progress table
    console.log('📋 Checking user_progress table structure...');
    const { data: allProgressData, error: allProgressError } = await supabase
      .from('user_progress')
      .select('*')
      .limit(10);
    
    if (allProgressError) {
      console.log('❌ Error querying user_progress:', allProgressError.message);
      return;
    }
    
    console.log('📊 ALL user_progress records (first 10):');
    console.log('=====================================');
    if (allProgressData && allProgressData.length > 0) {
      allProgressData.forEach((record, index) => {
        console.log(`Record ${index + 1}:`, JSON.stringify(record, null, 2));
      });
    } else {
      console.log('❌ No records found in user_progress table');
    }
    console.log('=====================================\n');
    
    // Now check specifically for your user ID
    console.log('🔍 Checking for your specific user ID...');
    const { data: userProgressData, error: userProgressError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId);
    
    if (userProgressError) {
      console.log('❌ Error querying user_progress for your user:', userProgressError.message);
    } else {
      console.log('📊 YOUR user_progress records:');
      console.log('=====================================');
      if (userProgressData && userProgressData.length > 0) {
        userProgressData.forEach((record, index) => {
          console.log(`Your Record ${index + 1}:`, JSON.stringify(record, null, 2));
        });
      } else {
        console.log('❌ No records found for your user ID in user_progress');
      }
      console.log('=====================================\n');
    }
    
    // Check if there are any records with different user ID formats
    console.log('🔍 Checking for any user_progress records with different formats...');
    const { data: anyProgressData, error: anyProgressError } = await supabase
      .from('user_progress')
      .select('user_id, total_xp, lessons_completed, courses_completed')
      .limit(20);
    
    if (anyProgressError) {
      console.log('❌ Error querying any user_progress:', anyProgressError.message);
    } else {
      console.log('📊 Sample user_progress records (showing user_id patterns):');
      console.log('=====================================');
      if (anyProgressData && anyProgressData.length > 0) {
        anyProgressData.forEach((record, index) => {
          console.log(`Record ${index + 1}:`);
          console.log(`   User ID: ${record.user_id}`);
          console.log(`   Total XP: ${record.total_xp}`);
          console.log(`   Lessons Completed: ${record.lessons_completed}`);
          console.log(`   Courses Completed: ${record.courses_completed}`);
        });
      } else {
        console.log('❌ No records found in user_progress table at all');
      }
      console.log('=====================================\n');
    }
    
    // Check if there's a mismatch between profiles and user_progress
    console.log('🔍 Checking for user ID mismatches...');
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('id, display_name, total_xp')
      .eq('id', userId)
      .single();
    
    if (profileError) {
      console.log('❌ Error querying profile:', profileError.message);
    } else {
      console.log('👤 Your profile data:');
      console.log(`   ID: ${profileData.id}`);
      console.log(`   Display Name: ${profileData.display_name}`);
      console.log(`   Total XP: ${profileData.total_xp}`);
      console.log('');
    }
    
  } catch (err) {
    console.log('❌ Exception:', err.message);
  }
}

checkUserProgressDetailed().catch(console.error);
