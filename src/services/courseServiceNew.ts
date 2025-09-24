import { supabase } from '@/integrations/supabase/client';
import { 
  CourseMetadata, 
  CourseStructure, 
  CourseDescription, 
  CourseContent,
  UserLessonProgress,
  UserChapterProgress,
  UserCourseProgress,
  UserBookmark,
  ProcessedCourse,
  ProcessedChapter,
  ProcessedLesson,
  CourseFilters,
  CourseSearchResult,
  MasterSchool,
  MasterSchoolProgression,
  LessonExperience,
  LessonStep
} from '@/types/courseNew';

// Master School Configuration (matching your existing system)
export const MASTERSCHOOL_CONFIG = {
  'Ignition': {
    id: 'Ignition' as MasterSchool,
    name: 'School of Ignition',
    xpRequired: 0,
    description: 'Begin your journey with foundational knowledge',
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/20',
    gradient: 'from-orange-500 to-red-500'
  },
  'Insight': {
    id: 'Insight' as MasterSchool,
    name: 'School of Insight', 
    xpRequired: 15000,
    description: 'Deepen your understanding with advanced concepts',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20',
    gradient: 'from-blue-500 to-indigo-500'
  },
  'Transformation': {
    id: 'Transformation' as MasterSchool,
    name: 'School of Transformation',
    xpRequired: 30000,
    description: 'Transform your life with master-level content',
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/20',
    gradient: 'from-purple-500 to-pink-500'
  },
  'God mode': {
    id: 'God mode' as MasterSchool,
    name: 'School of Godhood',
    xpRequired: 99999,
    description: 'Achieve ultimate mastery and enlightenment',
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/20',
    gradient: 'from-yellow-500 to-amber-500'
  }
};

