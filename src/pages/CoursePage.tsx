import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

interface Course {
  course_id: number;
  course_title: string;
  school_name: string;
  difficulty_level: string;
  topic: string;
  duration_hours: number;
  total_lessons: number;
}

interface CourseStructure {
  course_id: number;
  chapter_count: number;
  chapter_title_1?: string;
  chapter_title_2?: string;
  chapter_title_3?: string;
  chapter_title_4?: string;
  chapter_title_5?: string;
  lesson_1_1?: string;
  lesson_1_2?: string;
  lesson_1_3?: string;
  lesson_1_4?: string;
  lesson_2_1?: string;
  lesson_2_2?: string;
  lesson_2_3?: string;
  lesson_2_4?: string;
  lesson_3_1?: string;
  lesson_3_2?: string;
  lesson_3_3?: string;
  lesson_3_4?: string;
  lesson_4_1?: string;
  lesson_4_2?: string;
  lesson_4_3?: string;
  lesson_4_4?: string;
  lesson_5_1?: string;
  lesson_5_2?: string;
  lesson_5_3?: string;
  lesson_5_4?: string;
}

interface Lesson {
  lesson_id: string;
  lesson_title: string;
  attached_to_chapter: string | number;
}

const CoursePage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [courseStructure, setCourseStructure] = useState<CourseStructure | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'lectures' | 'more'>('lectures');
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [isCourseCompleted, setIsCourseCompleted] = useState(false);
  const [courseProgress, setCourseProgress] = useState({ completed: 0, total: 0 });


  useEffect(() => {
    if (courseId) {
      loadCourseData();
    }
  }, [courseId]);

  useEffect(() => {
    if (lessons.length > 0) {
      loadUserProgress();
    }
  }, [lessons]);

    const loadCourseData = async () => {
      try {
        setLoading(true);
      const parsedCourseId = parseInt(courseId!);
      
      // Get course metadata
      const { data: courseData, error: courseError } = await supabase
        .from('courses_metadata')
        .select('*')
        .eq('course_id', parsedCourseId)
        .single();
      
      if (courseError || !courseData) {
        throw new Error('Course not found');
      }
      
      // Get course structure
      const { data: structureData, error: structureError } = await supabase
        .from('course_structure')
        .select('*')
        .eq('course_id', parsedCourseId)
        .single();
      
      if (structureError) {
        console.error('Error loading course structure:', structureError);
      } else {
        console.log('✅ CoursePage: Course structure loaded:', structureData);
      }
      
      // Try to find lessons using multiple approaches since attached_to_course is TEXT
      let lessonsData = null;
      let lessonsError = null;
      
      // First try with course_id as string
      const { data: lessonsByString, error: errorByString } = await supabase
        .from('course_content')
        .select('lesson_id, lesson_title, attached_to_chapter')
        .eq('attached_to_course', courseData.course_id.toString() as any);
      
      if (errorByString) {
        console.warn(`⚠️ CoursePage: String query failed for course ${courseData.course_id}:`, errorByString);
      } else if (lessonsByString && lessonsByString.length > 0) {
        lessonsData = lessonsByString;
        console.log(`✅ CoursePage: Found ${lessonsData.length} lessons using course_id as string`);
      } else {
        // If no lessons found with course_id, try to find by course title
        console.log(`🔍 CoursePage: No lessons found with course_id "${courseData.course_id}", trying course title...`);
        
        const { data: lessonsByTitle, error: errorByTitle } = await supabase
          .from('course_content')
          .select('lesson_id, lesson_title, attached_to_chapter')
          .eq('attached_to_course', courseData.course_title as any);
        
        if (errorByTitle) {
          console.warn(`⚠️ CoursePage: Title query failed for course "${courseData.course_title}":`, errorByTitle);
          lessonsError = errorByTitle;
        } else if (lessonsByTitle && lessonsByTitle.length > 0) {
          lessonsData = lessonsByTitle;
          console.log(`✅ CoursePage: Found ${lessonsData.length} lessons using course title`);
        } else {
          console.log(`❌ CoursePage: No lessons found for course ${courseData.course_id} (${courseData.course_title})`);
          lessonsData = [];
        }
      }
      
      if (lessonsError) {
        console.error('Error loading lessons:', lessonsError);
      } else {
      console.log(`✅ CoursePage: Found ${lessonsData?.length || 0} lessons for course ${courseData.course_id}`);
      console.log('📋 Lessons data:', lessonsData);
      
      // Log each lesson ID for debugging
      if (lessonsData && lessonsData.length > 0) {
        console.log('🔍 Available lesson IDs:');
        lessonsData.forEach((lesson, index) => {
          console.log(`  ${index + 1}. ${lesson.lesson_id} - "${lesson.lesson_title}"`);
        });
      }
      }
      
      // Add lesson count to course data
      const courseWithLessons = {
        ...courseData,
        total_lessons: lessonsData?.length || 0
      };
      
      setCourse(courseWithLessons);
      setCourseStructure(structureData);
      setLessons(lessonsData || []);
      
      // Load user progress and check course completion
      await loadUserProgress();
      
    } catch (err) {
      console.error('Error loading course:', err);
      setError(err instanceof Error ? err.message : 'Failed to load course');
    } finally {
      setLoading(false);
    }
  };

  const loadUserProgress = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      console.log('🔍 Loading user progress for course:', courseId);

      // Get user's completed lessons and courses
      const { data: userProgress, error: progressError } = await supabase
        .from('user_progress')
        .select('lessons_completed, courses_completed')
        .eq('user_id', user.id)
        .single();

      if (progressError) {
        console.warn('⚠️ Error loading user progress:', progressError);
        return;
      }

      const completedLessonsList = Array.isArray(userProgress?.lessons_completed) 
        ? userProgress.lessons_completed 
        : [];
      
      const completedCoursesList = Array.isArray(userProgress?.courses_completed) 
        ? userProgress.courses_completed 
        : [];

      console.log('📋 User completed lessons:', completedLessonsList);
      console.log('🏆 User completed courses:', completedCoursesList);

      setCompletedLessons(completedLessonsList);

      // Check if this course is completed
      const courseCompleted = completedCoursesList.includes(courseId!);
      setIsCourseCompleted(courseCompleted);

      // Calculate course progress
      const courseLessonIds = lessons.map(lesson => lesson.lesson_id);
      const completedCourseLessons = courseLessonIds.filter(lessonId => 
        completedLessonsList.includes(lessonId)
      );

      setCourseProgress({
        completed: completedCourseLessons.length,
        total: courseLessonIds.length
      });

      console.log('📊 Course progress:', {
        completed: completedCourseLessons.length,
        total: courseLessonIds.length,
        percentage: Math.round((completedCourseLessons.length / courseLessonIds.length) * 100)
      });

    } catch (err) {
      console.error('❌ Error loading user progress:', err);
    }
  };

  const handleBackToCourses = () => {
    navigate('/app/courses');
  };

  const handleLessonClick = (lessonId: string) => {
    console.log('🔗 Navigating to lesson:', lessonId, 'in course:', courseId);
    navigate(`/app/courses/${courseId}/lesson/${lessonId}`);
  };

  if (loading) {
    return (
      <div style={{ padding: '20px' }}>
        <h1>Loading course...</h1>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div style={{ padding: '20px' }}>
        <h1>Course Not Found</h1>
        <p>{error || 'The course you are looking for does not exist.'}</p>
        <button onClick={handleBackToCourses}>Back to Courses</button>
      </div>
    );
  }

  // Organize lessons by chapter
  const lessonsByChapter: { [key: string]: Lesson[] } = {};
  lessons.forEach(lesson => {
    const chapter = lesson.attached_to_chapter;
    if (!lessonsByChapter[chapter]) {
      lessonsByChapter[chapter] = [];
    }
    lessonsByChapter[chapter].push(lesson);
  });

  return (
    <div style={{ 
      minHeight: '100vh',
      backgroundColor: '#f8fafc',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* Simple Header */}
      <div style={{ 
        padding: '16px 24px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <button 
              onClick={handleBackToCourses}
          style={{ 
            fontSize: '14px',
            color: '#374151',
            fontWeight: '500',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            padding: '0'
          }}
        >
          ← Back to Courses
        </button>
          </div>

      {/* Blue Banner with Course Title and Author */}
      <div style={{
        background: '#5f7264',
        margin: '0 24px',
        borderRadius: '16px',
        padding: '40px 32px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '200px'
      }}>
        {/* Course Title */}
        <h1 style={{ 
          fontSize: '32px',
          fontWeight: '700',
          color: 'white',
          margin: '0 0 8px 0',
          lineHeight: '1.2',
          textAlign: 'center'
        }}>
          {course.course_title}
        </h1>
        
        {/* Author */}
        <p style={{ 
          fontSize: '16px',
          color: 'rgba(255, 255, 255, 0.8)',
          margin: '0 0 16px 0',
          fontWeight: '500',
          textAlign: 'center'
        }}>
          by {course.school_name}
        </p>

        {/* Course Completion Status */}
        {isCourseCompleted ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            background: 'rgba(16, 185, 129, 0.2)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            borderRadius: '12px',
            padding: '8px 16px',
            margin: '0 auto',
            maxWidth: 'fit-content'
          }}>
            <span style={{ fontSize: '20px' }}>🏆</span>
            <span style={{ 
              color: '#10b981', 
              fontSize: '14px', 
              fontWeight: '600' 
            }}>
              Course Completed!
            </span>
          </div>
        ) : (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            background: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '12px',
            padding: '8px 16px',
            margin: '0 auto',
            maxWidth: 'fit-content'
          }}>
            <span style={{ 
              color: 'white', 
              fontSize: '14px', 
              fontWeight: '500' 
            }}>
              Progress: {courseProgress.completed}/{courseProgress.total} lessons
            </span>
            <div style={{
              width: '60px',
              height: '6px',
              background: 'rgba(255, 255, 255, 0.2)',
              borderRadius: '3px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${courseProgress.total > 0 ? (courseProgress.completed / courseProgress.total) * 100 : 0}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #10b981, #059669)',
                transition: 'width 0.3s ease'
              }} />
            </div>
          </div>
        )}
              </div>

      {/* White Content Card */}
      <div style={{
        backgroundColor: 'white',
        margin: '24px',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        marginTop: '-12px',
        position: 'relative',
        zIndex: 1
      }}>
        {/* Tabs */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid #e2e8f0',
          marginBottom: '24px'
        }}>
          <button
            onClick={() => setActiveTab('lectures')}
            style={{
              padding: '12px 0',
              marginRight: '32px',
              backgroundColor: 'transparent',
              border: 'none',
              fontSize: '16px',
              fontWeight: '600',
              color: activeTab === 'lectures' ? '#3b82f6' : '#64748b',
              borderBottom: activeTab === 'lectures' ? '2px solid #3b82f6' : '2px solid transparent',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            Lectures
          </button>
          <button
            onClick={() => setActiveTab('more')}
            style={{
              padding: '12px 0',
              backgroundColor: 'transparent',
              border: 'none',
              fontSize: '16px',
              fontWeight: '600',
              color: activeTab === 'more' ? '#3b82f6' : '#64748b',
              borderBottom: activeTab === 'more' ? '2px solid #3b82f6' : '2px solid transparent',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            More
          </button>
      </div>

        {/* Tab Content */}
        {activeTab === 'lectures' ? (
          <div>
            {/* Lessons List with Chapters */}
            {lessons.length === 0 ? (
              <p style={{ color: '#64748b', textAlign: 'center', padding: '40px 0' }}>
                No lessons available for this course.
              </p>
            ) : (
              <div>
                {Object.keys(lessonsByChapter).map((chapterName, chapterIndex) => (
                  <div key={chapterName} style={{ marginBottom: '32px' }}>
                    {/* Chapter Title */}
                    <h3 style={{
                      fontSize: '18px',
                      fontWeight: '600',
                      color: '#0f172a',
                      margin: '0 0 20px 0'
                    }}>
                      {chapterName}
                    </h3>

                    {/* Lessons in Chapter */}
                    <div style={{ position: 'relative' }}>
                      {/* Vertical Line */}
                      <div style={{
                        position: 'absolute',
                        left: '20px',
                        top: '0',
                        bottom: '0',
                        width: '2px',
                        backgroundColor: '#e2e8f0'
                      }} />
                      
                      {lessonsByChapter[chapterName].map((lesson, lessonIndex) => {
                        const globalLessonIndex = lessons.findIndex(l => l.lesson_id === lesson.lesson_id);
                  return (
                    <div 
                      key={lesson.lesson_id} 
                      onClick={() => handleLessonClick(lesson.lesson_id)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              padding: '16px 0',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              position: 'relative'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#f8fafc';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                          >
                            {/* Lesson Number */}
                            <div style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '50%',
                              backgroundColor: completedLessons.includes(lesson.lesson_id) ? '#10b981' : '#f1f5f9',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '16px',
                              fontWeight: '600',
                              color: completedLessons.includes(lesson.lesson_id) ? 'white' : '#64748b',
                              marginRight: '16px',
                              position: 'relative',
                              zIndex: 1
                            }}>
                              {completedLessons.includes(lesson.lesson_id) ? '✓' : String(globalLessonIndex + 1).padStart(2, '0')}
                            </div>
                            
                            {/* Lesson Content */}
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <h4 style={{
                                  fontSize: '16px',
                                  fontWeight: '600',
                                  color: '#0f172a',
                                  margin: '0'
                                }}>
                                  {lesson.lesson_title}
                                </h4>
                                {completedLessons.includes(lesson.lesson_id) && (
                                  <span style={{
                                    background: '#10b981',
                                    color: 'white',
                                    fontSize: '10px',
                                    fontWeight: '600',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px'
                                  }}>
                                    Completed
                                  </span>
                                )}
                              </div>
                            </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
            )}
          </div>
        ) : (
          <div>
            {/* More Tab Content */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              marginBottom: '24px'
            }}>
              <div style={{
                padding: '16px',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>⏱️</div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>Duration</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>{course.duration_hours} hours</div>
              </div>
              <div style={{
                padding: '16px',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>📚</div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>Lessons</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>{course.total_lessons} lessons</div>
                <div style={{ 
                  fontSize: '10px', 
                  color: '#10b981', 
                  fontWeight: '600',
                  marginTop: '4px'
                }}>
                  {courseProgress.completed} completed
                </div>
              </div>
              <div style={{
                padding: '16px',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>🎯</div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>Difficulty</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>{course.difficulty_level}</div>
              </div>
            </div>

            {/* Course Completion Status */}
            {isCourseCompleted && (
              <div style={{
                background: 'linear-gradient(135deg, #10b981, #059669)',
                borderRadius: '16px',
                padding: '24px',
                textAlign: 'center',
                marginBottom: '24px',
                color: 'white'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>🏆</div>
                <h3 style={{ 
                  fontSize: '20px', 
                  fontWeight: '700', 
                  margin: '0 0 8px 0',
                  color: 'white'
                }}>
                  Congratulations!
                </h3>
                <p style={{ 
                  fontSize: '14px', 
                  margin: '0',
                  opacity: 0.9
                }}>
                  You've completed this course! You've earned {courseProgress.total * 50} XP.
                </p>
              </div>
            )}
            
            <div style={{
              padding: '16px',
              backgroundColor: '#f8fafc',
              borderRadius: '12px'
            }}>
              <h4 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#0f172a',
                margin: '0 0 8px 0'
              }}>
                About this course
              </h4>
              <p style={{
                fontSize: '14px',
                color: '#64748b',
                margin: '0',
                lineHeight: '1.5'
              }}>
                {course.topic} - Master the fundamentals and build a strong foundation in this comprehensive learning journey.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoursePage;