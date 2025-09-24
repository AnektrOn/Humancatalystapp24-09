// =====================================================
// PROGRESS SERVICE - CENTRALIZED PROGRESS CALCULATION
// =====================================================
// This service handles all progress calculations to ensure consistency
// and resolve the data type mismatch issues between course_id and attached_to_course

import { supabase } from '@/integrations/supabase/client';

export interface CourseProgress {
  completed: number;
  total: number;
  percentage: number;
}

export interface UserProgressData {
  completedLessons: string[];
  completedCourses: string[];
}

/**
 * Get user's completed lessons from the database
 */
export const getUserCompletedLessons = async (userId: string): Promise<string[]> => {
  try {
    const { data: userProgress, error } = await supabase
      .from('user_progress')
      .select('lessons_completed')
      .eq('user_id', userId)
      .single();

    if (error) {
      console.error('Error fetching user progress:', error);
      return [];
    }

    return Array.isArray(userProgress?.lessons_completed) 
      ? userProgress.lessons_completed 
      : [];
  } catch (err) {
    console.error('Error in getUserCompletedLessons:', err);
    return [];
  }
};

/**
 * Get all lessons for a specific course using multiple strategies
 * to handle the attached_to_course data type mismatch
 */
export const getCourseLessons = async (courseId: number, courseTitle: string): Promise<string[]> => {
  try {
    console.log(`🔍 Getting lessons for course ${courseId} (${courseTitle})`);
    
    // Strategy 1: Try course_id as string (most common case)
    const { data: lessonsByString, error: errorByString } = await supabase
      .from('course_content')
      .select('lesson_id')
      .eq('attached_to_course', courseId.toString());

    if (errorByString) {
      console.warn(`⚠️ String query failed for course ${courseId}:`, errorByString);
    } else if (lessonsByString && lessonsByString.length > 0) {
      console.log(`✅ Found ${lessonsByString.length} lessons using course_id as string`);
      return lessonsByString.map(lesson => lesson.lesson_id);
    }

    // Strategy 2: Try course title as fallback
    console.log(`🔍 No lessons found with course_id "${courseId}", trying course title...`);
    
    const { data: lessonsByTitle, error: errorByTitle } = await supabase
      .from('course_content')
      .select('lesson_id')
      .eq('attached_to_course', courseTitle);

    if (errorByTitle) {
      console.warn(`⚠️ Title query failed for course "${courseTitle}":`, errorByTitle);
    } else if (lessonsByTitle && lessonsByTitle.length > 0) {
      console.log(`✅ Found ${lessonsByTitle.length} lessons using course title`);
      return lessonsByTitle.map(lesson => lesson.lesson_id);
    }

    // Strategy 3: Try to find by exploring available course keys
    console.log(`🔍 Exploring available course keys in database...`);
    const { data: allCourseKeys } = await supabase
      .from('course_content')
      .select('attached_to_course')
      .not('attached_to_course', 'is', null);

    const uniqueKeys = [...new Set(allCourseKeys?.map(item => item.attached_to_course) || [])];
    console.log(`🔍 Available course keys in database:`, uniqueKeys);

    // Try each available key to see if any match our course
    for (const key of uniqueKeys) {
      const { data: testLessons } = await supabase
        .from('course_content')
        .select('lesson_id, attached_to_chapter')
        .eq('attached_to_course', key)
        .limit(1);

      if (testLessons && testLessons.length > 0) {
        console.log(`🔍 Testing key "${key}" - found lesson: ${testLessons[0].lesson_title}`);
        // If this key has lessons, try to match by chapter titles or other criteria
        // For now, we'll use a simple heuristic: if the key is a number and matches our course_id
        if (key === courseId.toString()) {
          const { data: finalLessons } = await supabase
            .from('course_content')
            .select('lesson_id')
            .eq('attached_to_course', key);
          
          if (finalLessons && finalLessons.length > 0) {
            console.log(`✅ Found ${finalLessons.length} lessons using key "${key}"`);
            return finalLessons.map(lesson => lesson.lesson_id);
          }
        }
      }
    }

    console.log(`❌ No lessons found for course ${courseId} (${courseTitle})`);
    return [];
  } catch (err) {
    console.error('Error in getCourseLessons:', err);
    return [];
  }
};

