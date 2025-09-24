// Create and test social feature tables
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function createAndTestSocialTables() {
  console.log('🔧 Creating social feature tables...\n');
  
  try {
    // Read the SQL file
    const sqlContent = fs.readFileSync('create_social_tables_complete.sql', 'utf8');
    
    // Split into individual statements (basic approach)
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`📋 Found ${statements.length} SQL statements to execute`);
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        try {
          console.log(`⚡ Executing statement ${i + 1}/${statements.length}...`);
          const { data, error } = await supabase.rpc('exec_sql', { sql: statement });
          
          if (error) {
            console.log(`⚠️  Statement ${i + 1} warning: ${error.message}`);
          } else {
            console.log(`✅ Statement ${i + 1} completed`);
          }
        } catch (err) {
          console.log(`❌ Statement ${i + 1} error: ${err.message}`);
        }
      }
    }
    
  } catch (err) {
    console.log(`❌ Error reading SQL file: ${err.message}`);
  }
  
  // Test the tables
  console.log('\n🧪 Testing social feature tables...\n');
  
  // Test friends table
  console.log('📋 Testing friends table:');
  try {
    const { data, error } = await supabase
      .from('friends')
      .select('*')
      .limit(3);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Found ${data.length} friends records`);
      data.forEach((friend, index) => {
        console.log(`📄 Friend ${index + 1}: ${friend.user_id} -> ${friend.friend_id} (${friend.status})`);
      });
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }
  
  // Test followers table
  console.log('\n📋 Testing followers table:');
  try {
    const { data, error } = await supabase
      .from('followers')
      .select('*')
      .limit(3);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Found ${data.length} followers records`);
      data.forEach((follower, index) => {
        console.log(`📄 Follower ${index + 1}: ${follower.follower_id} -> ${follower.following_id}`);
      });
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }
  
  // Test user_suggestions table
  console.log('\n📋 Testing user_suggestions table:');
  try {
    const { data, error } = await supabase
      .from('user_suggestions')
      .select('*')
      .limit(3);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Found ${data.length} user suggestions records`);
      data.forEach((suggestion, index) => {
        console.log(`📄 Suggestion ${index + 1}: ${suggestion.user_id} -> ${suggestion.suggested_user_id} (score: ${suggestion.score})`);
      });
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }
  
  // Test the exact queries that were failing
  console.log('\n🧪 Testing the exact failing queries...\n');
  
  const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
  
  // Test friends query with joins
  console.log('📋 Testing friends query with joins:');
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
    } else {
      console.log(`✅ Friends query success! Found ${data.length} friends`);
    }
  } catch (err) {
    console.log(`❌ Friends query exception: ${err.message}`);
  }
  
  // Test followers query with joins
  console.log('\n📋 Testing followers query with joins:');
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
    } else {
      console.log(`✅ Followers query success! Found ${data.length} followers`);
    }
  } catch (err) {
    console.log(`❌ Followers query exception: ${err.message}`);
  }
  
  // Test user_suggestions query with joins
  console.log('\n📋 Testing user_suggestions query with joins:');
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
    } else {
      console.log(`✅ User suggestions query success! Found ${data.length} suggestions`);
    }
  } catch (err) {
    console.log(`❌ User suggestions query exception: ${err.message}`);
  }
}

createAndTestSocialTables().catch(console.error);