export const courseServiceNew = {
  /**
   * Get user's current XP from user_progress table
   */
  async getUserXP(userId: string): Promise<number> {
    try {
      const { data, error } = await supabase
        .from('user_progress')
        .select('total_xp')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching user XP:', error);
        return 0;
      }

      return data?.total_xp || 0;
    } catch (error) {
      console.error('Error in getUserXP:', error);
      return 0;
    }
  },

  /**
   * Get masterschool progression for user
   */
  async getMasterSchoolProgression(userId: string): Promise<MasterSchoolProgression> {
    try {
      const currentXP = await this.getUserXP(userId);
      
      // Determine current school based on XP
      let currentSchool: MasterSchool = 'Ignition';
      if (currentXP >= 99999) currentSchool = 'God mode';
      else if (currentXP >= 30000) currentSchool = 'Transformation';
      else if (currentXP >= 15000) currentSchool = 'Insight';

      // Get course counts for each school
      const { data: courseCounts, error } = await supabase
        .from('courses_metadata')
        .select('masterschool, course_id')
        .eq('status', 'published');

      if (error) throw error;

      const schoolCounts = courseCounts?.reduce((acc, course) => {
        acc[course.masterschool] = (acc[course.masterschool] || 0) + 1;
        return acc;
      }, {} as Record<MasterSchool, number>) || {};

      // Build progression data
      const schools = Object.entries(MASTERSCHOOL_CONFIG).map(([key, config]) => {
        const school = key as MasterSchool;
        const unlocked = currentXP >= config.xpRequired;
        const xpNeeded = Math.max(0, config.xpRequired - currentXP);
        
        return {
          school,
          unlocked,
          xp_required: config.xpRequired,
          xp_needed: xpNeeded,
          course_count: schoolCounts[school] || 0,
          completed_courses: 0, // TODO: Calculate from user progress
          progress_percentage: unlocked ? 100 : Math.min(100, (currentXP / config.xpRequired) * 100)
        };
      });

      // Find next unlock
      const nextUnlock = schools.find(s => !s.unlocked && s.xp_needed > 0);

      return {
        current_school: currentSchool,
        current_xp: currentXP,
        schools,
        next_unlock: nextUnlock ? {
          school: nextUnlock.school,
          xp_needed: nextUnlock.xp_needed
        } : null
      };
    } catch (error) {
      console.error('Error in getMasterSchoolProgression:', error);
      throw error;
    }
  },

  /**
   * Get courses with filtering and user progress
   */
  async getCourses(userId: string, filters?: CourseFilters): Promise<CourseSearchResult> {
    try {
      const userXP = await this.getUserXP(userId);
      
      // Build query for course metadata - NO JOINs, just get the main table
      let query = supabase
        .from('courses_metadata')
        .select('*')
        .eq('status', 'published');

      // Apply filters
      if (filters?.masterschool?.length) {
        query = query.in('masterschool', filters.masterschool);
      }
      if (filters?.school_name?.length) {
        query = query.in('school_name', filters.school_name);
      }
      if (filters?.difficulty_level?.length) {
        query = query.in('difficulty_level', filters.difficulty_level);
      }
      if (filters?.topic?.length) {
        query = query.in('topic', filters.topic);
      }
      if (filters?.search) {
        query = query.or(`course_title.ilike.%${filters.search}%,topic.ilike.%${filters.search}%`);
      }

      const { data: coursesData, error } = await query;
      if (error) {
        console.error('Error fetching courses_metadata:', error);
        throw error;
      }
      
      console.log(`Found ${coursesData?.length || 0} published courses`);
      
      // If no published courses found, try to get any courses (for debugging)
      if (!coursesData || coursesData.length === 0) {
        console.log('No published courses found, checking for any courses...');
        const { data: anyCourses, error: anyError } = await supabase
          .from('courses_metadata')
          .select('*');
        
        if (!anyError && anyCourses && anyCourses.length > 0) {
          console.log(`Found ${anyCourses.length} total courses (not all published)`);
          console.log('Course statuses:', anyCourses.map(c => ({ id: c.course_id, status: c.status })));
        } else {
          console.log('No courses found in courses_metadata table');
        }
      }

      // Get user progress for all courses (make it optional)
      let userProgress = null;
      try {
        const { data: progressData, error: progressError } = await supabase
          .from('user_course_progress')
          .select('*')
          .eq('user_id', userId);

        if (!progressError && progressData) {
          userProgress = progressData;
        }
      } catch (progressError) {
        // user_course_progress table might not exist - that's okay
        console.log('Course progress table not available:', progressError);
      }

      // Process courses
      const processedCourses: ProcessedCourse[] = [];
      
      for (const courseData of coursesData || []) {
        const progress = userProgress?.find(p => p.course_id === courseData.course_id) || null;
        const unlocked = userXP >= courseData.xp_threshold;
        const xpNeeded = Math.max(0, courseData.xp_threshold - userXP);

        // Get course structure and description separately (no JOINs)
        const { data: courseStructure, error: structureError } = await supabase
          .from('course_structure')
          .select('*')
          .eq('course_id', courseData.course_id);

        // Create a default structure if none exists
        let structure;
        if (structureError || !courseStructure || courseStructure.length === 0) {
          console.warn(`No structure found for course ${courseData.course_id}, using default structure`);
          // Create a minimal default structure
          structure = {
            course_id: courseData.course_id,
            chapter_count: 1,
            chapter_title_1: 'Introduction',
            lesson_1_1: 'Getting Started',
            lesson_1_2: null,
            lesson_1_3: null,
            lesson_1_4: null
          };
        } else {
          // Use the first structure record (in case there are multiple)
          structure = courseStructure[0];
        }
        
        console.log(`Processing course ${courseData.course_id}: ${courseData.course_title}`);

        // Get course description if it exists (make it optional)
        let courseDescription = null;
        try {
          const { data: descData, error: descError } = await supabase
            .from('course_description')
            .select('*')
            .eq('course_id', courseData.course_id)
            .single();
          
          if (!descError && descData) {
            courseDescription = descData;
          }
        } catch (descError) {
          // course_description table might not exist or be empty - that's okay
          console.log(`No description found for course ${courseData.course_id}:`, descError);
        }

        // Process chapters and lessons using the actual denormalized structure
        console.log(`Processing chapters for course ${courseData.course_id}...`);
        const chapters = await this.processChaptersWithRealStructure(courseData, structure, courseDescription, userId);
        console.log(`Generated ${chapters.length} chapters for course ${courseData.course_id}`);
        
        const processedCourse: ProcessedCourse = {
          metadata: courseData,
          structure: structure,
          description: courseDescription || {},
          chapters,
          progress,
          total_lessons: chapters.reduce((sum, ch) => sum + ch.lessons.length, 0),
          completed_lessons: chapters.reduce((sum, ch) => sum + ch.lessons.filter(l => l.completed).length, 0),
          overall_progress_percentage: progress?.progress_percentage || 0,
          unlocked,
          xp_needed: xpNeeded
        };

        processedCourses.push(processedCourse);
      }

      // Apply additional filters
      let filteredCourses = processedCourses;
      
      if (filters?.completed !== undefined) {
        filteredCourses = filteredCourses.filter(c => 
          filters.completed ? c.progress?.completed : !c.progress?.completed
        );
      }

      return {
        courses: filteredCourses,
        total_count: processedCourses.length,
        filtered_count: filteredCourses.length,
        available_filters: {
          masterschools: [...new Set(coursesData?.map(c => c.masterschool) || [])],
          schools: [...new Set(coursesData?.map(c => c.school_name) || [])],
          difficulties: [...new Set(coursesData?.map(c => c.difficulty_level) || [])],
          topics: [...new Set(coursesData?.map(c => c.topic).filter(Boolean) || [])],
          teachers: [], // TODO: Get teacher names
          skills: [...new Set(coursesData?.map(c => c.master_skill_linked).filter(Boolean) || [])],
          stats: [...new Set(coursesData?.map(c => c.stats_linked).filter(Boolean) || [])]
        }
      };
    } catch (error) {
      console.error('Error in getCourses:', error);
      throw error;
    }
  },

  /**
   * Process chapters using the REAL denormalized structure
   * This works with your actual database design by matching lesson titles
   */
  async processChaptersWithRealStructure(
    courseData: any, 
    structure: any, 
    description: any, 
    userId: string
  ): Promise<ProcessedChapter[]> {
    try {
      console.log(`Starting processChaptersWithRealStructure for course ${courseData.course_id}`);
      console.log('Structure:', structure);
      console.log('Description:', description);
      
      const chapters: ProcessedChapter[] = [];

      // Get lesson content and progress for this course using chapter-based structure
      console.log(`Fetching lesson content for course ${courseData.course_id}...`);
      
      // Get lesson content directly using the course title from courseData
      // This matches the approach you want - using attached_to_course (course title) to match
      const { data: contentData, error: contentError } = await supabase
        .from('course_content')
        .select('*')
        .eq('attached_to_course', courseData.course_title)
        .order('lesson_id');
      
      let lessonContent = [];
      if (!contentError) {
        lessonContent = contentData || [];
      } else {
        console.warn('Error fetching lesson content:', contentError);
      }

      
      console.log(`Found ${lessonContent?.length || 0} lessons for course ${courseData.course_id}`);
      console.log('Available lesson titles in course_content:', lessonContent?.map(l => l.lesson_title));

      // Get lesson progress if the table exists (make it optional)
      let lessonProgress = null;
      try {
        const { data: progressData, error: progressError } = await supabase
          .from('user_lesson_progress')
          .select('*')
          .eq('user_id', userId);

        if (!progressError && progressData) {
          lessonProgress = progressData;
        }
      } catch (progressError) {
        // user_lesson_progress table might not exist - that's okay
        console.log(`Progress table not available for course ${courseData.course_id}:`, progressError);
      }

      // Get bookmarks if the table exists (make it optional)
      let bookmarkedLessons = new Set<string>();
      try {
        const { data: bookmarks, error: bookmarkError } = await supabase
          .from('user_lesson_bookmarks')
          .select('lesson_id')
          .eq('user_id', userId);

        if (!bookmarkError && bookmarks) {
          bookmarkedLessons = new Set(bookmarks.map(b => b.lesson_id));
        }
      } catch (bookmarkError) {
        // user_lesson_bookmarks table doesn't exist - that's okay
        console.log(`Bookmarks table not available for course ${courseData.course_id}:`, bookmarkError);
      }

      // Process chapters using the attached_to_chapter text matching approach
      console.log(`Processing ${structure.chapter_count} chapters...`);
      for (let chapterNum = 1; chapterNum <= structure.chapter_count; chapterNum++) {
        const chapterTitle = structure[`chapter_title_${chapterNum}`];
        console.log(`Chapter ${chapterNum}: ${chapterTitle}`);
        
        if (!chapterTitle) {
          console.log(`Skipping chapter ${chapterNum} - no title`);
          continue;
        }

        // Find all lessons that belong to this chapter using attached_to_chapter
        const chapterLessons = lessonContent?.filter(lesson => 
          lesson.attached_to_chapter === chapterTitle
        ) || [];
        
        console.log(`Found ${chapterLessons.length} lessons for chapter "${chapterTitle}"`);
        
        // Process lessons for this chapter
        const processedLessons: ProcessedLesson[] = [];
        chapterLessons.forEach((lesson, index) => {
          console.log(`Processing lesson: "${lesson.lesson_title}"`);
          
          // Get progress and bookmark status for this lesson
          const progress = lessonProgress?.find(p => p.lesson_id === lesson.lesson_id);
          const isBookmarked = bookmarkedLessons.has(lesson.lesson_id);

          // Create the processed lesson using the actual lesson data
          processedLessons.push({
            id: lesson.lesson_id,
            title: lesson.lesson_title,
            description: lesson.the_hook || lesson.lesson_content || 'No description available',
            completed: progress?.completed || false,
            progress: progress?.progress_percentage || 0,
            xp: progress?.xp_earned || 0,
            bookmarked: isBookmarked,
            estimatedTime: 5, // Default 5 minutes
            chapterNumber: chapterNum,
            lessonNumber: index + 1
          });
        });

        if (processedLessons.length === 0) continue;

        // Calculate chapter progress
        const completedLessons = processedLessons.filter(lesson => lesson.completed).length;
        const chapterProgress = processedLessons.length > 0 ? (completedLessons / processedLessons.length) * 100 : 0;
        const chapterXP = processedLessons.reduce((total, lesson) => total + lesson.xp, 0);

        chapters.push({
          id: `ch${chapterNum}`,
          title: chapterTitle,
          description: description?.[`chapter_${chapterNum}_description`] || `Chapter ${chapterNum} content`,
          lessons: processedLessons,
          progress: chapterProgress,
          xp: chapterXP,
          completed: chapterProgress === 100,
          chapterNumber: chapterNum
        });
      }

      return chapters;
    } catch (error) {
      console.error('Error processing chapters with real structure:', error);
      throw error;
    }
  },

  /**
   * Get single course with full details
   */
  async getCourse(courseId: number, userId: string): Promise<ProcessedCourse | null> {
    try {
      const { data: courseData, error } = await supabase
        .from('courses_metadata')
        .select('*')
        .eq('course_id', courseId)
        .eq('status', 'published')
        .single();

      if (error) throw error;
      if (!courseData) return null;

      const userXP = await this.getUserXP(userId);
      const unlocked = userXP >= courseData.xp_threshold;
      const xpNeeded = Math.max(0, courseData.xp_threshold - userXP);

      // Get course structure and description separately (no JOINs)
      const { data: courseStructure, error: structureError } = await supabase
        .from('course_structure')
        .select('*')
        .eq('course_id', courseId)
        .single();

      if (structureError) {
        console.error('Error fetching course structure:', structureError);
        return null;
      }

      // Get course description if it exists
      let courseDescription = null;
      try {
        const { data: descData, error: descError } = await supabase
          .from('course_description')
          .select('*')
          .eq('course_id', courseId)
          .single();
        
        if (!descError && descData) {
          courseDescription = descData;
        }
      } catch (descError) {
        // course_description table might not exist or be empty - that's okay
        console.log(`No description found for course ${courseId}:`, descError);
      }

      // Get user progress if the table exists
      let progress = null;
      try {
        const { data: progressData, error: progressError } = await supabase
          .from('user_course_progress')
          .select('*')
          .eq('user_id', userId)
          .eq('course_id', courseId)
          .single();

        if (!progressError && progressData) {
          progress = progressData;
        }
      } catch (progressError) {
        // user_course_progress table might not exist - that's okay
        console.log('Course progress table not available:', progressError);
      }

      const chapters = await this.processChaptersWithRealStructure(courseData, courseStructure, courseDescription, userId);

      return {
        metadata: courseData,
        structure: courseStructure,
        description: courseDescription || {},
        chapters,
        progress,
        total_lessons: chapters.reduce((sum, ch) => sum + ch.lessons.length, 0),
        completed_lessons: chapters.reduce((sum, ch) => sum + ch.lessons.filter(l => l.completed).length, 0),
        overall_progress_percentage: progress?.progress_percentage || 0,
        unlocked,
        xp_needed: xpNeeded
      };
    } catch (error) {
      console.error('Error in getCourse:', error);
      throw error;
    }
  },

  /**
   * Create lesson experience for step-by-step learning
   */
  createLessonExperience(lesson: ProcessedLesson): LessonExperience {
    const steps: LessonStep[] = [];
    const content = lesson.content;

    if (!content) {
      return {
        lesson,
        steps: [],
        current_step: 0,
        total_steps: 0,
        can_proceed: false,
        estimated_time_minutes: 30
      };
    }

    // Build steps from content
    if (content.the_hook) {
      steps.push({
        id: 'hook',
        type: 'hook',
        title: 'The Hook',
        content: content.the_hook,
        completed: false
      });
    }

    if (content.key_terms_1) {
      steps.push({
        id: 'key_terms',
        type: 'key_terms',
        title: 'Key Terms',
        content: `**${content.key_terms_1}**: ${content.key_terms_1_def || ''}${content.key_terms_2 ? `\n\n**${content.key_terms_2}**: ${content.key_terms_2_def || ''}` : ''}`,
        completed: false
      });
    }

    if (content.core_concepts_1) {
      steps.push({
        id: 'core_concepts',
        type: 'core_concepts',
        title: 'Core Concepts',
        content: `**${content.core_concepts_1}**: ${content.core_concepts_1_def || ''}${content.core_concepts_2 ? `\n\n**${content.core_concepts_2}**: ${content.core_concepts_2_def || ''}` : ''}`,
        completed: false
      });
    }

    if (content.synthesis) {
      steps.push({
        id: 'synthesis',
        type: 'synthesis',
        title: 'Synthesis',
        content: content.synthesis,
        completed: false
      });
    }

    if (content.connect_to_your_life) {
      steps.push({
        id: 'connect_to_life',
        type: 'connect_to_life',
        title: 'Connect to Your Life',
        content: content.connect_to_your_life,
        completed: false
      });
    }

    if (content.key_takeaways_1) {
      steps.push({
        id: 'takeaways',
        type: 'takeaways',
        title: 'Key Takeaways',
        content: `${content.key_takeaways_1}${content.key_takeaways_2 ? `\n\n${content.key_takeaways_2}` : ''}`,
        completed: false
      });
    }

    return {
      lesson,
      steps,
      current_step: 0,
      total_steps: steps.length,
      can_proceed: steps.length > 0,
      estimated_time_minutes: Math.max(5, steps.length * 5) // 5 minutes per step minimum
    };
  },

  /**
   * Get lesson content by lesson ID
   */
  async getLessonContent(lessonId: string): Promise<CourseContent | null> {
    try {
      console.log(`Fetching lesson content for lesson_id: ${lessonId}`);
      
      // First try to find by lesson_id directly
      let { data, error } = await supabase
        .from('course_content')
        .select('*')
        .eq('lesson_id', lessonId)
        .single();

      // If not found and lessonId is numeric, try to find by id field
      if (error && error.code === 'PGRST116' && /^\d+$/.test(lessonId)) {
        console.log(`Lesson_id ${lessonId} not found, trying to find by id field...`);
        const numericId = parseInt(lessonId);
        const { data: dataById, error: errorById } = await supabase
          .from('course_content')
          .select('*')
          .eq('id', numericId)
          .single();
        
        if (!errorById && dataById) {
          data = dataById;
          error = null;
          console.log(`Found lesson by id field: ${data.lesson_title}`);
        }
      }

      if (error) {
        console.error('Error fetching lesson content:', error);
        if (error.code === 'PGRST116') {
          // No rows returned
          console.log(`No lesson found with lesson_id: ${lessonId}`);
          return null;
        }
        throw error;
      }

      console.log('Found lesson content:', data?.lesson_title);
      return data;
    } catch (error) {
      console.error('Error in getLessonContent:', error);
      throw error;
    }
  },

  /**
   * Update lesson progress
   */
  async updateLessonProgress(
    userId: string, 
    lessonId: string, 
    courseId: number, 
    chapterNumber: number, 
    lessonNumber: number,
    completed: boolean = false,
    progressPercentage: number = 0,
    timeSpentMinutes: number = 0
  ): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_lesson_progress')
        .upsert({
          user_id: userId,
          lesson_id: lessonId,
          course_id: courseId,
          chapter_number: chapterNumber,
          lesson_number: lessonNumber,
          completed,
          progress_percentage: progressPercentage,
          time_spent_minutes: timeSpentMinutes,
          completed_at: completed ? new Date().toISOString() : null
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error in updateLessonProgress:', error);
      throw error;
    }
  },

  /**
   * Toggle bookmark for lesson
   */
  async toggleBookmark(userId: string, lessonId: string, courseId: number, note?: string): Promise<boolean> {
    try {
      // Check if bookmark exists
      const { data: existing, error: checkError } = await supabase
        .from('user_lesson_bookmarks')
        .select('id')
        .eq('user_id', userId)
        .eq('lesson_id', lessonId)
        .single();

      if (checkError && checkError.code !== 'PGRST116') throw checkError;

      if (existing) {
        // Remove bookmark
        const { error: deleteError } = await supabase
          .from('user_lesson_bookmarks')
          .delete()
          .eq('id', existing.id);

        if (deleteError) throw deleteError;
        return false;
      } else {
        // Add bookmark
        const { error: insertError } = await supabase
          .from('user_lesson_bookmarks')
          .insert({
            user_id: userId,
            lesson_id: lessonId,
            course_id: courseId,
            bookmark_note: note
          });

        if (insertError) throw insertError;
        return true;
      }
    } catch (error) {
      console.error('Error in toggleBookmark:', error);
      throw error;
    }
  }
};
