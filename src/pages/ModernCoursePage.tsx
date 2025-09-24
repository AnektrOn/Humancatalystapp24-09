import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, PlayCircle, CheckCircle, Clock, Users, Calendar, BookOpen, Target, Zap, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { courseServiceNew } from '@/services/courseServiceNew';
import { useAuth } from '@/hooks/useAuth';
import { ProcessedCourse, ProcessedChapter } from '@/types/courseNew';

const ModernCoursePage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [course, setCourse] = useState<ProcessedCourse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (courseId && user) {
      loadCourse();
    }
  }, [courseId, user]);

  const loadCourse = async () => {
    try {
      setLoading(true);
      const courseData = await courseServiceNew.getCourseById(parseInt(courseId!), user!.id);
      setCourse(courseData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load course');
    } finally {
      setLoading(false);
    }
  };

  const handleLessonClick = (lessonId: string) => {
    navigate(`/app/courses/${courseId}/lesson/${lessonId}`);
  };

  const handleBackToCourses = () => {
    navigate('/app/courses');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin mx-auto" />
          <p className="text-gray-600 font-medium">Loading course...</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
            <Target className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Course Not Found</h2>
          <p className="text-gray-600">The course you're looking for doesn't exist.</p>
          <Button onClick={handleBackToCourses} className="mt-4">
            Back to Courses
          </Button>
        </div>
      </div>
    );
  }

  const getDifficultyColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'beginner': return 'bg-green-100 text-green-700 border-green-200';
      case 'intermediate': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'advanced': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const getStatusColor = (chapter: ProcessedChapter) => {
    if (chapter.progress >= 100) return 'bg-green-500';
    if (chapter.progress > 0) return 'bg-blue-500';
    return 'bg-gray-300';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleBackToCourses}
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Courses
            </Button>
            <div className="h-6 w-px bg-gray-300" />
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 truncate">
                {course.title}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {course.school_name} • {course.masterschool}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Course Overview */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Course Info Card */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl font-bold text-gray-900 mb-2">
                      Course Overview
                    </CardTitle>
                    <p className="text-gray-600 leading-relaxed mb-4">
                      {course.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Badge className={`${getDifficultyColor(course.difficulty_level)} border font-medium`}>
                        {course.difficulty_level}
                      </Badge>
                      <Badge variant="outline" className="font-medium">
                        {course.topic}
                      </Badge>
                    </div>
                  </div>
                  <div className="ml-6 text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-2">
                      <BookOpen className="w-8 h-8 text-blue-600" />
                    </div>
                    <p className="text-xs text-gray-500 font-medium">COURSE</p>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Chapters Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Course Content</h2>
                <Badge variant="outline" className="font-medium">
                  {course.chapters?.length || 0} Chapters
                </Badge>
              </div>
              
              <div className="grid gap-4">
                {course.chapters?.map((chapter, index) => (
                  <Card key={chapter.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        {/* Chapter Icon */}
                        <div className="flex-shrink-0">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getStatusColor(chapter)}`}>
                            {chapter.progress >= 100 ? (
                              <CheckCircle className="w-6 h-6 text-white" />
                            ) : (
                              <span className="text-white font-bold">{index + 1}</span>
                            )}
                          </div>
                        </div>
                        
                        {/* Chapter Content */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">
                            {chapter.title}
                          </h3>
                          <p className="text-sm text-gray-600 mb-3">
                            {chapter.description || `Chapter ${index + 1} content`}
                          </p>
                          
                          {/* Progress */}
                          <div className="mb-4">
                            <div className="flex items-center justify-between text-sm mb-1">
                              <span className="text-gray-600">Progress</span>
                              <span className="font-medium text-gray-900">
                                {Math.round(chapter.progress)}%
                              </span>
                            </div>
                            <Progress value={chapter.progress} className="h-2" />
                          </div>
                          
                          {/* Lessons Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {chapter.lessons?.slice(0, 4).map((lesson) => (
                              <button
                                key={lesson.id}
                                onClick={() => handleLessonClick(lesson.id)}
                                className="flex items-center space-x-2 p-2 text-left rounded-lg hover:bg-gray-50 transition-colors group"
                              >
                                <div className="flex-shrink-0">
                                  {lesson.completed ? (
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                  ) : (
                                    <PlayCircle className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
                                  )}
                                </div>
                                <span className="text-sm text-gray-700 group-hover:text-gray-900 truncate">
                                  {lesson.title}
                                </span>
                              </button>
                            ))}
                            {(chapter.lessons?.length || 0) > 4 && (
                              <div className="text-xs text-gray-500 p-2">
                                +{(chapter.lessons?.length || 0) - 4} more lessons
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Chapter Stats */}
                        <div className="flex-shrink-0 text-right space-y-2">
                          <div className="text-xs text-gray-500">
                            {chapter.lessons?.length || 0} lessons
                          </div>
                          <div className="text-xs text-gray-500">
                            {chapter.estimatedTime || 0}min
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Progress Card */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold text-gray-900">
                  Your Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-1">
                    {Math.round(course.progress || 0)}%
                  </div>
                  <p className="text-sm text-gray-600">Course Complete</p>
                </div>
                <Progress value={course.progress || 0} className="h-3" />
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="text-center">
                    <div className="text-xl font-bold text-gray-900">
                      {course.completedLessons || 0}
                    </div>
                    <p className="text-xs text-gray-600">Completed</p>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-gray-900">
                      {course.totalLessons || 0}
                    </div>
                    <p className="text-xs text-gray-600">Total Lessons</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Course Stats */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold text-gray-900">
                  Course Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {course.duration_hours} hours
                    </p>
                    <p className="text-xs text-gray-600">Estimated duration</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Zap className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {course.xp_threshold} XP
                    </p>
                    <p className="text-xs text-gray-600">Experience points</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Star className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {course.masterschool}
                    </p>
                    <p className="text-xs text-gray-600">Master School</p>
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
                <Button className="w-full" size="sm">
                  <PlayCircle className="w-4 h-4 mr-2" />
                  Continue Learning
                </Button>
                <Button variant="outline" className="w-full" size="sm">
                  <BookOpen className="w-4 h-4 mr-2" />
                  View All Lessons
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModernCoursePage;
