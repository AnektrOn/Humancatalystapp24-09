import { supabase, safeSupabaseQuery } from '@/integrations/supabase/client';

// =====================================================
// INTERFACES BASED ON ACTUAL DATABASE SCHEMA
// =====================================================

export interface CourseMetadata {
  id: number;
  course_id: number;
  course_title: string;
  school_name: string;
  masterschool: string;
  difficulty_level: string;
  topic?: string;
  duration_hours: number;
  xp_threshold: number;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface CourseContent {
  id: number;
  lesson_id: string;
  lesson_title: string;
  the_hook?: string;
  key_terms_1?: string;
  key_terms_1_def?: string;
  key_terms_2?: string;
  key_terms_2_def?: string;
  core_concepts_1?: string;
  core_concepts_1_def?: string;
  core_concepts_2?: string;
  core_concepts_2_def?: string;
  synthesis?: string;
  connect_to_your_life?: string;
  key_takeaways_1?: string;
  key_takeaways_2?: string;
  attached_to_chapter: string;
  attached_to_course: string;
  chapter_id?: string;
  created_at: string;
  updated_at: string;
}

export interface CourseWithStructure extends CourseMetadata {
  total_lessons?: number;
}

export interface LessonWithContent extends CourseContent {
  course_title?: string;
  school_name?: string;
  masterschool?: string;
  chapter_title?: string;
}

// =====================================================
// COURSE SERVICE CLASS
// =====================================================

class CourseServiceCorrect {
  async getCourses(): Promise<CourseWithStructure[]> {
    try {
      console.log('🔄 Fetching courses...');
      
      const result = await safeSupabaseQuery(async () => {
        return await supabase
          .from('courses_metadata')
          .select('*')
          .limit(50);
      });

      const courses = result.data || [];
      console.log(`✅ Found ${courses.length} courses`);
      
      // Get lesson counts for each course
      const coursesWithLessons = await Promise.all(
        courses.map(async (course) => {
          try {
            const lessonCountResult = await safeSupabaseQuery(async () => {
              return await supabase
                .from('course_content')
                .select('id')
                .eq('attached_to_course', course.course_id.toString() as any);
            });
            
            return {
              ...course,
              total_lessons: lessonCountResult.data?.length || 0
            };
          } catch (error) {
            console.log(`⚠️ Could not get lesson count for course ${course.course_id}`);
            return {
              ...course,
              total_lessons: 0
            };
          }
        })
      );
      
      return coursesWithLessons;

    } catch (error) {
      console.error('❌ Error fetching courses:', error);
      return [];
    }
  }

  async getCourseById(courseId: number): Promise<CourseWithStructure | null> {
    try {
      console.log(`🔄 Fetching course ${courseId}...`);
      
      const result = await safeSupabaseQuery(async () => {
        return await supabase
          .from('courses_metadata')
          .select('*')
          .eq('course_id', courseId)
          .single();
      });

      const course = result.data;
      if (!course) {
        console.error('❌ Course not found');
        return null;
      }

      // Get lesson count
      try {
        console.log(`🔍 Getting lesson count for course ${courseId}...`);
        const lessonCountResult = await safeSupabaseQuery(async () => {
          return await supabase
            .from('course_content')
            .select('id')
            .eq('attached_to_course', courseId.toString() as any);
        });
        
        console.log(`🔍 Lesson count query result:`, lessonCountResult);
        (course as any).total_lessons = lessonCountResult.data?.length || 0;
        
        // If no lessons found with string, try with number
        if ((course as any).total_lessons === 0) {
          console.log(`🔍 Trying lesson count with number for course ${courseId}...`);
          const altLessonCountResult = await safeSupabaseQuery(async () => {
            return await supabase
              .from('course_content')
              .select('id')
              .eq('attached_to_course', courseId as any);
          });
          console.log(`🔍 Alternative lesson count result:`, altLessonCountResult);
          (course as any).total_lessons = altLessonCountResult.data?.length || 0;
        }
      } catch (error) {
        console.log(`⚠️ Could not get lesson count for course ${courseId}:`, error);
        (course as any).total_lessons = 0;
      }

      console.log(`✅ Course ${courseId} loaded with ${(course as any).total_lessons} lessons`);
      return course;

    } catch (error) {
      console.error('❌ Error in getCourseById:', error);
      return null;
    }
  }

