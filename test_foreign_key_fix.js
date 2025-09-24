// Test the foreign key fix
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testForeignKeyFix() {
  console.log('🔧 Testing foreign key fix...\n');
  
  const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
  
  // Test 1: Friends query with foreign key joins
  console.log('📋 Test 1: Friends query with foreign key joins');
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
      if (error.details) {
        console.log(`❌ Error details: ${error.details}`);
      }
    } else {
      console.log(`✅ Friends query SUCCESS! Found ${data.length} friends`);
      if (data.length > 0) {
        console.log(`📄 Sample friend:`, JSON.stringify(data[0], null, 2));
      }
    }
  } catch (err) {
    console.log(`❌ Friends query exception: ${err.message}`);
  }
  
  // Test 2: Followers query with foreign key joins
  console.log('\n📋 Test 2: Followers query with foreign key joins');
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
      if (error.details) {
        console.log(`❌ Error details: ${error.details}`);
      }
    } else {
      console.log(`✅ Followers query SUCCESS! Found ${data.length} followers`);
      if (data.length > 0) {
        console.log(`📄 Sample follower:`, JSON.stringify(data[0], null, 2));
      }
    }
  } catch (err) {
    console.log(`❌ Followers query exception: ${err.message}`);
  }
  
  // Test 3: User suggestions query with foreign key joins
  console.log('\n📋 Test 3: User suggestions query with foreign key joins');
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
      if (error.details) {
        console.log(`❌ Error details: ${error.details}`);
      }
    } else {
      console.log(`✅ User suggestions query SUCCESS! Found ${data.length} suggestions`);
      if (data.length > 0) {
        console.log(`📄 Sample suggestion:`, JSON.stringify(data[0], null, 2));
      }
    }
  } catch (err) {
    console.log(`❌ User suggestions query exception: ${err.message}`);
  }
  
  // Test 4: Alternative approach - test without foreign key syntax
  console.log('\n📋 Test 4: Alternative approach - simple queries without joins');
  
  // Simple friends query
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
  
  // Test 5: Check if we can manually join the data
  console.log('\n📋 Test 5: Manual join approach');
  try {
    // Get friends data
    const { data: friendsData, error: friendsError } = await supabase
      .from('friends')
      .select('id, status, user_id, friend_id')
      .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
      .eq('status', 'accepted');
    
    if (friendsError) {
      console.log(`❌ Friends data error: ${friendsError.message}`);
    } else {
      console.log(`✅ Friends data SUCCESS! Found ${friendsData.length} friends`);
      
      // Get profile data for each friend
      if (friendsData.length > 0) {
        const friendIds = friendsData.map(f => f.friend_id === userId ? f.user_id : f.friend_id);
        
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('id, display_name, avatar_url')
          .in('id', friendIds);
        
        if (profilesError) {
          console.log(`❌ Profiles data error: ${profilesError.message}`);
        } else {
          console.log(`✅ Profiles data SUCCESS! Found ${profilesData.length} profiles`);
          console.log(`📄 Manual join result:`, {
            friends: friendsData.length,
            profiles: profilesData.length
          });
        }
      }
    }
  } catch (err) {
    console.log(`❌ Manual join exception: ${err.message}`);
  }
  
  console.log('\n🎯 Summary:');
  console.log('If the foreign key joins work, the 400 errors should be resolved!');
  console.log('If they still fail, we may need to use the manual join approach.');
}

testForeignKeyFix().catch(console.error);
