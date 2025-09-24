// Updated types for the new course structure with chapters table

export interface Chapter {
  id: number;
  chapter_id: string; // Format: "courseId-chapterNumber" (e.g., "1-1", "1-2")
  course_id: number;
  chapter_number: number;
  chapter_title: string;
  chapter_description?: string;
  created_at: string;
  updated_at: string;
}

export interface CourseContentNew {
  id: number;
  lesson_id: string; // Format: "courseId-chapterNumber-lessonNumber" (e.g., "1-1-1")
  course_id: number;
  chapter_id: string; // References chapters.chapter_id
  lesson_number: number;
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
  created_at: string;
  updated_at: string;
}

export interface ChapterWithLessons extends Chapter {
  lessons: CourseContentNew[];
  completed: boolean;
  progress_percentage: number;
}

export interface ProcessedCourseNew {
  metadata: CourseMetadata;
  chapters: ChapterWithLessons[];
  progress?: UserCourseProgress;
  total_lessons: number;
  completed_lessons: number;
  overall_progress_percentage: number;
  unlocked: boolean;
  xp_needed: number;
}

// Helper functions for ID generation
export const generateChapterId = (courseId: number, chapterNumber: number): string => {
  return `${courseId}-${chapterNumber}`;
};

export const generateLessonId = (courseId: number, chapterNumber: number, lessonNumber: number): string => {
  return `${courseId}-${chapterNumber}-${lessonNumber}`;
};

export const parseChapterId = (chapterId: string): { courseId: number; chapterNumber: number } => {
  const parts = chapterId.split('-');
  return {
    courseId: parseInt(parts[0]),
    chapterNumber: parseInt(parts[1])
  };
};

export const parseLessonId = (lessonId: string): { courseId: number; chapterNumber: number; lessonNumber: number } => {
  const parts = lessonId.split('-');
  return {
    courseId: parseInt(parts[0]),
    chapterNumber: parseInt(parts[1]),
    lessonNumber: parseInt(parts[2])
  };
};

// Re-export existing types
export * from './courseNew';
