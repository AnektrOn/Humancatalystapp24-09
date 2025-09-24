// Test the exact same query that's failing in the frontend
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testAnonAccess() {
  console.log('🔍 Testing anon access to profiles table...\n');
  
  const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
  
  // Test the exact same query that's failing in the frontend
  console.log('📋 Testing the failing query:');
  console.log(`Query: select=*&id=eq.${userId}`);
  
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId);
    
    if (error) {
      console.log(`❌ Error (this is what's causing the 500): ${error.message}`);
      console.log(`❌ Error details:`, error);
    } else {
      console.log(`✅ Success! User found:`, data[0]);
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }

  // Test a simpler query
  console.log('\n📋 Testing simpler query (just id and display_name):');
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name')
      .eq('id', userId);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Success! User found:`, data[0]);
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }

  // Test without any filters
  console.log('\n📋 Testing query without filters:');
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name')
      .limit(1);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Success! Found profile:`, data[0]);
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }
}

testAnonAccess().catch(console.error);
