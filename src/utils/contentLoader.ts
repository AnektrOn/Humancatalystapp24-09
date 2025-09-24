import { Lesson, Quiz, Course, Chapter } from '@/types/elearning';

export interface SchoolContent {
  school: string;
  description: string;
  courses: CourseContent[];
}

export interface CourseContent {
  id: string;
  title: string;
  description: string;
  chapters: ChapterContent[];
}

export interface ChapterContent {
  id: string;
  title: string;
  lessons: LessonContent[];
}

export interface LessonContent {
  title: string;
  content: string;
  duration_minutes: number;
  xp_reward: number;
  quiz?: QuizContent;
}

export interface QuizContent {
  title: string;
  description: string;
  questions: Array<{
    question: string;
    options: string[];
    correct_answer: number;
    explanation: string;
  }>;
  passing_score: number;
  xp_reward: number;
  time_limit_minutes: number;
}

export const loadSchoolContent = async (schoolName: string): Promise<SchoolContent> => {
  try {
    const response = await fetch(`/content/${schoolName}-school.json`);
    if (!response.ok) {
      throw new Error(`Failed to load ${schoolName} school content`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error loading ${schoolName} school content:`, error);
    throw error;
  }
};

export const loadAllSchoolContent = async (): Promise<SchoolContent[]> => {
  const schools = ['ignition', 'insight', 'transformation', 'godhood'];
  const contentPromises = schools.map(school => loadSchoolContent(school));
  
  try {
    return await Promise.all(contentPromises);
  } catch (error) {
    console.error('Error loading all school content:', error);
    throw error;
  }
};

export const convertToDatabaseFormat = (schoolContent: SchoolContent) => {
  const courses: Course[] = [];
  const chapters: Chapter[] = [];
  const lessons: Lesson[] = [];
  const quizzes: Quiz[] = [];

  schoolContent.courses.forEach(courseContent => {
    // Create course
    const course: Course = {
      id: courseContent.id,
      title: courseContent.title,
      description: courseContent.description,
      school: schoolContent.school.toLowerCase(),
      duration_hours: 0, // Will be calculated
      difficulty_level: 'beginner',
      xp_reward: 0, // Will be calculated
      completed: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    courses.push(course);

    courseContent.chapters.forEach(chapterContent => {
      // Create chapter
      const chapter: Chapter = {
        id: chapterContent.id,
        title: chapterContent.title,
        course_id: courseContent.id,
        order_index: 0, // Will be set based on position
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      chapters.push(chapter);

      chapterContent.lessons.forEach((lessonContent, lessonIndex) => {
        // Create lesson
        const lesson: Lesson = {
          id: `${chapterContent.id}-l${lessonIndex + 1}`,
          title: lessonContent.title,
          content: lessonContent.content,
          chapter_id: chapterContent.id,
          course_id: courseContent.id,
          order_index: lessonIndex + 1,
          xp_reward: lessonContent.xp_reward,
          completed: false,
          duration_minutes: lessonContent.duration_minutes,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        lessons.push(lesson);

        // Create quiz if present
        if (lessonContent.quiz) {
          const quiz: Quiz = {
            id: `quiz-${lesson.id}`,
            title: lessonContent.quiz.title,
            description: lessonContent.quiz.description,
            lesson_id: lesson.id,
            questions: lessonContent.quiz.questions.map((q, qIndex) => ({
              id: `q${qIndex + 1}`,
              question: q.question,
              options: q.options,
              correct_answer: q.correct_answer,
              explanation: q.explanation
            })),
            passing_score: lessonContent.quiz.passing_score,
            xp_reward: lessonContent.quiz.xp_reward,
            time_limit_minutes: lessonContent.quiz.time_limit_minutes,
            completed: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          quizzes.push(quiz);
        }
      });
    });
  });

  // Calculate course totals
  courses.forEach(course => {
    const courseLessons = lessons.filter(l => l.course_id === course.id);
    const courseQuizzes = quizzes.filter(q => 
      courseLessons.some(l => l.id === q.lesson_id)
    );
    
    course.duration_hours = Math.round(
      courseLessons.reduce((sum, l) => sum + l.duration_minutes, 0) / 60
    );
    course.xp_reward = courseLessons.reduce((sum, l) => sum + l.xp_reward, 0) +
                      courseQuizzes.reduce((sum, q) => sum + q.xp_reward, 0);
  });

  // Set chapter order indices
  chapters.forEach((chapter, index) => {
    chapter.order_index = index + 1;
  });

  return {
    courses,
    chapters,
    lessons,
    quizzes
  };
};

export const importAllContent = async () => {
  try {
    const allSchools = await loadAllSchoolContent();
    const allData = allSchools.map(convertToDatabaseFormat);
    
    // Combine all data
    const combinedData = {
      courses: allData.flatMap(d => d.courses),
      chapters: allData.flatMap(d => d.chapters),
      lessons: allData.flatMap(d => d.lessons),
      quizzes: allData.flatMap(d => d.quizzes)
    };

    return combinedData;
  } catch (error) {
    console.error('Error importing all content:', error);
    throw error;
  }
};

// Helper function to get content summary
export const getContentSummary = (schoolContent: SchoolContent) => {
  const totalCourses = schoolContent.courses.length;
  const totalChapters = schoolContent.courses.reduce((sum, course) => 
    sum + course.chapters.length, 0
  );
  const totalLessons = schoolContent.courses.reduce((sum, course) => 
    sum + course.chapters.reduce((cSum, chapter) => 
      cSum + chapter.lessons.length, 0
    ), 0
  );
  const totalQuizzes = schoolContent.courses.reduce((sum, course) => 
    sum + course.chapters.reduce((cSum, chapter) => 
      cSum + chapter.lessons.filter(l => l.quiz).length, 0
    ), 0
  );

  return {
    school: schoolContent.school,
    description: schoolContent.description,
    totalCourses,
    totalChapters,
    totalLessons,
    totalQuizzes
  };
}; 