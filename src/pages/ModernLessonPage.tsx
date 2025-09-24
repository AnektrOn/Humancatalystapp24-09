import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle, 
  Circle, 
  Bookmark, 
  BookmarkCheck, 
  Lightbulb, 
  Target, 
  Zap, 
  Clock,
  PlayCircle,
  PauseCircle,
  RotateCcw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { courseServiceNew } from '@/services/courseServiceNew';
import { CourseContent } from '@/types/courseNew';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

const ModernLessonPage: React.FC = () => {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [lesson, setLesson] = useState<CourseContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [readingTime, setReadingTime] = useState(0);
  const [timeSpent, setTimeSpent] = useState(0);

  useEffect(() => {
    if (lessonId && courseId) {
      loadLesson();
    }
  }, [lessonId, courseId]);

  useEffect(() => {
    // Reading time tracker
    const interval = setInterval(() => {
      setTimeSpent(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const loadLesson = async () => {
    try {
      setLoading(true);
      const lessonData = await courseServiceNew.getLessonContent(lessonId!);
      setLesson(lessonData);
      
      // Calculate estimated reading time
      if (lessonData?.lesson_content) {
        const wordCount = lessonData.lesson_content.split(' ').length;
        setReadingTime(Math.ceil(wordCount / 200)); // 200 words per minute
      }
      
      if (lessonData && user) {
        // Check if lesson is bookmarked
        const { data: bookmark } = await supabase
          .from('user_lesson_bookmarks')
          .select('id')
          .eq('user_id', user.id)
          .eq('lesson_id', lessonId!)
          .single();
        
        setIsBookmarked(!!bookmark);
        
        // Check if lesson is completed
        const { data: progress } = await supabase
          .from('user_lesson_progress')
          .select('completed')
          .eq('user_id', user.id)
          .eq('lesson_id', lessonId!)
          .single();
        
        setIsCompleted(progress?.completed || false);
      }
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load lesson');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkComplete = async () => {
    if (!user || !lesson) return;
    
    try {
      const { error } = await supabase
        .from('user_lesson_progress')
        .upsert({
          user_id: user.id,
          lesson_id: lesson.lesson_id,
          completed: !isCompleted,
          progress_percentage: !isCompleted ? 100 : 0,
          time_spent_minutes: Math.floor(timeSpent / 60)
        });
      
      if (error) throw error;
      setIsCompleted(!isCompleted);
    } catch (err) {
      console.error('Error updating progress:', err);
    }
  };

  const handleBookmark = async () => {
    if (!user || !lesson) return;
    
    try {
      if (isBookmarked) {
        const { error } = await supabase
          .from('user_lesson_bookmarks')
          .delete()
          .eq('user_id', user.id)
          .eq('lesson_id', lesson.lesson_id);
        
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('user_lesson_bookmarks')
          .insert({
            user_id: user.id,
            lesson_id: lesson.lesson_id
          });
        
        if (error) throw error;
      }
      
      setIsBookmarked(!isBookmarked);
    } catch (err) {
      console.error('Error updating bookmark:', err);
    }
  };

  const handleBackToCourse = () => {
    navigate(`/app/courses/${courseId}`);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin mx-auto" />
          <p className="text-gray-600 font-medium">Loading lesson...</p>
        </div>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
            <Target className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Lesson Not Found</h2>
          <p className="text-gray-600">The lesson you're looking for doesn't exist.</p>
          <Button onClick={handleBackToCourse} className="mt-4">
            Back to Course
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleBackToCourse}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Course
              </Button>
              <div className="h-6 w-px bg-gray-300" />
              <div>
                <h1 className="text-lg font-semibold text-gray-900 truncate max-w-md">
                  {lesson.lesson_title}
                </h1>
                <p className="text-sm text-gray-500">
                  {lesson.attached_to_chapter}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Clock className="w-4 h-4" />
                <span>{formatTime(timeSpent)}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBookmark}
                className="text-gray-600 hover:text-gray-900"
              >
                {isBookmarked ? (
                  <BookmarkCheck className="w-4 h-4" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )}
              </Button>
              <Button
                onClick={handleMarkComplete}
                size="sm"
                className={isCompleted ? "bg-green-600 hover:bg-green-700" : ""}
              >
                {isCompleted ? (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Completed
                  </>
                ) : (
                  <>
                    <Circle className="w-4 h-4 mr-2" />
                    Mark Complete
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Hook Section */}
            {lesson.the_hook && (
              <Card className="border-0 shadow-sm bg-gradient-to-r from-blue-50 to-indigo-50">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                        <Lightbulb className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        The Hook
                      </h3>
                      <p className="text-gray-700 leading-relaxed">
                        {lesson.the_hook}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Key Terms */}
            {(lesson.key_terms_1 || lesson.key_terms_2) && (
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="w-5 h-5 text-orange-500" />
                    <span>Key Terms</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {lesson.key_terms_1 && (
                    <div className="border-l-4 border-orange-400 pl-4">
                      <h4 className="font-semibold text-gray-900 mb-1">
                        {lesson.key_terms_1}
                      </h4>
                      <p className="text-gray-600 text-sm">
                        {lesson.key_terms_1_def}
                      </p>
                    </div>
                  )}
                  {lesson.key_terms_2 && (
                    <div className="border-l-4 border-orange-400 pl-4">
                      <h4 className="font-semibold text-gray-900 mb-1">
                        {lesson.key_terms_2}
                      </h4>
                      <p className="text-gray-600 text-sm">
                        {lesson.key_terms_2_def}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Core Concepts */}
            {(lesson.core_concepts_1 || lesson.core_concepts_2) && (
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center space-x-2">
                    <Zap className="w-5 h-5 text-purple-500" />
                    <span>Core Concepts</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {lesson.core_concepts_1 && (
                    <div className="bg-purple-50 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-2">
                        {lesson.core_concepts_1}
                      </h4>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {lesson.core_concepts_1_def}
                      </p>
                    </div>
                  )}
                  {lesson.core_concepts_2 && (
                    <div className="bg-purple-50 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-2">
                        {lesson.core_concepts_2}
                      </h4>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {lesson.core_concepts_2_def}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Synthesis */}
            {lesson.synthesis && (
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="w-5 h-5 text-green-500" />
                    <span>Synthesis</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 leading-relaxed">
                    {lesson.synthesis}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Connect to Your Life */}
            {lesson.connect_to_your_life && (
              <Card className="border-0 shadow-sm bg-gradient-to-r from-green-50 to-emerald-50">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                        <Target className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Connect to Your Life
                      </h3>
                      <p className="text-gray-700 leading-relaxed">
                        {lesson.connect_to_your_life}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Key Takeaways */}
            {(lesson.key_takeaways_1 || lesson.key_takeaways_2) && (
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-blue-500" />
                    <span>Key Takeaways</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {lesson.key_takeaways_1 && (
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {lesson.key_takeaways_1}
                      </p>
                    </div>
                  )}
                  {lesson.key_takeaways_2 && (
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {lesson.key_takeaways_2}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Progress Card */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold text-gray-900">
                  Lesson Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className={`text-3xl font-bold mb-1 ${isCompleted ? 'text-green-600' : 'text-gray-400'}`}>
                    {isCompleted ? '100%' : '0%'}
                  </div>
                  <p className="text-sm text-gray-600">Complete</p>
                </div>
                <Progress value={isCompleted ? 100 : 0} className="h-3" />
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-900">
                      {readingTime}min
                    </div>
                    <p className="text-xs text-gray-600">Est. Time</p>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-900">
                      {Math.floor(timeSpent / 60)}min
                    </div>
                    <p className="text-xs text-gray-600">Time Spent</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold text-gray-900">
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  onClick={handleMarkComplete}
                  className="w-full" 
                  size="sm"
                  variant={isCompleted ? "outline" : "default"}
                >
                  {isCompleted ? (
                    <>
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Mark Incomplete
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark Complete
                    </>
                  )}
                </Button>
                <Button 
                  onClick={handleBookmark}
                  variant="outline" 
                  className="w-full" 
                  size="sm"
                >
                  {isBookmarked ? (
                    <>
                      <BookmarkCheck className="w-4 h-4 mr-2" />
                      Bookmarked
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4 mr-2" />
                      Bookmark
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Navigation */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold text-gray-900">
                  Navigation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Previous Lesson
                </Button>
                <Button className="w-full" size="sm">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Next Lesson
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModernLessonPage;
