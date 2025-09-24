// Check lessons with correct column structure
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://isxubfqqyfhycfdaceem.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHViZnFxeWZoeWNmZGFjZWVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjMxMDY1NywiZXhwIjoyMDY3ODg2NjU3fQ.egfk4ZYetpqJH_3QuVyPcyny8qRbQZAnmsIUcURh-ek";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function checkLessonsCorrect() {
  console.log('🔍 Checking lessons with correct structure...\n');

  try {
    // Get all lessons from course_content table (without course_id)
    const { data: lessons, error } = await supabase
      .from('course_content')
      .select('lesson_id, lesson_title, chapter_id, attached_to_chapter')
      .order('lesson_id');

    if (error) {
      console.log(`❌ Error fetching lessons: ${error.message}`);
      return;
    }

    console.log(`✅ Found ${lessons.length} lessons in database:`);
    console.log('');

    lessons.forEach((lesson, index) => {
      console.log(`${index + 1}. Lesson ID: ${lesson.lesson_id}`);
      console.log(`   Title: ${lesson.lesson_title}`);
      console.log(`   Chapter: ${lesson.chapter_id}`);
      console.log(`   Attached to: ${lesson.attached_to_chapter}`);
      console.log('');
    });

    // Check specifically for lesson 180
    console.log('🔍 Checking for lesson ID 180...');
    const { data: lesson180, error: lesson180Error } = await supabase
      .from('course_content')
      .select('*')
      .eq('lesson_id', '180')
      .single();

    if (lesson180Error) {
      console.log(`❌ Lesson 180 not found: ${lesson180Error.message}`);
    } else {
      console.log(`✅ Lesson 180 found: ${lesson180.lesson_title}`);
    }

    // Show some example lesson IDs that exist
    if (lessons.length > 0) {
      console.log('\n💡 Available lesson IDs to test with:');
      lessons.slice(0, 10).forEach(lesson => {
        console.log(`   - ${lesson.lesson_id} (${lesson.lesson_title})`);
      });
    }

  } catch (err) {
    console.error('❌ Check failed:', err);
  }
}

checkLessonsCorrect().catch(console.error);
