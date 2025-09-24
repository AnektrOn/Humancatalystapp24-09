// New Course System Types - Matching the new database structure

export type MasterSchool = 'Ignition' | 'Insight' | 'Transformation' | 'God mode';
export type CourseStatus = 'draft' | 'published' | 'archived' | 'waiting_review';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

// =====================================================
// DATABASE TABLE INTERFACES
// =====================================================

export interface CourseMetadata {
  id: number;
  course_id: number;
  course_title: string;
  school_name: string;
  masterschool: MasterSchool;
  teacher_id?: string;
  difficulty_level: DifficultyLevel;
  topic?: string;
  duration_hours: number;
  xp_threshold: number;
  master_skill_linked?: string;
  stats_linked?: string;
  status: CourseStatus;
  created_at: string;
  updated_at: string;
}

export interface CourseStructure {
  id: number;
  course_id: number;
  chapter_count: number;
  
  // Chapter 1
  chapter_title_1?: string;
  lesson_1_1?: string;
  lesson_1_2?: string;
  lesson_1_3?: string;
  lesson_1_4?: string;
  
  // Chapter 2
  chapter_title_2?: string;
  lesson_2_1?: string;
  lesson_2_2?: string;
  lesson_2_3?: string;
  lesson_2_4?: string;
  
  // Chapter 3
  chapter_title_3?: string;
  lesson_3_1?: string;
  lesson_3_2?: string;
  lesson_3_3?: string;
  lesson_3_4?: string;
  
  // Additional chapters (for flexibility)
  chapter_title_4?: string;
  lesson_4_1?: string;
  lesson_4_2?: string;
  lesson_4_3?: string;
  lesson_4_4?: string;
  
  chapter_title_5?: string;
  lesson_5_1?: string;
  lesson_5_2?: string;
  lesson_5_3?: string;
  lesson_5_4?: string;
  
  created_at: string;
  updated_at: string;
}

export interface CourseDescription {
  id: number;
  course_id: number;
  
  // Chapter 1 Descriptions
  chapter_1_description?: string;
  lesson_1_1_description?: string;
  lesson_1_2_description?: string;
  lesson_1_3_description?: string;
  lesson_1_4_description?: string;
  
  // Chapter 2 Descriptions
  chapter_2_description?: string;
  lesson_2_1_description?: string;
  lesson_2_2_description?: string;
  lesson_2_3_description?: string;
  lesson_2_4_description?: string;
  
  // Chapter 3 Descriptions
  chapter_3_description?: string;
  lesson_3_1_description?: string;
  lesson_3_2_description?: string;
  lesson_3_3_description?: string;
  lesson_3_4_description?: string;
  
  // Additional chapters descriptions
  chapter_4_description?: string;
  lesson_4_1_description?: string;
  lesson_4_2_description?: string;
  lesson_4_3_description?: string;
  lesson_4_4_description?: string;
  
  chapter_5_description?: string;
  lesson_5_1_description?: string;
  lesson_5_2_description?: string;
  lesson_5_3_description?: string;
  lesson_5_4_description?: string;
  
  created_at: string;
  updated_at: string;
}

export interface CourseContent {
  id: number;
  lesson_id: string; // Pattern: courseId-chapterNum-lessonNum
  course_id: number;
  chapter_number: number;
  lesson_number: number;
  lesson_title: string;
  
  // Lesson Content Structure
  the_hook?: string;
  
  // Key Terms (limited to 2)
  key_terms_1?: string;
  key_terms_1_def?: string;
  key_terms_2?: string;
  key_terms_2_def?: string;
  
  // Core Concepts (limited to 2)
  core_concepts_1?: string;
  core_concepts_1_def?: string;
  core_concepts_2?: string;
  core_concepts_2_def?: string;
  
  // Lesson Conclusion
  synthesis?: string;
  connect_to_your_life?: string;
  key_takeaways_1?: string;
  key_takeaways_2?: string;
  
  // Metadata
  attached_to_chapter: number;
  attached_to_course: number;
  
  created_at: string;
  updated_at: string;
}

