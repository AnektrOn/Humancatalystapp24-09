// Test the fixed friends query with aliases
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testFixedFriendsQuery() {
  console.log('🧪 Testing the FIXED friends query with aliases...\n');
  
  const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
  
  // Test the EXACT query from your browser console log, but with aliases
  console.log('📋 Testing the exact query from your browser console log (with aliases):');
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
  
  // Test the exact URL from your browser console log
  console.log('\n📋 Testing the exact URL from your browser console log:');
  const exactUrl = `https://isxubfqqyfhycfdaceem.supabase.co/rest/v1/friends?select=id,status,user_id,friend_id,user_profile:profiles!friends_user_id_fkey(id,display_name,avatar_url),friend_profile:profiles!friends_friend_id_fkey(id,display_name,avatar_url)&or=(user_id.eq.${userId},friend_id.eq.${userId})&status=eq.accepted`;
  
  try {
    const response = await fetch(exactUrl, {
      headers: {
        'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g',
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g'
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log(`✅ Direct URL test SUCCESS! Found ${data.length} friends`);
      if (data.length > 0) {
        console.log(`📄 Sample friend:`, JSON.stringify(data[0], null, 2));
      }
    } else {
      const errorText = await response.text();
      console.log(`❌ Direct URL test error: ${response.status} - ${errorText}`);
    }
  } catch (err) {
    console.log(`❌ Direct URL test exception: ${err.message}`);
  }
  
  console.log('\n🎯 Summary:');
  console.log('The fix is to add aliases to the friends query:');
  console.log('❌ OLD: profiles!friends_user_id_fkey(...),profiles!friends_friend_id_fkey(...)');
  console.log('✅ NEW: user_profile:profiles!friends_user_id_fkey(...),friend_profile:profiles!friends_friend_id_fkey(...)');
}

testFixedFriendsQuery().catch(console.error);
