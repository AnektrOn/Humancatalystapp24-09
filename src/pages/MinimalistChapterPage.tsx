import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock, Users, Star, Play, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MinimalistLessonCard } from '@/components/courses/MinimalistLessonCard';
import { courseServiceFixed } from '@/services/courseServiceFixed';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface Lesson {
  lesson_id: string;
  lesson_title: string;
  lesson_content: string;
  attached_to_chapter: string;
  chapter_id: string;
  course_id: number;
  course_title: string;
  school_name: string;
  masterschool: string;
  difficulty_level: string;
  chapter_title: string;
  chapter_order: number;
}

const MinimalistChapterPage: React.FC = () => {
  const { courseId, chapterId } = useParams<{ courseId: string; chapterId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [chapterInfo, setChapterInfo] = useState<{
    chapter_title: string;
    chapter_order: number;
    course_title: string;
    school_name: string;
    masterschool: string;
  } | null>(null);

  useEffect(() => {
    if (courseId && chapterId) {
      loadChapterData();
    }
  }, [courseId, chapterId]);

  useEffect(() => {
    if (user) {
      loadUserProgress();
    }
  }, [user]);

  const loadUserProgress = async () => {
    if (!user) return;
    
    try {
      const { data: userProgress, error } = await supabase
        .from('user_progress')
        .select('lessons_completed')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading user progress:', error);
        return;
      }

      setCompletedLessons(userProgress?.lessons_completed || []);
    } catch (err) {
      console.error('Failed to load user progress:', err);
    }
  };

  const loadChapterData = async () => {
    try {
      setLoading(true);
      
      // Load lessons for this chapter using the fixed service
      const lessonsData = await courseServiceFixed.getLessonsForChapter(chapterId!);
      
      if (lessonsData && lessonsData.length > 0) {
        // Extract chapter info from the first lesson
        const firstLesson = lessonsData[0];
        
        setChapterInfo({
          chapter_title: firstLesson.chapter_title,
          chapter_order: firstLesson.chapter_order,
          course_title: firstLesson.course_title,
          school_name: firstLesson.school_name,
          masterschool: firstLesson.masterschool
        });

        setLessons(lessonsData);
      } else {
        setLessons([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load chapter');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-gray-900 rounded-full animate-spin mx-auto" />
          <div className="text-lg text-gray-600">Loading chapter...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <div className="text-4xl mb-4">⚠️</div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Chapter Not Found</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={() => navigate(`/app/courses/${courseId}`)} className="w-full">
              Back to Course
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!chapterInfo) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <div className="text-4xl mb-4">📚</div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Chapter Not Found</h2>
            <p className="text-gray-600 mb-4">
              This chapter doesn't exist or has no lessons.
            </p>
            <Button onClick={() => navigate(`/app/courses/${courseId}`)} className="w-full">
              Back to Course
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={() => navigate(`/app/courses/${courseId}`)}
            className="mb-6 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Course
          </Button>

          {/* Chapter Header */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="outline" className="text-sm px-3 py-1">
                  Chapter {chapterInfo.chapter_order}
                </Badge>
                <Badge variant="secondary" className="text-sm px-3 py-1">
                  {chapterInfo.masterschool}
                </Badge>
              </div>
              <h1 className="text-4xl font-bold text-gray-900 mb-3">
                {chapterInfo.chapter_title}
              </h1>
              <p className="text-lg text-gray-600 mb-2">{chapterInfo.course_title}</p>
              <p className="text-gray-700">{chapterInfo.school_name}</p>
            </div>

            {/* Chapter Stats */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <BookOpen className="w-6 h-6 text-gray-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{lessons.length}</div>
                <div className="text-sm text-gray-600">Lessons</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <Clock className="w-6 h-6 text-gray-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">
                  {Math.ceil(lessons.length * 0.5)}h
                </div>
                <div className="text-sm text-gray-600">Est. Duration</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <Star className="w-6 h-6 text-gray-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">
                  {lessons.length * 10}
                </div>
                <div className="text-sm text-gray-600">XP Available</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lessons */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {lessons.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="text-6xl mb-4">📚</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Lessons Available</h3>
              <p className="text-gray-600">
                This chapter doesn't have any lessons yet.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Chapter Lessons</h2>
              <p className="text-gray-600">
                Complete the lessons below to progress through this chapter
              </p>
            </div>

            <div className="space-y-6">
              {lessons.map((lesson, index) => (
                <MinimalistLessonCard 
                  key={lesson.lesson_id} 
                  lesson={lesson}
                  isCompleted={completedLessons.includes(lesson.lesson_id)}
                  showChapterInfo={false}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MinimalistChapterPage;
