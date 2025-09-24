// Check all tables in the database for XP-related data
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function checkAllTablesForXP() {
  console.log('🔍 Checking ALL tables for XP-related data...\n');
  
  const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
  
  // List of tables to check
  const tablesToCheck = [
    'user_progress',
    'lesson_completions', 
    'course_completions',
    'xp_awards',
    'user_achievements',
    'user_stats',
    'progress_tracking',
    'learning_progress',
    'user_activities',
    'activity_logs',
    'user_metrics',
    'gamification_data',
    'user_rewards',
    'badges',
    'user_badges',
    'streaks',
    'user_streaks',
    'daily_progress',
    'weekly_progress',
    'monthly_progress'
  ];
  
  for (const tableName of tablesToCheck) {
    try {
      console.log(`🔍 Checking table: ${tableName}`);
      
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .eq('user_id', userId)
        .limit(5);
      
      if (error) {
        if (error.message.includes('relation') && error.message.includes('does not exist')) {
          console.log(`   ❌ Table ${tableName} does not exist`);
        } else {
          console.log(`   ❌ Error querying ${tableName}:`, error.message);
        }
      } else {
        if (data && data.length > 0) {
          console.log(`   ✅ Found ${data.length} records in ${tableName}:`);
          data.forEach((record, index) => {
            console.log(`      Record ${index + 1}:`, JSON.stringify(record, null, 2));
          });
        } else {
          console.log(`   📭 No data found in ${tableName}`);
        }
      }
      console.log('');
    } catch (err) {
      console.log(`   ❌ Exception querying ${tableName}:`, err.message);
      console.log('');
    }
  }
  
  // Also check for any tables that might contain XP data with different user ID formats
  console.log('🔍 Checking for any XP-related data with different user ID formats...');
  
  const xpRelatedTables = ['user_progress', 'lesson_completions', 'xp_awards'];
  
  for (const tableName of xpRelatedTables) {
    try {
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .limit(10);
      
      if (!error && data && data.length > 0) {
        console.log(`📊 Sample data from ${tableName}:`);
        data.forEach((record, index) => {
          console.log(`   Record ${index + 1}:`, JSON.stringify(record, null, 2));
        });
        console.log('');
      }
    } catch (err) {
      // Table doesn't exist, skip
    }
  }
}

checkAllTablesForXP().catch(console.error);
