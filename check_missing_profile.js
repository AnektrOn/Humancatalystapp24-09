// Check if the specific user exists in profiles table
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function checkMissingProfile() {
  console.log('🔍 Checking for missing profile...\n');
  
  const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
  
  // Check if user exists in profiles table
  console.log('📋 Checking profiles table:');
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name, email, role, tier, is_active')
      .eq('id', userId);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      if (data && data.length > 0) {
        console.log(`✅ User found in profiles table:`, data[0]);
      } else {
        console.log(`❌ User NOT found in profiles table!`);
      }
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }

  // Check if user exists in user_progress table
  console.log('\n📋 Checking user_progress table:');
  try {
    const { data, error } = await supabase
      .from('user_progress')
      .select('id, user_id, total_xp, current_level')
      .eq('user_id', userId);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      if (data && data.length > 0) {
        console.log(`✅ User found in user_progress table:`, data[0]);
      } else {
        console.log(`❌ User NOT found in user_progress table!`);
      }
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }

  // List all profiles to see what users have profiles
  console.log('\n📋 All profiles in database:');
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name, email')
      .order('created_at');
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`📊 Total profiles: ${data.length}`);
      data.forEach((profile, index) => {
        console.log(`📄 Profile ${index + 1}: ${profile.id} - ${profile.display_name || 'No name'} - ${profile.email || 'No email'}`);
      });
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }
}

checkMissingProfile().catch(console.error);
