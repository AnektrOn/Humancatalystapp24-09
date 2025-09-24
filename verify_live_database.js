// Verify we're accessing the live database with proper authentication
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

async function verifyLiveDatabase() {
  console.log('🔍 Verifying live database access...\n');
  console.log('📡 Supabase URL:', SUPABASE_URL);
  console.log('🔑 Using anon key (limited access)\n');

  // Check user_progress with count
  console.log('📋 user_progress table:');
  try {
    const { count, error } = await supabase
      .from('user_progress')
      .select('*', { count: 'exact', head: true });
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Record count: ${count}`);
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }

  // Check courses_metadata with count
  console.log('\n📋 courses_metadata table:');
  try {
    const { count, error } = await supabase
      .from('courses_metadata')
      .select('*', { count: 'exact', head: true });
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Record count: ${count}`);
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }

  // Check course_content with count
  console.log('\n📋 course_content table:');
  try {
    const { count, error } = await supabase
      .from('course_content')
      .select('*', { count: 'exact', head: true });
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Record count: ${count}`);
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }

  // Check profiles with count
  console.log('\n📋 profiles table:');
  try {
    const { count, error } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Record count: ${count}`);
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }

  // Check course_structure with count
  console.log('\n📋 course_structure table:');
  try {
    const { count, error } = await supabase
      .from('course_structure')
      .select('*', { count: 'exact', head: true });
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Record count: ${count}`);
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }

  console.log('\n🔍 Note: Using anon key may have limited access due to RLS policies');
  console.log('💡 The actual data might be there but not accessible with anon key');
}

verifyLiveDatabase().catch(console.error);