  async getLessonsForCourse(courseId: number): Promise<LessonWithContent[]> {
    try {
      console.log(`🔄 Fetching lessons for course ${courseId}...`);
      
      // First, let's check what's actually in the course_content table
      const debugResult = await safeSupabaseQuery(async () => {
        return await supabase
          .from('course_content')
          .select('*')
          .limit(5);
      });
      console.log('🔍 Sample course_content data:', debugResult.data);
      
      // Now try to get lessons for this specific course
      const result = await safeSupabaseQuery(async () => {
        return await supabase
          .from('course_content')
          .select('*')
          .eq('attached_to_course', courseId.toString() as any)
          .order('id', { ascending: true });
      });

      console.log(`🔍 Raw query result for course ${courseId}:`, result);
      const lessons = result.data || [];
      console.log(`✅ Found ${lessons.length} lessons for course ${courseId}`);
      
      if (lessons.length === 0) {
        // Let's try a different approach - maybe the course_id is stored differently
        console.log(`🔍 Trying alternative query for course ${courseId}...`);
        const altResult = await safeSupabaseQuery(async () => {
          return await supabase
            .from('course_content')
            .select('*')
            .eq('attached_to_course', courseId as any)
            .order('id', { ascending: true });
        });
        console.log(`🔍 Alternative query result:`, altResult);
        
        if (altResult.data && altResult.data.length > 0) {
          console.log(`✅ Found ${altResult.data.length} lessons with alternative query`);
          const lessons = altResult.data;
          
          // Get course metadata for additional info
          let course = null;
          try {
            const courseResult = await safeSupabaseQuery(async () => {
              return await supabase
                .from('courses_metadata')
                .select('course_title, school_name, masterschool')
                .eq('course_id', courseId)
                .single();
            });
            course = courseResult.data;
          } catch (error) {
            console.log('⚠️ Could not fetch course metadata');
          }
          
          return lessons.map(lesson => ({
            ...lesson,
            attached_to_chapter: lesson.attached_to_chapter?.toString() || '1',
            attached_to_course: lesson.attached_to_course?.toString() || '1',
            course_title: course?.course_title,
            school_name: course?.school_name,
            masterschool: course?.masterschool,
            chapter_title: `Chapter ${lesson.attached_to_chapter || 1}`
          }));
        }
      }
      
      // Get course metadata for additional info
      let course = null;
      try {
        const courseResult = await safeSupabaseQuery(async () => {
          return await supabase
            .from('courses_metadata')
            .select('course_title, school_name, masterschool')
            .eq('course_id', courseId)
            .single();
        });
        course = courseResult.data;
      } catch (error) {
        console.log('⚠️ Could not fetch course metadata');
      }
      
      return lessons.map(lesson => ({
        ...lesson,
        attached_to_chapter: lesson.attached_to_chapter?.toString() || '1',
        attached_to_course: lesson.attached_to_course?.toString() || '1',
        course_title: course?.course_title,
        school_name: course?.school_name,
        masterschool: course?.masterschool,
        chapter_title: `Chapter ${lesson.attached_to_chapter || 1}`
      }));

    } catch (error) {
      console.error('❌ Error in getLessonsForCourse:', error);
      return [];
    }
  }

  async getLessonById(lessonId: string): Promise<LessonWithContent | null> {
    try {
      console.log(`🔄 Fetching lesson ${lessonId}...`);
      
      const result = await safeSupabaseQuery(async () => {
        return await supabase
          .from('course_content')
          .select('*')
          .eq('lesson_id', lessonId)
          .single();
      });

      const lesson = result.data;
      if (!lesson) {
        console.error('❌ Lesson not found');
        return null;
      }

      // Get course metadata
      let course = null;
      try {
        const courseId = parseInt(lesson.attached_to_course as any);
        const courseResult = await safeSupabaseQuery(async () => {
          return await supabase
            .from('courses_metadata')
            .select('course_title, school_name, masterschool')
            .eq('course_id', courseId)
            .single();
        });
        course = courseResult.data;
      } catch (error) {
        console.log('⚠️ Could not fetch course metadata');
      }

      console.log(`✅ Lesson ${lessonId} loaded`);
      return {
        ...lesson,
        attached_to_chapter: lesson.attached_to_chapter?.toString() || '1',
        attached_to_course: lesson.attached_to_course?.toString() || '1',
        course_title: course?.course_title,
        school_name: course?.school_name,
        masterschool: course?.masterschool,
        chapter_title: `Chapter ${lesson.attached_to_chapter || 1}`
      };

    } catch (error) {
      console.error('❌ Error in getLessonById:', error);
      return null;
    }
  }
}

// Export singleton instance
export const courseServiceCorrect = new CourseServiceCorrect();
export default courseServiceCorrect;