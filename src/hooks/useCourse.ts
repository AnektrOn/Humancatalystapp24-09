import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { courseService } from '@/services/courseService';
import { 
  Course, 
  CourseWithChapters, 
  CourseProgress, 
  LessonCompletion,
  CourseFilters 
} from '@/types/course';

export const useCourse = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get all courses
  const getCourses = useCallback(async (filters?: CourseFilters) => {
    if (!user) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await courseService.getCourses(filters);
      setCourses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Get courses with progress
  const getCoursesWithProgress = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await courseService.getCoursesWithProgress(user.id);
      setCourses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch courses with progress');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Get single course with chapters
  const getCourseWithChapters = useCallback(async (courseId: number): Promise<CourseWithChapters | null> => {
    if (!user) return null;
    
    try {
      return await courseService.getCourseWithChapters(courseId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch course');
      return null;
    }
  }, [user]);

  // Update lesson completion
  const updateLessonCompletion = useCallback(async (completion: LessonCompletion) => {
    if (!user) return;
    
    try {
      await courseService.updateLessonCompletion(completion, user.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update lesson completion');
    }
  }, [user]);

  // Get course progress
  const getCourseProgress = useCallback(async (courseId: number): Promise<CourseProgress | null> => {
    if (!user) return null;
    
    try {
      return await courseService.getCourseProgress(courseId, user.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch course progress');
      return null;
    }
  }, [user]);

  // Load courses on mount
  useEffect(() => {
    if (user) {
      getCoursesWithProgress();
    }
  }, [user, getCoursesWithProgress]);

  return {
    courses,
    loading,
    error,
    getCourses,
    getCoursesWithProgress,
    getCourseWithChapters,
    updateLessonCompletion,
    getCourseProgress
  };
};

// Hook for single course
export const useSingleCourse = (courseId: number) => {
  const { user } = useAuth();
  const [course, setCourse] = useState<CourseWithChapters | null>(null);
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCourse = useCallback(async () => {
    if (!user || !courseId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const [courseData, progressData] = await Promise.all([
        courseService.getCourseWithChapters(courseId),
        courseService.getCourseProgress(courseId, user.id)
      ]);
      
      setCourse(courseData);
      setProgress(progressData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch course');
    } finally {
      setLoading(false);
    }
  }, [user, courseId]);

  const updateLessonCompletion = useCallback(async (completion: LessonCompletion) => {
    if (!user) return;
    
    try {
      await courseService.updateLessonCompletion(completion, user.id);
      // Reload course data to reflect changes
      await loadCourse();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update lesson completion');
    }
  }, [user, loadCourse]);

  useEffect(() => {
    if (user && courseId) {
      loadCourse();
    }
  }, [user, courseId, loadCourse]);

  return {
    course,
    progress,
    loading,
    error,
    loadCourse,
    updateLessonCompletion
  };
};
