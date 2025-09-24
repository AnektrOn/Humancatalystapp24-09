// Check lessons for course 498493852
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function checkCourseLessons() {
  console.log('🔍 Checking lessons for course 498493852...\n');

  try {
    // Get course details
    const { data: course, error: courseError } = await supabase
      .from('courses_metadata')
      .select('*')
      .eq('course_id', 498493852)
      .single();

    if (courseError) {
      console.log(`❌ Course error: ${courseError.message}`);
      return;
    }

    console.log(`✅ Course found: ${course.course_title}`);
    console.log(`📚 School: ${course.masterschool}`);
    console.log('');

    // Get all lessons for this course
    // Since we removed course_id from course_content, we need to find lessons by chapter
    // Let's get all lessons and see which ones belong to this course
    const { data: allLessons, error: lessonsError } = await supabase
      .from('course_content')
      .select('*')
      .order('lesson_id');

    if (lessonsError) {
      console.log(`❌ Lessons error: ${lessonsError.message}`);
      return;
    }

    console.log(`📋 Found ${allLessons.length} total lessons in database:`);
    console.log('');

    // Show first 10 lessons as examples
    allLessons.slice(0, 10).forEach((lesson, index) => {
      console.log(`${index + 1}. Lesson ID: ${lesson.lesson_id}`);
      console.log(`   Title: ${lesson.lesson_title}`);
      console.log(`   Chapter: ${lesson.chapter_id}`);
      console.log(`   Attached to: ${lesson.attached_to_chapter}`);
      console.log('');
    });

    console.log('💡 Valid lesson URLs to test:');
    allLessons.slice(0, 5).forEach(lesson => {
      console.log(`   /app/courses/498493852/lesson/${lesson.lesson_id}`);
    });

  } catch (err) {
    console.error('❌ Check failed:', err);
  }
}

checkCourseLessons().catch(console.error);
