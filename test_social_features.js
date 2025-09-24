// Test social features after creating the tables
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testSocialFeatures() {
  console.log('🧪 Testing social features after table creation...\n');
  
  const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
  
  // Test 1: Check if tables exist
  console.log('📋 Test 1: Check if social tables exist');
  const tables = ['friends', 'followers', 'user_suggestions'];
  
  for (const table of tables) {
    try {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .limit(1);
      
      if (error) {
        console.log(`❌ ${table} table: ${error.message}`);
      } else {
        console.log(`✅ ${table} table: Exists and accessible`);
      }
    } catch (err) {
      console.log(`❌ ${table} table: ${err.message}`);
    }
  }
  
  // Test 2: Test the exact failing queries from your console log
  console.log('\n📋 Test 2: Test the exact failing queries');
  
  // Friends query
  console.log('\n🔍 Testing friends query:');
  try {
    const { data, error } = await supabase
      .from('friends')
      .select(`
        id,
        status,
        user_id,
        friend_id,
        profiles!friends_user_id_fkey(id,display_name,avatar_url),
        profiles!friends_friend_id_fkey(id,display_name,avatar_url)
      `)
      .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
      .eq('status', 'accepted');
    
    if (error) {
      console.log(`❌ Friends query error: ${error.message}`);
      console.log(`❌ Error details:`, error);
    } else {
      console.log(`✅ Friends query SUCCESS! Found ${data.length} friends`);
      if (data.length > 0) {
        console.log(`📄 Sample friend:`, data[0]);
      }
    }
  } catch (err) {
    console.log(`❌ Friends query exception: ${err.message}`);
  }
  
  // Followers query
  console.log('\n🔍 Testing followers query:');
  try {
    const { data, error } = await supabase
      .from('followers')
      .select(`
        id,
        follower_id,
        following_id,
        profiles!followers_follower_id_fkey(id,display_name,avatar_url)
      `)
      .eq('following_id', userId);
    
    if (error) {
      console.log(`❌ Followers query error: ${error.message}`);
      console.log(`❌ Error details:`, error);
    } else {
      console.log(`✅ Followers query SUCCESS! Found ${data.length} followers`);
      if (data.length > 0) {
        console.log(`📄 Sample follower:`, data[0]);
      }
    }
  } catch (err) {
    console.log(`❌ Followers query exception: ${err.message}`);
  }
  
  // User suggestions query
  console.log('\n🔍 Testing user_suggestions query:');
  try {
    const { data, error } = await supabase
      .from('user_suggestions')
      .select(`
        id,
        suggested_user_id,
        reason,
        score,
        profiles!user_suggestions_suggested_user_id_fkey(id,display_name,avatar_url)
      `)
      .eq('user_id', userId)
      .order('score', { ascending: false })
      .limit(10);
    
    if (error) {
      console.log(`❌ User suggestions query error: ${error.message}`);
      console.log(`❌ Error details:`, error);
    } else {
      console.log(`✅ User suggestions query SUCCESS! Found ${data.length} suggestions`);
      if (data.length > 0) {
        console.log(`📄 Sample suggestion:`, data[0]);
      }
    }
  } catch (err) {
    console.log(`❌ User suggestions query exception: ${err.message}`);
  }
  
  // Test 3: Test simpler queries without joins
  console.log('\n📋 Test 3: Test simpler queries without joins');
  
  // Simple friends query
  console.log('\n🔍 Testing simple friends query:');
  try {
    const { data, error } = await supabase
      .from('friends')
      .select('id, status, user_id, friend_id')
      .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
      .eq('status', 'accepted');
    
    if (error) {
      console.log(`❌ Simple friends query error: ${error.message}`);
    } else {
      console.log(`✅ Simple friends query SUCCESS! Found ${data.length} friends`);
    }
  } catch (err) {
    console.log(`❌ Simple friends query exception: ${err.message}`);
  }
  
  // Test 4: Check foreign key constraint names
  console.log('\n📋 Test 4: Check if we can query profiles table');
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name, avatar_url')
      .limit(3);
    
    if (error) {
      console.log(`❌ Profiles query error: ${error.message}`);
    } else {
      console.log(`✅ Profiles query SUCCESS! Found ${data.length} profiles`);
      console.log(`📄 Available profiles:`, data.map(p => `${p.id} - ${p.display_name}`));
    }
  } catch (err) {
    console.log(`❌ Profiles query exception: ${err.message}`);
  }
  
  console.log('\n🎯 Summary:');
  console.log('If all tests pass, the 400 errors should be resolved!');
  console.log('If any tests fail, we need to check the foreign key constraint names.');
}

testSocialFeatures().catch(console.error);
