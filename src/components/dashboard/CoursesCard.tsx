import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { BookOpen, CheckCircle, Circle, PlayCircle, Clock } from 'lucide-react';

interface CourseData {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  duration_hours: number;
  xp_reward: number;
  is_published: boolean;
  order_index: number;
  completed: boolean;
  progress_percentage: number;
  chapters_count: number;
  lessons_count: number;
  completed_chapters: number;
  completed_lessons: number;
}

interface CoursesCardData {
  total_courses: number;
  enrolled_courses: number;
  completed_courses: number;
  in_progress_courses: number;
  current_course: CourseData | null;
  recent_courses: CourseData[];
  total_xp_earned: number;
}

export const CoursesCard: React.FC = () => {
  const [data, setData] = useState<CoursesCardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCoursesData();
  }, []);

  const fetchCoursesData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        console.error('User error:', userError);
        setError('User not authenticated');
        return;
      }

      // Get user progress data
      const { data: progressData, error: progressError } = await supabase
        .from('user_progress')
        .select('courses_enrolled, courses_completed, chapters_completed, lessons_completed, current_course_id')
        .eq('user_id', user.id)
        .single();

      if (progressError) {
        console.error('Progress fetch error:', progressError);
        setError('Failed to load progress data');
        return;
      }

      // Use type assertion to handle missing columns in TypeScript types
      const progress = progressData as any;

      // Get all published courses
      const { data: coursesData, error: coursesError } = await supabase
        .from('courses')
        .select(`
          id,
          title,
          description,
          difficulty,
          duration_hours,
          xp_reward,
          is_published,
          order_index,
          completed
        `)
        .eq('is_published', true)
        .order('order_index', { ascending: true });

      if (coursesError) {
        console.error('Courses fetch error:', coursesError);
        setError('Failed to load courses data');
        return;
      }

      // Get chapters and lessons counts for each course
      const coursesWithDetails = await Promise.all(
        coursesData.map(async (course) => {
          // Get chapters count
          const { count: chaptersCount } = await supabase
            .from('chapters')
            .select('*', { count: 'exact', head: true })
            .eq('course_id', course.id);

          // Get lessons count
          const { count: lessonsCount } = await supabase
            .from('lessons')
            .select('*', { count: 'exact', head: true })
            .eq('course_id', course.id);

          // Calculate completion status
          const isEnrolled = progress?.courses_enrolled?.includes(course.id) || false;
          const isCompleted = progress?.courses_completed?.includes(course.id) || false;
          
          // Calculate progress percentage
          let progressPercentage = 0;
          let completedChapters = 0;
          let completedLessons = 0;

          if (isEnrolled || isCompleted) {
            // Get completed chapters for this course
            const { data: courseChapters } = await supabase
              .from('chapters')
              .select('id')
              .eq('course_id', course.id);

            if (courseChapters) {
              completedChapters = courseChapters.filter(chapter => 
                progress?.chapters_completed?.includes(chapter.id)
              ).length;
            }

            // Get completed lessons for this course
            const { data: courseLessons } = await supabase
              .from('lessons')
              .select('id')
              .eq('course_id', course.id);

            if (courseLessons) {
              completedLessons = courseLessons.filter(lesson => 
                progress?.lessons_completed?.includes(lesson.id)
              ).length;
            }

            // Calculate progress percentage
            if (lessonsCount && lessonsCount > 0) {
              progressPercentage = Math.round((completedLessons / lessonsCount) * 100);
            }
          }

          return {
            ...course,
            progress_percentage: progressPercentage,
            chapters_count: chaptersCount || 0,
            lessons_count: lessonsCount || 0,
            completed_chapters: completedChapters,
            completed_lessons: completedLessons,
            is_enrolled: isEnrolled,
            is_completed: isCompleted
          };
        })
      );

      // Calculate summary data
      const enrolledCourses = coursesWithDetails.filter(c => c.is_enrolled || c.is_completed);
      const completedCourses = coursesWithDetails.filter(c => c.is_completed);
      const inProgressCourses = enrolledCourses.filter(c => !c.is_completed);
      const currentCourse = inProgressCourses.length > 0 ? inProgressCourses[0] : null;

      // Calculate total XP earned from completed courses
      const totalXpEarned = completedCourses.reduce((sum, course) => sum + (course.xp_reward || 0), 0);

      const coursesCardData: CoursesCardData = {
        total_courses: coursesData.length,
        enrolled_courses: enrolledCourses.length,
        completed_courses: completedCourses.length,
        in_progress_courses: inProgressCourses.length,
        current_course: currentCourse,
        recent_courses: enrolledCourses.slice(0, 3), // Show up to 3 recent courses
        total_xp_earned: totalXpEarned
      };

      setData(coursesCardData);
    } catch (err) {
      console.error('Error in fetchCoursesData:', err);
      setError('Failed to load courses data');
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty?.toLowerCase()) {
      case 'beginner': return 'text-green-600 bg-green-100';
      case 'intermediate': return 'text-yellow-600 bg-yellow-100';
      case 'advanced': return 'text-red-600 bg-red-100';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 50) return 'text-yellow-600';
    return 'text-blue-600';
  };

  if (loading) {
    return (
      <div className="bg-white/80 rounded-2xl p-6 border border-[#efe8d6] shadow-xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-6 h-6 bg-blue-500 rounded-full animate-pulse"></div>
          <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-4 bg-gray-200 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white/80 rounded-2xl p-6 border border-[#efe8d6] shadow-xl">
        <div className="text-center text-muted-foreground">
          <p>Loading courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/80 rounded-2xl p-6 border border-[#efe8d6] shadow-xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
          <BookOpen className="w-4 h-4 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground">Course Roadmap</h3>
          <p className="text-muted-foreground text-sm">Your learning journey</p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded mb-4">
          {error}
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{data.enrolled_courses}</div>
          <div className="text-xs text-muted-foreground">Enrolled</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">{data.completed_courses}</div>
          <div className="text-xs text-muted-foreground">Completed</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-600">{data.total_xp_earned}</div>
          <div className="text-xs text-muted-foreground">XP Earned</div>
        </div>
      </div>

      {/* Current Course */}
      {data.current_course && (
        <div className="mb-6">
          <h4 className="text-sm font-semibold text-foreground mb-3">Current Course</h4>
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-start justify-between mb-2">
              <h5 className="font-semibold text-foreground">{data.current_course.title}</h5>
              <span className={`text-xs px-2 py-1 rounded-full ${getDifficultyColor(data.current_course.difficulty)}`}>
                {data.current_course.difficulty}
              </span>
            </div>
            <p className="text-sm text-muted-foreground mb-3">{data.current_course.description}</p>
            
            {/* Progress Bar */}
            <div className="mb-2">
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>Progress</span>
                <span>{data.current_course.progress_percentage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${getProgressColor(data.current_course.progress_percentage).replace('text-', 'bg-')}`}
                  style={{ width: `${data.current_course.progress_percentage}%` }}
                ></div>
              </div>
            </div>

            {/* Course Stats */}
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                <span>{data.current_course.completed_lessons}/{data.current_course.lessons_count} lessons</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>{data.current_course.duration_hours}h</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Courses */}
      {data.recent_courses.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-foreground mb-3">Recent Courses</h4>
          <div className="space-y-3">
            {data.recent_courses.map((course) => (
              <div key={course.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  {course.is_completed ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : course.is_enrolled ? (
                    <PlayCircle className="w-5 h-5 text-blue-600" />
                  ) : (
                    <Circle className="w-5 h-5 text-muted-foreground/60" />
                  )}
                  <div>
                    <div className="font-medium text-foreground">{course.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {course.completed_lessons}/{course.lessons_count} lessons
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-foreground">{course.xp_reward} XP</div>
                  <div className="text-xs text-muted-foreground">{course.duration_hours}h</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {data.recent_courses.length === 0 && !data.current_course && (
        <div className="text-center py-8">
          <BookOpen className="w-12 h-12 text-muted-foreground/60 mx-auto mb-3" />
          <div className="text-lg font-semibold text-foreground mb-1">No Courses Yet</div>
          <div className="text-sm text-muted-foreground">Start your learning journey by enrolling in a course!</div>
        </div>
      )}
    </div>
  );
};
