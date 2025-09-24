// Detailed database structure check
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

async function checkTableStructures() {
  console.log('🔍 Checking detailed table structures...\n');

  // Check user_progress table
  console.log('📋 user_progress table:');
  try {
    const { data, error } = await supabase
      .from('user_progress')
      .select('*')
      .limit(1);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Table exists`);
      if (data && data.length > 0) {
        console.log(`📊 Columns: ${Object.keys(data[0]).join(', ')}`);
        console.log(`📄 Sample record:`, JSON.stringify(data[0], null, 2));
      } else {
        console.log(`📄 Table is empty`);
      }
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }

  console.log('\n📋 user_lesson_progress table:');
  try {
    const { data, error } = await supabase
      .from('user_lesson_progress')
      .select('*')
      .limit(1);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Table exists`);
      if (data && data.length > 0) {
        console.log(`📊 Columns: ${Object.keys(data[0]).join(', ')}`);
        console.log(`📄 Sample record:`, JSON.stringify(data[0], null, 2));
      } else {
        console.log(`📄 Table is empty`);
      }
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }

  console.log('\n📋 course_content table:');
  try {
    const { data, error } = await supabase
      .from('course_content')
      .select('*')
      .limit(1);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Table exists`);
      if (data && data.length > 0) {
        console.log(`📊 Columns: ${Object.keys(data[0]).join(', ')}`);
        console.log(`📄 Sample record:`, JSON.stringify(data[0], null, 2));
      } else {
        console.log(`📄 Table is empty`);
      }
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }
}

checkTableStructures().catch(console.error);