// =====================================================
// PROGRESS TRACKING INTERFACES
// =====================================================

export interface UserLessonProgress {
  id: number;
  user_id: string;
  lesson_id: string;
  course_id: number;
  chapter_number: number;
  lesson_number: number;
  completed: boolean;
  completed_at?: string;
  time_spent_minutes: number;
  progress_percentage: number;
  created_at: string;
  updated_at: string;
}

export interface UserChapterProgress {
  id: number;
  user_id: string;
  course_id: number;
  chapter_number: number;
  completed: boolean;
  completed_at?: string;
  lessons_completed: number;
  total_lessons: number;
  progress_percentage: number;
  created_at: string;
  updated_at: string;
}

export interface UserCourseProgress {
  id: number;
  user_id: string;
  course_id: number;
  completed: boolean;
  completed_at?: string;
  chapters_completed: number;
  total_chapters: number;
  lessons_completed: number;
  total_lessons: number;
  progress_percentage: number;
  last_accessed_lesson?: string;
  total_time_spent_minutes: number;
  created_at: string;
  updated_at: string;
}

export interface UserBookmark {
  id: number;
  user_id: string;
  lesson_id: string;
  course_id: number;
  bookmark_note?: string;
  created_at: string;
}

// =====================================================
// UI/FRONTEND INTERFACES
// =====================================================

export interface MasterSchoolConfig {
  id: MasterSchool;
  name: string;
  xpRequired: number;
  icon: any; // Lucide React icon
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
  gradient: string;
}

export interface ProcessedChapter {
  number: number;
  title: string;
  description: string;
  lessons: ProcessedLesson[];
  completed: boolean;
  progress_percentage: number;
}

export interface ProcessedLesson {
  id: string; // lesson_id from course_content
  number: number;
  title: string;
  description: string;
  content?: CourseContent;
  completed: boolean;
  progress_percentage: number;
  time_spent_minutes: number;
  bookmarked: boolean;
}

export interface ProcessedCourse {
  metadata: CourseMetadata;
  structure: CourseStructure;
  description: CourseDescription;
  chapters: ProcessedChapter[];
  progress: UserCourseProgress | null;
  total_lessons: number;
  completed_lessons: number;
  overall_progress_percentage: number;
  unlocked: boolean;
  xp_needed: number;
}

// =====================================================
// FILTERING AND SEARCH INTERFACES
// =====================================================

export interface CourseFilters {
  masterschool?: MasterSchool[];
  school_name?: string[];
  difficulty_level?: DifficultyLevel[];
  topic?: string[];
  status?: CourseStatus[];
  completed?: boolean;
  enrolled?: boolean;
  search?: string;
  teacher_id?: string;
  master_skill_linked?: string[];
  stats_linked?: string[];
}

export interface CourseSearchResult {
  courses: ProcessedCourse[];
  total_count: number;
  filtered_count: number;
  available_filters: {
    masterschools: MasterSchool[];
    schools: string[];
    difficulties: DifficultyLevel[];
    topics: string[];
    teachers: { id: string; name: string }[];
    skills: string[];
    stats: string[];
  };
}

// =====================================================
// LESSON EXPERIENCE INTERFACES
// =====================================================

export interface LessonStep {
  id: string;
  type: 'hook' | 'key_terms' | 'core_concepts' | 'synthesis' | 'connect_to_life' | 'takeaways';
  title: string;
  content: string;
  completed: boolean;
}

export interface LessonExperience {
  lesson: ProcessedLesson;
  steps: LessonStep[];
  current_step: number;
  total_steps: number;
  can_proceed: boolean;
  estimated_time_minutes: number;
}

// =====================================================
// MASTERSCHOOL PROGRESSION INTERFACE
// =====================================================

export interface MasterSchoolProgression {
  current_school: MasterSchool;
  current_xp: number;
  schools: {
    school: MasterSchool;
    unlocked: boolean;
    xp_required: number;
    xp_needed: number;
    course_count: number;
    completed_courses: number;
    progress_percentage: number;
  }[];
  next_unlock: {
    school: MasterSchool;
    xp_needed: number;
  } | null;
}
