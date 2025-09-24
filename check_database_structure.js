// Script to check the actual database structure
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

async function checkDatabaseStructure() {
  console.log('🔍 Checking database structure...\n');

  try {
    // Check what tables exist
    console.log('📋 Checking existing tables...');
    
    // Try to query information_schema to get table list
    const { data: tables, error: tablesError } = await supabase
      .rpc('get_table_list')
      .catch(async () => {
        // Fallback: try to query common tables
        const commonTables = [
          'user_progress',
          'user_lesson_progress', 
          'user_course_progress',
          'courses_metadata',
          'course_structure',
          'course_content',
          'profiles'
        ];
        
        const results = {};
        for (const table of commonTables) {
          try {
            const { data, error } = await supabase
              .from(table)
              .select('*')
              .limit(1);
            
            if (!error) {
              results[table] = 'EXISTS';
              console.log(`✅ Table '${table}' exists`);
            } else {
              console.log(`❌ Table '${table}' does not exist: ${error.message}`);
            }
          } catch (err) {
            console.log(`❌ Table '${table}' error: ${err.message}`);
          }
        }
        return { data: results, error: null };
      });

    if (tablesError) {
      console.log('❌ Error getting table list:', tablesError.message);
    } else {
      console.log('📊 Table status:', tables);
    }

    // Check user_progress table structure specifically
    console.log('\n🔍 Checking user_progress table structure...');
    try {
      const { data: userProgress, error: userProgressError } = await supabase
        .from('user_progress')
        .select('*')
        .limit(1);

      if (userProgressError) {
        console.log('❌ user_progress table error:', userProgressError.message);
      } else {
        console.log('✅ user_progress table exists');
        if (userProgress && userProgress.length > 0) {
          console.log('📋 Sample user_progress record:', Object.keys(userProgress[0]));
        }
      }
    } catch (err) {
      console.log('❌ user_progress table error:', err.message);
    }

    // Check user_lesson_progress table structure
    console.log('\n🔍 Checking user_lesson_progress table structure...');
    try {
      const { data: lessonProgress, error: lessonProgressError } = await supabase
        .from('user_lesson_progress')
        .select('*')
        .limit(1);

      if (lessonProgressError) {
        console.log('❌ user_lesson_progress table error:', lessonProgressError.message);
      } else {
        console.log('✅ user_lesson_progress table exists');
        if (lessonProgress && lessonProgress.length > 0) {
          console.log('📋 Sample user_lesson_progress record:', Object.keys(lessonProgress[0]));
        }
      }
    } catch (err) {
      console.log('❌ user_lesson_progress table error:', err.message);
    }

    // Check course_content table structure
    console.log('\n🔍 Checking course_content table structure...');
    try {
      const { data: courseContent, error: courseContentError } = await supabase
        .from('course_content')
        .select('*')
        .limit(1);

      if (courseContentError) {
        console.log('❌ course_content table error:', courseContentError.message);
      } else {
        console.log('✅ course_content table exists');
        if (courseContent && courseContent.length > 0) {
          console.log('📋 Sample course_content record:', Object.keys(courseContent[0]));
        }
      }
    } catch (err) {
      console.log('❌ course_content table error:', err.message);
    }

  } catch (error) {
    console.error('❌ Database check failed:', error);
  }
}

// Run the check
checkDatabaseStructure().then(() => {
  console.log('\n✅ Database structure check complete!');
}).catch(console.error);
