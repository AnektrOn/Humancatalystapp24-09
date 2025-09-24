// Test the ProfileCard query (same as UnifiedProfileService)
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testProfileCardQuery() {
  console.log('🧪 Testing ProfileCard query (same as UnifiedProfileService)...');
  
  const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
  
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error) {
      console.log('❌ ProfileCard query error:', error.message);
      if (error.details) {
        console.log('❌ Error details:', error.details);
      }
      if (error.hint) {
        console.log('❌ Error hint:', error.hint);
      }
    } else {
      console.log('✅ ProfileCard query SUCCESS!');
      console.log('📄 Profile data:', {
        id: data.id,
        display_name: data.display_name,
        total_xp: data.total_xp,
        level: data.level,
        avatar_url: data.avatar_url,
        dashboard_image_url: data.dashboard_image_url
      });
    }
  } catch (err) {
    console.log('❌ ProfileCard query exception:', err.message);
  }
}

testProfileCardQuery().catch(console.error);
