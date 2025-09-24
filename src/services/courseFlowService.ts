import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

// Type definitions for the course flow system
export interface CourseMetadata {
  course_id: number;
  course_title: string;
  course_description: string | null;
  school_name: string;
  masterschool: string;
  difficulty_level: string | null;
  topic: string | null;
  duration_hours: number | null;
  xp_threshold: number | null;
  status: string | null;
  created_at: string | null;
  chapter_count?: number;
  total_lessons?: number;
}

export interface CourseChapter {
  course_id: number;
  course_title: string;
  chapter_id: string;
  chapter_title: string;
  chapter_order: number;
  lesson_count: number;
  lesson_titles: string;
}

export interface CourseLesson {
  lesson_id: string;
  lesson_title: string;
  lesson_content: string | null;
  attached_to_chapter: string;
  chapter_id: string;
  course_id: number;
  course_title: string;
  school_name: string;
  masterschool: string;
  difficulty_level: string | null;
  chapter_title: string;
  chapter_order: number;
}

export interface CourseProgress {
  course_id: number;
  course_title: string;
  total_chapters: number;
  total_lessons: number;
  completed_lessons: number;
  progress_percentage: number;
}

export interface CourseSearchResult extends CourseMetadata {
  relevance_score: number;
}

export interface CourseFilters {
  masterschool?: string[];
  difficulty_level?: string[];
  topic?: string[];
  search?: string;
  xp_threshold_max?: number;
}

class CourseFlowService {
  /**
   * Get all courses with counts (chapters and lessons)
   */
  async getCourses(filters?: CourseFilters): Promise<CourseMetadata[]> {
    try {
      if (filters?.search) {
        return this.searchCourses(filters.search);
      }

      const { data, error } = await supabase.rpc('get_courses_with_counts');
      
      if (error) throw error;
      
      let filteredData = data || [];

      // Apply filters
      if (filters?.masterschool?.length) {
        filteredData = filteredData.filter(course => 
          filters.masterschool!.includes(course.masterschool)
        );
      }

      if (filters?.difficulty_level?.length) {
        filteredData = filteredData.filter(course => 
          course.difficulty_level && filters.difficulty_level!.includes(course.difficulty_level)
        );
      }

      if (filters?.topic?.length) {
        filteredData = filteredData.filter(course => 
          course.topic && filters.topic!.includes(course.topic)
        );
      }

      if (filters?.xp_threshold_max !== undefined) {
        filteredData = filteredData.filter(course => 
          (course.xp_threshold || 0) <= filters.xp_threshold_max!
        );
      }

      return filteredData;
    } catch (error) {
      console.error('Error fetching courses:', error);
      throw error;
    }
  }

  /**
   * Get a specific course by ID
   */
  async getCourseById(courseId: number): Promise<CourseMetadata | null> {
    try {
      const { data, error } = await supabase
        .from('courses_metadata')
        .select('*')
        .eq('course_id', courseId)
        .single();

      if (error) throw error;
      
      return data;
    } catch (error) {
      console.error('Error fetching course:', error);
      throw error;
    }
  }

  /**
   * Get chapters for a specific course
   */
  async getChaptersForCourse(courseId: number): Promise<CourseChapter[]> {
    try {
      const { data, error } = await supabase.rpc('get_chapters_for_course', {
        course_id_param: courseId
      });

      if (error) throw error;
      
      return data || [];
    } catch (error) {
      console.error('Error fetching chapters:', error);
      throw error;
    }
  }

  /**
   * Get lessons for a specific chapter
   */
  async getLessonsForChapter(chapterId: string): Promise<CourseLesson[]> {
    try {
      const { data, error } = await supabase.rpc('get_lessons_for_chapter', {
        chapter_id_param: chapterId
      });

      if (error) throw error;
      
      return data || [];
    } catch (error) {
      console.error('Error fetching lessons:', error);
      throw error;
    }
  }

  /**
   * Get a specific lesson by ID
   */
  async getLessonById(lessonId: string): Promise<CourseLesson | null> {
    try {
      const { data, error } = await supabase
        .from('course_content')
        .select('*')
        .eq('lesson_id', lessonId)
        .single();

      if (error) throw error;
      
      return data;
    } catch (error) {
      console.error('Error fetching lesson:', error);
      throw error;
    }
  }

