// Full database access with service role key
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function fullDatabaseAccess() {
  console.log('🔍 Full database access with service role...\n');

  // Check user_progress table
  console.log('📋 user_progress table:');
  try {
    const { data, error } = await supabase
      .from('user_progress')
      .select('*')
      .limit(3);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Found ${data.length} records`);
      if (data && data.length > 0) {
        console.log(`📊 Columns: ${Object.keys(data[0]).join(', ')}`);
        data.forEach((record, index) => {
          console.log(`📄 Record ${index + 1}:`, JSON.stringify(record, null, 2));
        });
      } else {
        console.log(`📄 Table is empty`);
      }
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }

  // Check courses_metadata table
  console.log('\n📋 courses_metadata table:');
  try {
    const { data, error } = await supabase
      .from('courses_metadata')
      .select('*')
      .limit(3);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Found ${data.length} records`);
      if (data && data.length > 0) {
        console.log(`📊 Columns: ${Object.keys(data[0]).join(', ')}`);
        data.forEach((course, index) => {
          console.log(`📄 Course ${index + 1}:`, {
            course_id: course.course_id,
            course_title: course.course_title,
            school_name: course.school_name
          });
        });
      } else {
        console.log(`📄 Table is empty`);
      }
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }

  // Check course_content table
  console.log('\n📋 course_content table:');
  try {
    const { data, error } = await supabase
      .from('course_content')
      .select('*')
      .limit(3);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Found ${data.length} records`);
      if (data && data.length > 0) {
        console.log(`📊 Columns: ${Object.keys(data[0]).join(', ')}`);
        data.forEach((content, index) => {
          console.log(`📄 Content ${index + 1}:`, {
            lesson_id: content.lesson_id,
            lesson_title: content.lesson_title,
            attached_to_chapter: content.attached_to_chapter,
            attached_to_course: content.attached_to_course
          });
        });
      } else {
        console.log(`📄 Table is empty`);
      }
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }

  // Check profiles table
  console.log('\n📋 profiles table:');
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .limit(3);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Found ${data.length} records`);
      if (data && data.length > 0) {
        console.log(`📊 Columns: ${Object.keys(data[0]).join(', ')}`);
        data.forEach((profile, index) => {
          console.log(`📄 Profile ${index + 1}:`, {
            id: profile.id,
            display_name: profile.display_name,
            email: profile.email
          });
        });
      } else {
        console.log(`📄 Table is empty`);
      }
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }

  // Check course_structure table
  console.log('\n📋 course_structure table:');
  try {
    const { data, error } = await supabase
      .from('course_structure')
      .select('*')
      .limit(3);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else {
      console.log(`✅ Found ${data.length} records`);
      if (data && data.length > 0) {
        console.log(`📊 Columns: ${Object.keys(data[0]).join(', ')}`);
        data.forEach((structure, index) => {
          console.log(`📄 Structure ${index + 1}:`, {
            course_id: structure.course_id,
            chapter_title_1: structure.chapter_title_1,
            chapter_title_2: structure.chapter_title_2
          });
        });
      } else {
        console.log(`📄 Table is empty`);
      }
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }
}

fullDatabaseAccess().catch(console.error);
