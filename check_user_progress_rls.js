// Check if RLS policies are blocking user_progress queries
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function checkUserProgressRLS() {
  console.log('🔍 Checking user_progress RLS policies...\n');
  
  try {
    // Test with different approaches
    console.log('📊 Testing user_progress access with different methods...\n');
    
    // Method 1: Direct query
    console.log('Method 1: Direct query');
    const { data: data1, error: error1 } = await supabase
      .from('user_progress')
      .select('*');
    
    if (error1) {
      console.log('❌ Error:', error1.message);
    } else {
      console.log(`✅ Found ${data1?.length || 0} records`);
    }
    console.log('');
    
    // Method 2: Count query
    console.log('Method 2: Count query');
    const { count, error: error2 } = await supabase
      .from('user_progress')
      .select('*', { count: 'exact', head: true });
    
    if (error2) {
      console.log('❌ Error:', error2.message);
    } else {
      console.log(`✅ Count: ${count}`);
    }
    console.log('');
    
    // Method 3: Check if table exists
    console.log('Method 3: Check table existence');
    const { data: data3, error: error3 } = await supabase
      .from('user_progress')
      .select('id')
      .limit(1);
    
    if (error3) {
      console.log('❌ Error:', error3.message);
    } else {
      console.log(`✅ Table exists, found ${data3?.length || 0} records`);
    }
    console.log('');
    
    // Method 4: Check with specific user ID
    console.log('Method 4: Check with specific user ID');
    const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
    const { data: data4, error: error4 } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId);
    
    if (error4) {
      console.log('❌ Error:', error4.message);
    } else {
      console.log(`✅ Found ${data4?.length || 0} records for user ${userId}`);
      if (data4 && data4.length > 0) {
        console.log('📊 Data:', JSON.stringify(data4[0], null, 2));
      }
    }
    console.log('');
    
    // Method 5: Check RLS policies
    console.log('Method 5: Check RLS policies');
    const { data: policies, error: policiesError } = await supabase
      .from('pg_policies')
      .select('*')
      .eq('tablename', 'user_progress');
    
    if (policiesError) {
      console.log('❌ Error checking policies:', policiesError.message);
    } else {
      console.log(`✅ Found ${policies?.length || 0} RLS policies for user_progress`);
      if (policies && policies.length > 0) {
        policies.forEach(policy => {
          console.log(`   - ${policy.policyname}: ${policy.permissive ? 'PERMISSIVE' : 'RESTRICTIVE'}`);
        });
      }
    }
    console.log('');
    
    // Method 6: Check if we can insert (to test permissions)
    console.log('Method 6: Test insert permissions');
    const { data: insertData, error: insertError } = await supabase
      .from('user_progress')
      .insert({
        user_id: userId,
        total_xp: 0,
        current_level: 1
      })
      .select();
    
    if (insertError) {
      console.log('❌ Insert error:', insertError.message);
    } else {
      console.log('✅ Insert successful:', insertData);
    }
    console.log('');
    
    console.log('🎯 SUMMARY:');
    console.log('=====================================');
    console.log('The user_progress table might have RLS policies that prevent');
    console.log('the anon role from reading data. This would explain why:');
    console.log('1. You can see the data in Supabase dashboard (service role)');
    console.log('2. The anon role cannot read the data (RLS blocking)');
    console.log('3. ProfileCard shows 0 XP (can\'t read user_progress)');
    console.log('=====================================');
    
  } catch (err) {
    console.log('❌ Exception:', err.message);
  }
}

checkUserProgressRLS().catch(console.error);
