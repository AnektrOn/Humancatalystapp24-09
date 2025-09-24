// Inspect the actual database structure to understand what exists
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function inspectDatabaseStructure() {
  console.log('🔍 Inspecting database structure...\n');
  
  // 1. Check what tables exist
  console.log('📋 Step 1: Check what tables exist');
  try {
    const { data, error } = await supabase.rpc('get_table_list');
    if (error) {
      console.log(`❌ Error getting table list: ${error.message}`);
    } else {
      console.log(`✅ Tables:`, data);
    }
  } catch (err) {
    console.log(`❌ Exception getting table list: ${err.message}`);
  }
  
  // 2. Check profiles table structure and data
  console.log('\n📋 Step 2: Check profiles table');
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name, email, created_at')
      .order('created_at');
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Found ${data.length} profiles:`);
      data.forEach((profile, index) => {
        console.log(`📄 Profile ${index + 1}: ${profile.id} - ${profile.display_name || 'No name'} - ${profile.email || 'No email'}`);
      });
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }
  
  // 3. Check if social tables exist
  console.log('\n📋 Step 3: Check if social tables exist');
  const socialTables = ['friends', 'followers', 'user_suggestions'];
  
  for (const table of socialTables) {
    try {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .limit(1);
      
      if (error) {
        console.log(`❌ ${table} table: ${error.message}`);
      } else {
        console.log(`✅ ${table} table: Exists and accessible`);
        if (data && data.length > 0) {
          console.log(`📄 Sample record:`, data[0]);
        }
      }
    } catch (err) {
      console.log(`❌ ${table} table: ${err.message}`);
    }
  }
  
  // 4. Check foreign key constraints
  console.log('\n📋 Step 4: Check foreign key constraints');
  try {
    const { data, error } = await supabase.rpc('get_foreign_keys', { 
      table_name: 'friends' 
    });
    if (error) {
      console.log(`❌ Error getting foreign keys: ${error.message}`);
    } else {
      console.log(`✅ Friends table foreign keys:`, data);
    }
  } catch (err) {
    console.log(`❌ Exception getting foreign keys: ${err.message}`);
  }
  
  // 5. Try to create a simple test record
  console.log('\n📋 Step 5: Test creating a simple record');
  try {
    // Get the first profile ID
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id')
      .limit(1);
    
    if (profilesError) {
      console.log(`❌ Error getting profile: ${profilesError.message}`);
    } else if (profiles && profiles.length > 0) {
      const profileId = profiles[0].id;
      console.log(`✅ Using profile ID: ${profileId}`);
      
      // Try to insert a test friend record
      const { data, error } = await supabase
        .from('friends')
        .insert({
          user_id: profileId,
          friend_id: profileId, // Self-friend for testing
          status: 'accepted'
        })
        .select();
      
      if (error) {
        console.log(`❌ Error inserting test record: ${error.message}`);
        console.log(`❌ Error details:`, error);
      } else {
        console.log(`✅ Test record inserted successfully:`, data);
        
        // Clean up the test record
        await supabase
          .from('friends')
          .delete()
          .eq('id', data[0].id);
        console.log(`✅ Test record cleaned up`);
      }
    }
  } catch (err) {
    console.log(`❌ Exception testing record creation: ${err.message}`);
  }
  
  console.log('\n🎯 Summary:');
  console.log('This inspection will help us understand:');
  console.log('1. What tables actually exist');
  console.log('2. What user IDs are available');
  console.log('3. What foreign key constraints exist');
  console.log('4. Whether we can create records successfully');
}

inspectDatabaseStructure().catch(console.error);
