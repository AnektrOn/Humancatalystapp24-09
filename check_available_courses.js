// Check available courses and their structure
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function checkAvailableCourses() {
  console.log('🔍 Checking available courses...\n');

  try {
    // Check courses_metadata table
    console.log('📋 Checking courses_metadata table...');
    const { data: courses, error: coursesError } = await supabase
      .from('courses_metadata')
      .select('*')
      .limit(10);

    if (coursesError) {
      console.log(`❌ Courses error: ${coursesError.message}`);
    } else {
      console.log(`✅ Found ${courses.length} courses in courses_metadata:`);
      courses.forEach((course, index) => {
        console.log(`${index + 1}. Course ID: ${course.course_id}`);
        console.log(`   Title: ${course.course_title}`);
        console.log(`   School: ${course.masterschool}`);
        console.log('');
      });
    }

    // Check course_content table for unique chapters/courses
    console.log('📋 Checking course_content table structure...');
    const { data: content, error: contentError } = await supabase
      .from('course_content')
      .select('chapter_id, attached_to_chapter')
      .limit(20);

    if (contentError) {
      console.log(`❌ Content error: ${contentError.message}`);
    } else {
      console.log(`✅ Found ${content.length} content items:`);
      
      // Group by chapter
      const chapters = {};
      content.forEach(item => {
        if (!chapters[item.chapter_id]) {
          chapters[item.chapter_id] = {
            chapter_id: item.chapter_id,
            attached_to: item.attached_to_chapter,
            lesson_count: 0
          };
        }
        chapters[item.chapter_id].lesson_count++;
      });

      console.log('\n📚 Available chapters:');
      Object.values(chapters).forEach((chapter, index) => {
        console.log(`${index + 1}. Chapter ID: ${chapter.chapter_id}`);
        console.log(`   Attached to: ${chapter.attached_to}`);
        console.log(`   Lessons: ${chapter.lesson_count}`);
        console.log('');
      });
    }

    // Check if course 498493852 exists
    console.log('🔍 Checking for course ID 498493852...');
    const { data: specificCourse, error: specificError } = await supabase
      .from('courses_metadata')
      .select('*')
      .eq('course_id', 498493852)
      .single();

    if (specificError) {
      console.log(`❌ Course 498493852 not found: ${specificError.message}`);
    } else {
      console.log(`✅ Course 498493852 found: ${specificCourse.course_title}`);
    }

  } catch (err) {
    console.error('❌ Check failed:', err);
  }
}

checkAvailableCourses().catch(console.error);
