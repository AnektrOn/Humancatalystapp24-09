// Test the corrected friends query with proper aliases
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testCorrectedFriendsQuery() {
  console.log('🧪 Testing corrected friends query with proper aliases...\n');
  
  const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
  
  // Test 1: Friends query with aliases to avoid naming conflicts
  console.log('📋 Test 1: Friends query with aliases');
  try {
    const { data, error } = await supabase
      .from('friends')
      .select(`
        id,
        status,
        user_id,
        friend_id,
        user_profile:profiles!friends_user_id_fkey(id,display_name,avatar_url),
        friend_profile:profiles!friends_friend_id_fkey(id,display_name,avatar_url)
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
  
  // Test 2: Alternative approach - separate queries
  console.log('\n📋 Test 2: Alternative approach - separate queries');
  try {
    // Get friends data first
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
          
          // Combine the data
          const combinedData = friendsData.map(friend => {
            const friendId = friend.friend_id === userId ? friend.user_id : friend.friend_id;
            const profile = profilesData.find(p => p.id === friendId);
            return {
              ...friend,
              friend_profile: profile
            };
          });
          
          console.log(`📄 Combined data:`, JSON.stringify(combinedData[0], null, 2));
        }
      }
    }
  } catch (err) {
    console.log(`❌ Alternative approach exception: ${err.message}`);
  }
  
  console.log('\n🎯 Summary:');
  console.log('The friends query issue is a naming conflict when joining profiles twice.');
  console.log('Solution: Use aliases (user_profile, friend_profile) or separate queries.');
}

testCorrectedFriendsQuery().catch(console.error);