/**
 * Calculate progress for a single course
 */
export const calculateCourseProgress = async (courseId: number, courseTitle: string, userId: string): Promise<CourseProgress> => {
  try {
    // Get user's completed lessons
    const completedLessons = await getUserCompletedLessons(userId);
    
    // Get all lessons for this course
    const courseLessonIds = await getCourseLessons(courseId, courseTitle);
    
    if (courseLessonIds.length === 0) {
      return { completed: 0, total: 0, percentage: 0 };
    }

    // Calculate completed lessons in this course
    const completedInCourse = courseLessonIds.filter(lessonId => 
      completedLessons.includes(lessonId)
    );

    const percentage = Math.round((completedInCourse.length / courseLessonIds.length) * 100);

    return {
      completed: completedInCourse.length,
      total: courseLessonIds.length,
      percentage
    };
  } catch (err) {
    console.error('Error calculating course progress:', err);
    return { completed: 0, total: 0, percentage: 0 };
  }
};

/**
 * Calculate progress for multiple courses
 */
export const calculateAllCoursesProgress = async (courses: Array<{course_id: number, course_title: string}>, userId: string): Promise<{[key: number]: CourseProgress}> => {
  const progressMap: {[key: number]: CourseProgress} = {};
  
  for (const course of courses) {
    const progress = await calculateCourseProgress(course.course_id, course.course_title, userId);
    progressMap[course.course_id] = progress;
  }
  
  return progressMap;
};

/**
 * Get user progress data (completed lessons and courses)
 */
export const getUserProgressData = async (userId: string): Promise<UserProgressData> => {
  try {
    const { data: userProgress, error } = await supabase
      .from('user_progress')
      .select('lessons_completed, courses_completed')
      .eq('user_id', userId)
      .single();

    if (error) {
      console.error('Error fetching user progress data:', error);
      return { completedLessons: [], completedCourses: [] };
    }

    return {
      completedLessons: Array.isArray(userProgress?.lessons_completed) 
        ? userProgress.lessons_completed 
        : [],
      completedCourses: Array.isArray(userProgress?.courses_completed) 
        ? userProgress.courses_completed 
        : []
    };
  } catch (err) {
    console.error('Error in getUserProgressData:', err);
    return { completedLessons: [], completedCourses: [] };
  }
};

/**
 * Debug function to analyze course-lesson relationships
 */
export const debugCourseLessons = async (courseId: number, courseTitle: string) => {
  try {
    console.log(`🎯 === DEBUGGING COURSE ${courseId} (${courseTitle}) ===`);
    
    // Get all lessons for this course
    const courseLessonIds = await getCourseLessons(courseId, courseTitle);
    console.log(`📋 Total lessons in course: ${courseLessonIds.length}`);
    console.log(`📋 Lesson IDs:`, courseLessonIds);
    
    // Get user's completed lessons
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const completedLessons = await getUserCompletedLessons(user.id);
      console.log(`✅ User completed lessons (ALL): ${completedLessons.length}`);
      
      // Check which lessons from this course are completed
      const completedInThisCourse = courseLessonIds.filter(lessonId => 
        completedLessons.includes(lessonId)
      );
      
      console.log(`🎯 Lessons from this course that are completed: ${completedInThisCourse.length}`);
      console.log(`🎯 Completed lesson IDs:`, completedInThisCourse);
      console.log(`🎯 Actual percentage: ${Math.round((completedInThisCourse.length / courseLessonIds.length) * 100)}%`);
    }
    
  } catch (err) {
    console.error('❌ Error debugging course lessons:', err);
  }
};
