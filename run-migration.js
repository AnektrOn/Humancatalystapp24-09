import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

async function runMigration() {
  try {
    console.log('🔍 Reading migration file...');
    
    const migrationPath = path.join(process.cwd(), 'supabase', 'migrations', '20250101000000_create_dashboard_widgets.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('📝 Running migration...');
    
    // Split the SQL into individual statements
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    for (const statement of statements) {
      if (statement.trim()) {
        console.log(`Executing: ${statement.substring(0, 50)}...`);
        
        const { error } = await supabase.rpc('exec_sql', { sql: statement });
        
        if (error) {
          console.error('❌ Migration error:', error);
          return;
        }
      }
    }
    
    console.log('✅ Migration completed successfully!');
    
    // Test the table
    console.log('🧪 Testing table access...');
    const { data, error } = await supabase
      .from('dashboard_widgets')
      .select('*')
      .limit(1);
    
    if (error) {
      console.error('❌ Table access error:', error);
    } else {
      console.log('✅ Table access successful!');
      console.log('📊 Sample data:', data);
    }
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
  }
}

runMigration(); 