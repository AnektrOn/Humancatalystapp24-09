// Check courses data
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzMTA2NTcsImV4cCI6MjA2Nzg4NjY1N30.1lzPvSe2eLwAZw82eDNXcRzUAGDlkW5-5Db9_fxtB-g";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

async function checkCoursesData() {
  console.log('🔍 Checking courses data...\n');

  // Check courses_metadata
  console.log('📋 courses_metadata table:');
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
      }
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }

  // Check course_structure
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
      }
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }

  // Check course_content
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
      }
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
  }
}

checkCoursesData().catch(console.error);
