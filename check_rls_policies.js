// Check RLS policies using service role
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function checkRLSPolicies() {
  console.log('🔍 Checking RLS policies...\n');
  
  // Check if RLS is enabled on profiles table
  console.log('📋 Check RLS status on profiles table:');
  try {
    const { data, error } = await supabase.rpc('check_rls_status', { table_name: 'profiles' });
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ RLS status:`, data);
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }

  // Check existing policies
  console.log('\n📋 Check existing policies on profiles table:');
  try {
    const { data, error } = await supabase
      .from('pg_policies')
      .select('*')
      .eq('tablename', 'profiles');
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Found ${data.length} policies:`);
      data.forEach((policy, index) => {
        console.log(`📄 Policy ${index + 1}:`, {
          name: policy.policyname,
          roles: policy.roles,
          cmd: policy.cmd,
          qual: policy.qual,
          with_check: policy.with_check
        });
      });
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }

  // Check table security
  console.log('\n📋 Check table security settings:');
  try {
    const { data, error } = await supabase
      .from('pg_class')
      .select('relname, relrowsecurity, relforcerowsecurity')
      .eq('relname', 'profiles');
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Table security:`, data);
    }
  } catch (err) {
    console.log(`❌ Exception: ${err.message}`);
  }
}

checkRLSPolicies().catch(console.error);
