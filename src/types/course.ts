// Course Types
export interface Course {
  id: number;
  course_id: number;
  title: string;
  school_name: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface Chapter {
  id: number;
  course_id: number;
  chapter_number: number;
  title: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface Lesson {
  id: number;
  chapter_id: number;
  lesson_number: number;
  title: string;
  description?: string;
  content?: string;
  duration_minutes: number;
  created_at: string;
  updated_at: string;
}

export interface UserCourseProgress {
  id: number;
  user_id: string;
  course_id: number;
  chapter_id: number;
  lesson_id: number;
  completed: boolean;
  completed_at?: string;
  progress_percentage: number;
  time_spent_minutes: number;
  created_at: string;
  updated_at: string;
}

// Extended types for UI
export interface CourseWithChapters extends Course {
  chapters: ChapterWithLessons[];
  total_lessons: number;
  completed_lessons: number;
  progress_percentage: number;
}

export interface ChapterWithLessons extends Chapter {
  lessons: Lesson[];
  completed_lessons: number;
  progress_percentage: number;
}

export interface LessonWithProgress extends Lesson {
  completed: boolean;
  progress_percentage: number;
  time_spent_minutes: number;
}

// Course data structure for the JSON
export interface CourseData {
  courses: {
    courseId: number;
    courseTitle: string;
    schoolName: string;
    chapterCount: number;
    chapters: {
      chapterTitle: string;
      description: string;
      lessons: {
        lessonTitle: string;
        description: string;
      }[];
    }[];
  }[];
}

// Course service types
export interface CourseFilters {
  school_name?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface CourseProgress {
  course_id: number;
  total_lessons: number;
  completed_lessons: number;
  progress_percentage: number;
  last_accessed?: string;
}

// Course completion types
export interface LessonCompletion {
  lesson_id: number;
  completed: boolean;
  progress_percentage: number;
  time_spent_minutes: number;
}

export interface ChapterCompletion {
  chapter_id: number;
  completed: boolean;
  progress_percentage: number;
  lessons_completed: number;
  total_lessons: number;
}
