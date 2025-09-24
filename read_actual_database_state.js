// Read the actual database state to understand what exists
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function readActualDatabaseState() {
  console.log('🔍 Reading actual database state...\n');
  
  // 1. Check all tables that exist
  console.log('📋 Step 1: Check all tables that exist');
  try {
    // Try to get table list by querying information_schema
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: "SELECT table_name, table_type FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;"
    });
    
    if (error) {
      console.log(`❌ Error getting table list: ${error.message}`);
    } else {
      console.log(`✅ Tables found:`, data);
    }
  } catch (err) {
    console.log(`❌ Exception getting table list: ${err.message}`);
  }
  
  // 2. Check profiles table - get all data
  console.log('\n📋 Step 2: Check profiles table - all data');
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at');
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Found ${data.length} profiles:`);
      data.forEach((profile, index) => {
        console.log(`📄 Profile ${index + 1}:`, {
          id: profile.id,
          display_name: profile.display_name,
          email: profile.email,
          role: profile.role,
          tier: profile.tier,
          is_active: profile.is_active
        });
      });
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }
  
  // 3. Check friends table - get all data
  console.log('\n📋 Step 3: Check friends table - all data');
  try {
    const { data, error } = await supabase
      .from('friends')
      .select('*')
      .order('created_at');
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Found ${data.length} friends records:`);
      data.forEach((friend, index) => {
        console.log(`📄 Friend ${index + 1}:`, {
          id: friend.id,
          user_id: friend.user_id,
          friend_id: friend.friend_id,
          status: friend.status,
          created_at: friend.created_at
        });
      });
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }
  
  // 4. Check followers table - get all data
  console.log('\n📋 Step 4: Check followers table - all data');
  try {
    const { data, error } = await supabase
      .from('followers')
      .select('*')
      .order('created_at');
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Found ${data.length} followers records:`);
      data.forEach((follower, index) => {
        console.log(`📄 Follower ${index + 1}:`, {
          id: follower.id,
          follower_id: follower.follower_id,
          following_id: follower.following_id,
          created_at: follower.created_at
        });
      });
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }
  
  // 5. Check user_suggestions table - get all data
  console.log('\n📋 Step 5: Check user_suggestions table - all data');
  try {
    const { data, error } = await supabase
      .from('user_suggestions')
      .select('*')
      .order('created_at');
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Found ${data.length} user suggestions records:`);
      data.forEach((suggestion, index) => {
        console.log(`📄 Suggestion ${index + 1}:`, {
          id: suggestion.id,
          user_id: suggestion.user_id,
          suggested_user_id: suggestion.suggested_user_id,
          reason: suggestion.reason,
          score: suggestion.score,
          created_at: suggestion.created_at
        });
      });
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }
  
  // 6. Check foreign key constraints
  console.log('\n📋 Step 6: Check foreign key constraints');
  try {
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: `
        SELECT
            tc.table_name,
            kcu.column_name,
            ccu.table_name AS foreign_table_name,
            ccu.column_name AS foreign_column_name,
            tc.constraint_name
        FROM information_schema.table_constraints AS tc
        JOIN information_schema.key_column_usage AS kcu
            ON tc.constraint_name = kcu.constraint_name
            AND tc.table_schema = kcu.table_schema
        JOIN information_schema.constraint_column_usage AS ccu
            ON ccu.constraint_name = tc.constraint_name
            AND ccu.table_schema = tc.table_schema
        WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_name IN ('friends', 'followers', 'user_suggestions')
        ORDER BY tc.table_name, kcu.column_name;
      `
    });
    
    if (error) {
      console.log(`❌ Error getting foreign keys: ${error.message}`);
    } else {
      console.log(`✅ Foreign key constraints:`, data);
    }
  } catch (err) {
    console.log(`❌ Exception getting foreign keys: ${err.message}`);
  }
  
  // 7. Check RLS policies
  console.log('\n📋 Step 7: Check RLS policies');
  try {
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: `
        SELECT schemaname, tablename, rowsecurity 
        FROM pg_tables 
        WHERE tablename IN ('friends', 'followers', 'user_suggestions', 'profiles')
        AND schemaname = 'public';
      `
    });
    
    if (error) {
      console.log(`❌ Error getting RLS status: ${error.message}`);
    } else {
      console.log(`✅ RLS status:`, data);
    }
  } catch (err) {
    console.log(`❌ Exception getting RLS status: ${err.message}`);
  }
  
  // 8. Check RLS policies details
  console.log('\n📋 Step 8: Check RLS policies details');
  try {
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: `
        SELECT policyname, permissive, roles, cmd, qual, with_check
        FROM pg_policies 
        WHERE tablename IN ('friends', 'followers', 'user_suggestions', 'profiles')
        AND schemaname = 'public';
      `
    });
    
    if (error) {
      console.log(`❌ Error getting RLS policies: ${error.message}`);
    } else {
      console.log(`✅ RLS policies:`, data);
    }
  } catch (err) {
    console.log(`❌ Exception getting RLS policies: ${err.message}`);
  }
  
  console.log('\n🎯 Summary:');
  console.log('This gives us the complete picture of:');
  console.log('1. What tables exist');
  console.log('2. What data is in each table');
  console.log('3. What foreign key constraints exist');
  console.log('4. What RLS policies are configured');
  console.log('5. What the actual issues are');
}

readActualDatabaseState().catch(console.error);
