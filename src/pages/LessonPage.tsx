import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

interface LessonContent {
  lesson_id: string;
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
  attached_to_course: string | number; // Can be either string or number from database
  attached_to_chapter: string | number; // Can be either string or number from database
}

const LessonPage: React.FC = () => {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState<LessonContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCongratulations, setShowCongratulations] = useState(false);
  const [completingLesson, setCompletingLesson] = useState(false);
  const [isLessonCompleted, setIsLessonCompleted] = useState(false);

  useEffect(() => {
    if (lessonId) {
      loadLessonData();
    }
  }, [lessonId]);

  const loadLessonData = async () => {
    try {
      setLoading(true);
      console.log('🔍 Loading lesson with ID:', lessonId);
      
      // First, let's see what lessons exist in the database
      const { data: allLessons, error: allLessonsError } = await supabase
        .from('course_content')
        .select('lesson_id, lesson_title, attached_to_course')
        .limit(20);
      
      console.log('📋 Available lessons in database:', allLessons);
      console.log('🔍 Looking for lesson ID:', lessonId);
      
      // Check if the lesson exists with exact match
      const matchingLesson = allLessons?.find(l => l.lesson_id === lessonId);
      console.log('🎯 Exact match found:', matchingLesson);
      
      // If no exact match, show similar lesson IDs
      if (!matchingLesson && allLessons) {
        console.log('🔍 Similar lesson IDs:');
        allLessons.forEach(lesson => {
          if (lesson.lesson_id.includes(lessonId?.substring(0, 4) || '')) {
            console.log(`  Similar: ${lesson.lesson_id} - "${lesson.lesson_title}"`);
          }
        });
      }
      
      const { data: lessonData, error: lessonError } = await supabase
        .from('course_content')
        .select('*')
          .eq('lesson_id', lessonId!)
          .single();
        
      console.log('🔍 Lesson query result:', { lessonData, lessonError });
      
      if (lessonError || !lessonData) {
        console.error('❌ Lesson not found:', lessonError);
        
        // Provide helpful error message with available lessons
        let errorMessage = `Lesson "${lessonId}" not found in database.`;
        if (allLessons && allLessons.length > 0) {
          errorMessage += `\n\nAvailable lessons:\n${allLessons.map(l => `• ${l.lesson_id} - ${l.lesson_title}`).join('\n')}`;
        }
        
        throw new Error(errorMessage);
      }
      
      setLesson(lessonData);
      
      // Check if lesson is already completed
      await checkLessonCompletion();
      
    } catch (err) {
      console.error('Error loading lesson:', err);
      setError(err instanceof Error ? err.message : 'Failed to load lesson');
    } finally {
      setLoading(false);
    }
  };

  const checkLessonCompletion = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: progressData } = await supabase
        .from('user_progress')
        .select('lessons_completed')
        .eq('user_id', user.id)
        .single();

      if (progressData?.lessons_completed) {
        const completedLessons = Array.isArray(progressData.lessons_completed) 
          ? progressData.lessons_completed 
          : [];
        setIsLessonCompleted(completedLessons.includes(lessonId));
      }
    } catch (err) {
      console.error('Error checking lesson completion:', err);
    }
  };

  const completeLesson = async () => {
    try {
      setCompletingLesson(true);
      console.log('🎯 Starting lesson completion for:', lessonId);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      console.log('👤 User authenticated:', user.id);

      // Get current user progress
      const { data: currentProgress, error: progressFetchError } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', user.id)
        .single();

      console.log('📊 Current progress:', { currentProgress, progressFetchError });

      let completedLessons = [];
      let currentXP = 0;

      if (currentProgress) {
        completedLessons = Array.isArray(currentProgress.lessons_completed) 
          ? [...currentProgress.lessons_completed] 
          : [];
        currentXP = currentProgress.total_xp || 0;
      }

      console.log('📋 Current completed lessons:', completedLessons);
      console.log('⭐ Current XP:', currentXP);

      // Check if lesson is already completed
      if (completedLessons.includes(lessonId)) {
        console.log('✅ Lesson already completed');
        setIsLessonCompleted(true);
        return;
      }

      // Add lesson to completed lessons
      completedLessons.push(lessonId);
      const newXP = currentXP + 50;

      console.log('🎯 Updating progress with:', { completedLessons, newXP });

      // Update user progress - use update instead of upsert to avoid constraint issues
      let progressError = null;
      
      if (currentProgress) {
        // Update existing record
        const { error: updateError } = await supabase
          .from('user_progress')
          .update({
            lessons_completed: completedLessons,
            total_xp: newXP,
            last_activity_date: new Date().toISOString()
          })
          .eq('user_id', user.id);
        progressError = updateError;
      } else {
        // Insert new record
        const { error: insertError } = await supabase
        .from('user_progress')
          .insert({
          user_id: user.id,
            lessons_completed: completedLessons,
          total_xp: newXP,
          last_activity_date: new Date().toISOString(),
            courses_completed: [],
            chapters_completed: [],
            quizzes_completed: []
          });
        progressError = insertError;
      }

      if (progressError) {
        console.error('❌ Progress update error:', progressError);
        throw progressError;
      }

      console.log('✅ Progress updated successfully');

      // Check if course is now completed
      await checkAndUpdateCourseCompletion(user.id, courseId!);

      // Update profiles table with new XP
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ 
          total_xp: newXP,
          xp_total: newXP 
        })
        .eq('id', user.id);

      if (profileError) {
        console.warn('⚠️ Profile XP update warning:', profileError);
      } else {
        console.log('✅ Profile XP updated successfully');
      }

      setIsLessonCompleted(true);
      setShowCongratulations(true);
      console.log('🎉 Lesson completion successful!');

    } catch (err) {
      console.error('❌ Error completing lesson:', err);
      setError(err instanceof Error ? err.message : 'Failed to complete lesson');
    } finally {
      setCompletingLesson(false);
    }
  };

  const checkAndUpdateCourseCompletion = async (userId: string, courseId: string) => {
    try {
      console.log('🔍 Checking course completion for course:', courseId);
      
      // Get all lessons for this course - try both string and number formats
      let courseLessons = null;
      let lessonsError = null;
      
      // First try with string format
      const { data: stringLessons, error: stringError } = await supabase
        .from('course_content')
        .select('lesson_id')
        .eq('attached_to_course', courseId.toString() as any);
      
      if (stringLessons && stringLessons.length > 0) {
        courseLessons = stringLessons;
      } else {
        // Try with number format
        const { data: numberLessons, error: numberError } = await supabase
          .from('course_content')
          .select('lesson_id')
          .eq('attached_to_course', parseInt(courseId));
        
        courseLessons = numberLessons;
        lessonsError = numberError;
      }

      if (lessonsError) {
        console.warn('⚠️ Error fetching course lessons:', lessonsError);
        return;
      }

      if (!courseLessons || courseLessons.length === 0) {
        console.log('📋 No lessons found for course:', courseId);
        return;
      }

      console.log('📚 Course has', courseLessons.length, 'lessons');

      // Get user's completed lessons
      const { data: userProgress, error: progressError } = await supabase
        .from('user_progress')
        .select('lessons_completed, courses_completed')
        .eq('user_id', userId)
        .single();

      if (progressError) {
        console.warn('⚠️ Error fetching user progress:', progressError);
        return;
      }

      const completedLessons = Array.isArray(userProgress?.lessons_completed) 
        ? userProgress.lessons_completed 
        : [];
      
      const completedCourses = Array.isArray(userProgress?.courses_completed) 
        ? userProgress.courses_completed 
        : [];

      console.log('✅ User has completed', completedLessons.length, 'lessons total');
      console.log('📋 Completed lessons:', completedLessons);

      // Check if all lessons in this course are completed
      const courseLessonIds = courseLessons.map(lesson => lesson.lesson_id);
      const completedCourseLessons = courseLessonIds.filter(lessonId => 
        completedLessons.includes(lessonId)
      );

      console.log('🎯 Course lessons:', courseLessonIds);
      console.log('✅ Completed course lessons:', completedCourseLessons);

      const isCourseCompleted = courseLessonIds.length === completedCourseLessons.length;
      console.log('🏆 Course completed:', isCourseCompleted);

      // If course is completed and not already marked as completed
      if (isCourseCompleted && !completedCourses.includes(courseId)) {
        console.log('🎉 Marking course as completed:', courseId);
        
        const updatedCompletedCourses = [...completedCourses, courseId];
        
        // Update user progress with completed course
        const { error: updateError } = await supabase
          .from('user_progress')
          .update({
            courses_completed: updatedCompletedCourses
          })
          .eq('user_id', userId);

        if (updateError) {
          console.error('❌ Error updating course completion:', updateError);
        } else {
          console.log('✅ Course marked as completed successfully!');
        }
      }
    } catch (err) {
      console.error('❌ Error checking course completion:', err);
    }
  };

  const handleBackToCourse = () => {
    navigate(`/app/courses/${courseId}`);
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}>
        <div style={{
          background: 'rgba(0, 0, 0, 0.05)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          padding: '40px',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          textAlign: 'center'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid rgba(255, 255, 255, 0.3)',
            borderTop: '3px solid white',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }} />
          <h1 style={{ 
            color: '#1f2937', 
            fontSize: '18px', 
            fontWeight: '500',
            margin: 0
          }}>
            Loading lesson...
          </h1>
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div style={{ 
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}>
        <div style={{
          background: 'rgba(0, 0, 0, 0.05)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          padding: '40px',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          textAlign: 'center',
          maxWidth: '400px'
        }}>
          <h1 style={{ 
            color: '#1f2937', 
            fontSize: '24px', 
            fontWeight: '600',
            margin: '0 0 16px 0'
          }}>
            Lesson Not Found
          </h1>
          <p style={{ 
            color: '#6b7280', 
            fontSize: '16px',
            margin: '0 0 24px 0',
            lineHeight: '1.5'
          }}>
            {error || 'The lesson you are looking for does not exist.'}
          </p>
          <button 
            onClick={handleBackToCourse}
            style={{
              background: 'rgba(0, 0, 0, 0.05)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(0, 0, 0, 0.1)',
              borderRadius: '12px',
              padding: '12px 24px',
              color: '#1f2937',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(0, 0, 0, 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)';
            }}
          >
            ← Back to Course
          </button>
          </div>
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: '100vh',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      padding: '24px'
    }}>
      {/* Debug Info */}
      <div style={{
        background: error ? '#fef2f2' : '#f0f9ff',
        border: error ? '1px solid #ef4444' : '1px solid #0ea5e9',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '24px'
      }}>
        <h3 style={{ margin: '0 0 8px 0', color: error ? '#dc2626' : '#0c4a6e' }}>
          {error ? '❌ Debug Info - Error Detected' : '🔍 Debug Info'}
        </h3>
        <p style={{ margin: '0', fontSize: '14px', color: error ? '#dc2626' : '#0c4a6e' }}>
          <strong>Course ID:</strong> {courseId} <br />
          <strong>Lesson ID:</strong> {lessonId} <br />
          <strong>Loading:</strong> {loading ? 'Yes' : 'No'} <br />
          <strong>Lesson Found:</strong> {lesson ? 'Yes' : 'No'} <br />
          <strong>Completed:</strong> {isLessonCompleted ? 'Yes' : 'No'}
        </p>
        {error && (
          <div style={{
            marginTop: '12px',
            padding: '12px',
            background: 'rgba(239, 68, 68, 0.1)',
            borderRadius: '6px',
            border: '1px solid rgba(239, 68, 68, 0.2)'
          }}>
            <strong style={{ color: '#dc2626' }}>Error Details:</strong>
            <pre style={{
              margin: '8px 0 0 0',
              fontSize: '12px',
              color: '#dc2626',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word'
            }}>
              {error}
            </pre>
          </div>
        )}
        <div style={{ marginTop: '12px', fontSize: '12px', color: '#6b7280' }}>
          💡 Check browser console for detailed logs including available lesson IDs
        </div>
        {error && !lesson && (
          <button
            onClick={() => {
              // Create a test lesson for debugging
              setLesson({
                lesson_id: lessonId || 'test-lesson',
                lesson_title: 'Test Lesson - Debug Mode',
                the_hook: 'This is a test lesson created for debugging purposes. You can use this to test the complete lesson functionality.',
                key_terms_1: 'Debug',
                key_terms_1_def: 'The process of finding and fixing errors in code.',
                core_concepts_1: 'Testing',
                core_concepts_1_def: 'Verifying that functionality works as expected.',
                synthesis: 'This test lesson demonstrates that the lesson display and completion system is working correctly.',
                connect_to_your_life: 'Testing and debugging are essential skills in software development.',
                key_takeaways_1: 'Always test your code thoroughly.',
                key_takeaways_2: 'Debug information helps identify and fix issues quickly.',
                attached_to_course: courseId || 'test-course',
                attached_to_chapter: 'test-chapter'
              });
              setError(null);
            }}
            style={{
              marginTop: '12px',
              padding: '8px 16px',
              background: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            🧪 Load Test Lesson (Debug Mode)
          </button>
        )}
                </div>
      {/* Header with Navigation */}
      <div style={{
        maxWidth: '900px',
        margin: '0 auto',
        marginBottom: '32px'
      }}>
        <button 
          onClick={handleBackToCourse} 
          style={{ 
            background: 'rgba(0, 0, 0, 0.05)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(0, 0, 0, 0.1)',
            borderRadius: '16px',
            padding: '12px 20px',
            color: '#1f2937',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            marginBottom: '24px'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.1)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          ← Back to Course
        </button>
        
        {/* Lesson Title */}
        <div style={{
          background: 'rgba(0, 0, 0, 0.05)',
          backdropFilter: 'blur(20px)',
          borderRadius: '24px',
          padding: '32px',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          marginBottom: '24px'
        }}>
          <h1 style={{ 
            margin: '0 0 16px 0', 
            color: '#1f2937',
            fontSize: 'clamp(24px, 4vw, 36px)',
            fontWeight: '700',
            lineHeight: '1.2',
            letterSpacing: '-0.02em'
          }}>
            {lesson.lesson_title}
          </h1>
          
          {/* Course Info */}
          <div style={{
            display: 'flex',
            gap: '24px',
            flexWrap: 'wrap'
          }}>
            <div style={{
              background: 'rgba(0, 0, 0, 0.05)',
              backdropFilter: 'blur(10px)',
              borderRadius: '12px',
              padding: '8px 16px',
              border: '1px solid rgba(0, 0, 0, 0.1)'
            }}>
              <span style={{ 
                color: '#6b7280', 
                fontSize: '12px',
                fontWeight: '500',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Course
              </span>
              <div style={{ 
                color: '#1f2937', 
                fontSize: '14px',
                fontWeight: '600',
                marginTop: '2px'
              }}>
                {lesson.attached_to_course}
              </div>
            </div>
            
            <div style={{
              background: 'rgba(0, 0, 0, 0.05)',
              backdropFilter: 'blur(10px)',
              borderRadius: '12px',
              padding: '8px 16px',
              border: '1px solid rgba(0, 0, 0, 0.1)'
            }}>
              <span style={{ 
                color: '#6b7280', 
                fontSize: '12px',
                fontWeight: '500',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Chapter
              </span>
              <div style={{ 
                color: '#1f2937', 
                fontSize: '14px',
                fontWeight: '600',
                marginTop: '2px'
              }}>
                {lesson.attached_to_chapter}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Sections */}
      <div style={{
        maxWidth: '900px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
      }}>
        {lesson.the_hook && (
          <section style={{
            background: 'rgba(0, 0, 0, 0.05)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            padding: '28px',
            border: '1px solid rgba(0, 0, 0, 0.1)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.08)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
          >
            <h2 style={{ 
              margin: '0 0 16px 0', 
              color: '#1f2937',
              fontSize: '20px',
              fontWeight: '600',
              letterSpacing: '-0.01em'
            }}>
              Introduction
            </h2>
            <p style={{ 
              lineHeight: '1.7', 
              color: '#374151',
              fontSize: '16px',
              margin: 0
            }}>
              {lesson.the_hook}
            </p>
          </section>
        )}

        {(lesson.key_terms_1 || lesson.key_terms_2) && (
          <section style={{
            background: 'rgba(0, 0, 0, 0.05)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            padding: '28px',
            border: '1px solid rgba(0, 0, 0, 0.1)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.08)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
          >
            <h2 style={{ 
              margin: '0 0 20px 0', 
              color: '#1f2937',
              fontSize: '20px',
              fontWeight: '600',
              letterSpacing: '-0.01em'
            }}>
              Key Terms
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {lesson.key_terms_1 && (
                <div style={{ 
                  background: 'rgba(0, 0, 0, 0.05)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '16px',
                  padding: '20px',
                  border: '1px solid rgba(0, 0, 0, 0.1)',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(0, 0, 0, 0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)';
                }}
                >
                  <h3 style={{ 
                    margin: '0 0 8px 0', 
                    color: '#1f2937',
                    fontSize: '16px',
                    fontWeight: '600'
                  }}>
                      {lesson.key_terms_1}
                  </h3>
                  {lesson.key_terms_1_def && (
                    <p style={{ 
                      margin: '0', 
                      color: '#6b7280',
                      fontSize: '14px',
                      lineHeight: '1.6'
                    }}>
                      {lesson.key_terms_1_def}
                    </p>
                  )}
                </div>
              )}
              {lesson.key_terms_2 && (
                <div style={{ 
                  background: 'rgba(0, 0, 0, 0.05)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '16px',
                  padding: '20px',
                  border: '1px solid rgba(0, 0, 0, 0.1)',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(0, 0, 0, 0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)';
                }}
                >
                  <h3 style={{ 
                    margin: '0 0 8px 0', 
                    color: '#1f2937',
                    fontSize: '16px',
                    fontWeight: '600'
                  }}>
                      {lesson.key_terms_2}
                  </h3>
                  {lesson.key_terms_2_def && (
                    <p style={{ 
                      margin: '0', 
                      color: '#6b7280',
                      fontSize: '14px',
                      lineHeight: '1.6'
                    }}>
                      {lesson.key_terms_2_def}
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {(lesson.core_concepts_1 || lesson.core_concepts_2) && (
          <section style={{
            background: 'rgba(0, 0, 0, 0.05)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            padding: '28px',
            border: '1px solid rgba(0, 0, 0, 0.1)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.08)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
          >
            <h2 style={{ 
              margin: '0 0 20px 0', 
              color: '#1f2937',
              fontSize: '20px',
              fontWeight: '600',
              letterSpacing: '-0.01em'
            }}>
              Core Concepts
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {lesson.core_concepts_1 && (
                <div style={{ 
                  background: 'rgba(0, 0, 0, 0.05)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '16px',
                  padding: '20px',
                  border: '1px solid rgba(0, 0, 0, 0.1)',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(0, 0, 0, 0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)';
                }}
                >
                  <h3 style={{ 
                    margin: '0 0 8px 0', 
                    color: '#1f2937',
                    fontSize: '16px',
                    fontWeight: '600'
                  }}>
                    {lesson.core_concepts_1}
                  </h3>
                  {lesson.core_concepts_1_def && (
                    <p style={{ 
                      margin: '0', 
                      color: '#6b7280',
                      fontSize: '14px',
                      lineHeight: '1.6'
                    }}>
                      {lesson.core_concepts_1_def}
                    </p>
                  )}
                </div>
              )}
              {lesson.core_concepts_2 && (
                <div style={{ 
                  background: 'rgba(0, 0, 0, 0.05)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '16px',
                  padding: '20px',
                  border: '1px solid rgba(0, 0, 0, 0.1)',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(0, 0, 0, 0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)';
                }}
                >
                  <h3 style={{ 
                    margin: '0 0 8px 0', 
                    color: '#1f2937',
                    fontSize: '16px',
                    fontWeight: '600'
                  }}>
                    {lesson.core_concepts_2}
                  </h3>
                  {lesson.core_concepts_2_def && (
                    <p style={{ 
                      margin: '0', 
                      color: '#6b7280',
                      fontSize: '14px',
                      lineHeight: '1.6'
                    }}>
                      {lesson.core_concepts_2_def}
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {lesson.synthesis && (
          <section style={{
            background: 'rgba(0, 0, 0, 0.05)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            padding: '28px',
            border: '1px solid rgba(0, 0, 0, 0.1)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.08)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
          >
            <h2 style={{ 
              margin: '0 0 16px 0', 
              color: '#1f2937',
              fontSize: '20px',
              fontWeight: '600',
              letterSpacing: '-0.01em'
            }}>
              Synthesis
            </h2>
            <p style={{ 
              margin: '0', 
              lineHeight: '1.7', 
              color: '#374151',
              fontSize: '16px'
            }}>
              {lesson.synthesis}
            </p>
          </section>
        )}

        {lesson.connect_to_your_life && (
          <section style={{
            background: 'rgba(0, 0, 0, 0.05)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            padding: '28px',
            border: '1px solid rgba(0, 0, 0, 0.1)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.08)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
          >
            <h2 style={{ 
              margin: '0 0 16px 0', 
              color: '#1f2937',
              fontSize: '20px',
              fontWeight: '600',
              letterSpacing: '-0.01em'
            }}>
              Connect to Your Life
            </h2>
            <p style={{ 
              margin: '0', 
              lineHeight: '1.7', 
              color: '#374151',
              fontSize: '16px'
            }}>
              {lesson.connect_to_your_life}
            </p>
          </section>
        )}

        {(lesson.key_takeaways_1 || lesson.key_takeaways_2) && (
          <section style={{
            background: 'rgba(0, 0, 0, 0.05)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            padding: '28px',
            border: '1px solid rgba(0, 0, 0, 0.1)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.08)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
          >
            <h2 style={{ 
              margin: '0 0 20px 0', 
              color: '#1f2937',
              fontSize: '20px',
              fontWeight: '600',
              letterSpacing: '-0.01em'
            }}>
              Key Takeaways
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {lesson.key_takeaways_1 && (
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px'
                }}>
                  <div style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: '#6b7280',
                    marginTop: '8px',
                    flexShrink: 0
                  }} />
                  <p style={{ 
                    margin: '0', 
                    color: '#374151',
                    fontSize: '16px',
                    lineHeight: '1.6'
                  }}>
                    {lesson.key_takeaways_1}
                  </p>
                </div>
              )}
              {lesson.key_takeaways_2 && (
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px'
                }}>
                  <div style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: '#6b7280',
                    marginTop: '8px',
                    flexShrink: 0
                  }} />
                  <p style={{ 
                    margin: '0', 
                    color: '#374151',
                    fontSize: '16px',
                    lineHeight: '1.6'
                  }}>
                    {lesson.key_takeaways_2}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Complete Lesson Button */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          paddingTop: '32px'
        }}>
          <button
            onClick={completeLesson}
            disabled={completingLesson || isLessonCompleted}
            style={{
              background: isLessonCompleted 
                ? 'linear-gradient(135deg, #10b981, #059669)' 
                : 'linear-gradient(135deg, #3b82f6, #2563eb)',
              color: 'white',
              border: 'none',
              borderRadius: '16px',
              padding: '16px 32px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: isLessonCompleted ? 'default' : (completingLesson ? 'wait' : 'pointer'),
              transition: 'all 0.3s ease',
              boxShadow: isLessonCompleted 
                ? '0 8px 32px rgba(16, 185, 129, 0.3)'
                : '0 8px 32px rgba(59, 130, 246, 0.3)',
              opacity: completingLesson ? 0.7 : 1,
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              minWidth: '200px',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => {
              if (!isLessonCompleted && !completingLesson) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 12px 40px rgba(59, 130, 246, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isLessonCompleted && !completingLesson) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 32px rgba(59, 130, 246, 0.3)';
              }
            }}
          >
            {completingLesson ? (
              <>
                <div style={{
                  width: '20px',
                  height: '20px',
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  borderTop: '2px solid white',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }} />
                Completing...
              </>
            ) : isLessonCompleted ? (
              <>
                <span style={{ fontSize: '20px' }}>✓</span>
                Lesson Completed
              </>
            ) : (
              <>
                <span style={{ fontSize: '20px' }}>🏆</span>
                Complete Lesson
              </>
            )}
          </button>
        </div>
      </div>

      {/* Congratulations Popup */}
      {showCongratulations && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '24px',
            padding: '40px',
            border: '1px solid rgba(0, 0, 0, 0.1)',
            textAlign: 'center',
            maxWidth: '400px',
            width: '100%',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            animation: 'popupSlideIn 0.4s ease-out'
          }}>
            {/* Celebration Icon */}
            <div style={{
              fontSize: '64px',
              marginBottom: '16px',
              animation: 'celebrationBounce 1s ease-out'
            }}>
              🎉
            </div>

            <h2 style={{
              color: '#1f2937',
              fontSize: '28px',
              fontWeight: '700',
              margin: '0 0 12px 0',
              letterSpacing: '-0.02em'
            }}>
              Congratulations!
            </h2>

            <p style={{
              color: '#6b7280',
              fontSize: '16px',
              margin: '0 0 24px 0',
              lineHeight: '1.5'
            }}>
              You've successfully completed this lesson!
            </p>

            {/* XP Reward */}
            <div style={{
              background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
              borderRadius: '16px',
              padding: '20px',
              margin: '0 0 24px 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px'
            }}>
              <span style={{ fontSize: '24px' }}>⭐</span>
              <div>
                <div style={{
                  color: 'white',
                  fontSize: '20px',
                  fontWeight: '700'
                }}>
                  +50 XP
              </div>
                <div style={{
                  color: 'rgba(255, 255, 255, 0.9)',
                  fontSize: '14px',
                  fontWeight: '500'
                }}>
                  Experience Points
                </div>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={() => setShowCongratulations(false)}
              style={{
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 24px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                width: '100%'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(16, 185, 129, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              Continue Learning
            </button>
          </div>
        </div>
      )}

      {/* Animation Styles */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes popupSlideIn {
          0% { 
            opacity: 0;
            transform: scale(0.8) translateY(20px);
          }
          100% { 
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        
        @keyframes celebrationBounce {
          0%, 20%, 50%, 80%, 100% {
            transform: translateY(0);
          }
          40% {
            transform: translateY(-10px);
          }
          60% {
            transform: translateY(-5px);
          }
        }
      `}</style>
    </div>
  );
};

export default LessonPage;