  /**
   * Search courses by term
   */
  async searchCourses(searchTerm: string): Promise<CourseSearchResult[]> {
    try {
      const { data, error } = await supabase.rpc('search_courses', {
        search_term_param: searchTerm
      });

      if (error) throw error;
      
      return data || [];
    } catch (error) {
      console.error('Error searching courses:', error);
      throw error;
    }
  }

  /**
   * Get user's progress for a specific course
   */
  async getCourseProgress(userId: string, courseId: number): Promise<CourseProgress | null> {
    try {
      const { data, error } = await supabase.rpc('get_course_progress', {
        user_id_param: userId,
        course_id_param: courseId
      });

      if (error) throw error;
      
      return data?.[0] || null;
    } catch (error) {
      console.error('Error fetching course progress:', error);
      throw error;
    }
  }

  /**
   * Mark a lesson as completed for a user
   */
  async markLessonComplete(userId: string, lessonId: string, courseId: number): Promise<void> {
    try {
      // Check if user_lesson_progress table exists and create progress entry
      const { error } = await supabase
        .from('user_lesson_progress')
        .upsert({
          user_id: userId,
          lesson_id: lessonId,
          course_id: courseId,
          completed: true,
          completed_at: new Date().toISOString(),
          progress_percentage: 100
        });

      if (error) {
        console.warn('user_lesson_progress table may not exist:', error.message);
        
        // Fallback to user_progress table if available
        const { data: existingProgress } = await supabase
          .from('user_progress')
          .select('*')
          .eq('user_id', userId)
          .single();

        if (existingProgress) {
          const completedLessons = existingProgress.lessons_completed || [];
          if (!completedLessons.includes(lessonId)) {
            completedLessons.push(lessonId);
            
            await supabase
              .from('user_progress')
              .update({ 
                lessons_completed: completedLessons,
                last_activity_date: new Date().toISOString()
              })
              .eq('user_id', userId);
          }
        } else {
          // Create new progress entry
          await supabase
            .from('user_progress')
            .insert({
              user_id: userId,
              lessons_completed: [lessonId],
              last_activity_date: new Date().toISOString()
            });
        }
      }
    } catch (error) {
      console.error('Error marking lesson complete:', error);
      throw error;
    }
  }

  /**
   * Get user's completed lessons
   */
  async getUserCompletedLessons(userId: string): Promise<string[]> {
    try {
      // Try user_lesson_progress table first
      const { data: lessonProgress, error: lessonError } = await supabase
        .from('user_lesson_progress')
        .select('lesson_id')
        .eq('user_id', userId)
        .eq('completed', true);

      if (!lessonError && lessonProgress) {
        return lessonProgress.map(p => p.lesson_id);
      }

      // Fallback to user_progress table
      const { data: userProgress, error: progressError } = await supabase
        .from('user_progress')
        .select('lessons_completed')
        .eq('user_id', userId)
        .single();

      if (progressError || !userProgress) {
        return [];
      }

      return userProgress.lessons_completed || [];
    } catch (error) {
      console.error('Error fetching completed lessons:', error);
      return [];
    }
  }

  /**
   * Get all available masterschools
   */
  async getMasterschools(): Promise<string[]> {
    try {
      const { data, error } = await supabase
        .from('courses_metadata')
        .select('masterschool')
        .eq('status', 'published');

      if (error) throw error;

      const masterschools = [...new Set(data.map(course => course.masterschool))];
      return masterschools.sort();
    } catch (error) {
      console.error('Error fetching masterschools:', error);
      throw error;
    }
  }

  /**
   * Get all available topics
   */
  async getTopics(): Promise<string[]> {
    try {
      const { data, error } = await supabase
        .from('courses_metadata')
        .select('topic')
        .eq('status', 'published')
        .not('topic', 'is', null);

      if (error) throw error;

      const topics = [...new Set(data.map(course => course.topic).filter(Boolean))];
      return topics.sort();
    } catch (error) {
      console.error('Error fetching topics:', error);
      throw error;
    }
  }

  /**
   * Get all available difficulty levels
   */
  async getDifficultyLevels(): Promise<string[]> {
    try {
      const { data, error } = await supabase
        .from('courses_metadata')
        .select('difficulty_level')
        .eq('status', 'published')
        .not('difficulty_level', 'is', null);

      if (error) throw error;

      const levels = [...new Set(data.map(course => course.difficulty_level).filter(Boolean))];
      return levels.sort();
    } catch (error) {
      console.error('Error fetching difficulty levels:', error);
      throw error;
    }
  }
}

export const courseFlowService = new CourseFlowService();
