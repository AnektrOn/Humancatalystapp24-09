// Test RLS policies in detail
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testRLSDetailed() {
  console.log('🔍 Testing RLS policies in detail...\n');
  
  const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
  
  // Test 1: Check if we can get any profiles at all
  console.log('📋 Test 1: Get all profiles (should show RLS filtering):');
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name, email, role');
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Found ${data.length} profiles (RLS filtered):`);
      data.forEach((profile, index) => {
        console.log(`📄 Profile ${index + 1}: ${profile.id} - ${profile.display_name} - ${profile.role}`);
      });
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }

  // Test 2: Try to get the specific user
  console.log('\n📋 Test 2: Get specific user profile:');
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Found ${data.length} profiles for user ${userId}:`);
      if (data.length > 0) {
        console.log(`📄 Profile:`, data[0]);
      } else {
        console.log(`❌ No profile found - RLS is blocking access to this user's profile`);
      }
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }

  // Test 3: Check current user context
  console.log('\n📋 Test 3: Check current user context:');
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) {
      console.log(`❌ Auth error: ${error.message}`);
    } else {
      if (user) {
        console.log(`✅ Current user: ${user.id} - ${user.email}`);
        console.log(`✅ User role: ${user.role}`);
        console.log(`✅ User metadata:`, user.user_metadata);
      } else {
        console.log(`❌ No authenticated user - this explains why RLS is blocking access`);
      }
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }

  // Test 4: Try to authenticate as the user
  console.log('\n📋 Test 4: Try to sign in as the user:');
  try {
    // This will fail because we don't have the password, but it will show us the auth flow
    const { data, error } = await supabase.auth.signInWithPassword({
      email: 'humancatalystnote@gmail.com',
      password: 'test' // This will fail, but we'll see the error
    });
    
    if (error) {
      console.log(`❌ Sign in failed (expected): ${error.message}`);
    } else {
      console.log(`✅ Sign in successful:`, data);
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }
}

testRLSDetailed().catch(console.error);
