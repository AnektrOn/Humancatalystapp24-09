import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { 
  BookOpen, 
  Clock, 
  Users, 
  Star, 
  Search, 
  PlayCircle, 
  CheckCircle,
  ArrowRight,
  Filter
} from 'lucide-react';
import { courseFlowService, CourseMetadata, CourseChapter, CourseLesson } from '@/services/courseFlowService';
import { useAuth } from '@/hooks/useAuth';

interface CourseFlowDemoProps {
  className?: string;
}

export const CourseFlowDemo: React.FC<CourseFlowDemoProps> = ({ className }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [courses, setCourses] = useState<CourseMetadata[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<CourseMetadata | null>(null);
  const [chapters, setChapters] = useState<CourseChapter[]>([]);
  const [lessons, setLessons] = useState<CourseLesson[]>([]);
  const [selectedChapter, setSelectedChapter] = useState<CourseChapter | null>(null);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [view, setView] = useState<'courses' | 'chapters' | 'lessons'>('courses');

  // Load initial data
  useEffect(() => {
    loadCourses();
    if (user) {
      loadCompletedLessons();
    }
  }, [user]);

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const coursesData = await courseFlowService.getCourses({
        search: searchTerm || undefined
      });
      
      setCourses(coursesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const loadCompletedLessons = async () => {
    if (!user) return;
    
    try {
      const completed = await courseFlowService.getUserCompletedLessons(user.id);
      setCompletedLessons(completed);
    } catch (err) {
      console.error('Error loading completed lessons:', err);
    }
  };

  const handleCourseSelect = async (course: CourseMetadata) => {
    try {
      setLoading(true);
      setSelectedCourse(course);
      
      const chaptersData = await courseFlowService.getChaptersForCourse(course.course_id);
      setChapters(chaptersData);
      setView('chapters');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load chapters');
    } finally {
      setLoading(false);
    }
  };

  const handleChapterSelect = async (chapter: CourseChapter) => {
    try {
      setLoading(true);
      setSelectedChapter(chapter);
      
      const lessonsData = await courseFlowService.getLessonsForChapter(chapter.chapter_id);
      setLessons(lessonsData);
      setView('lessons');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load lessons');
    } finally {
      setLoading(false);
    }
  };

  const handleLessonComplete = async (lessonId: string) => {
    if (!user || !selectedCourse) return;
    
    try {
      await courseFlowService.markLessonComplete(user.id, lessonId, selectedCourse.course_id);
      setCompletedLessons(prev => [...prev, lessonId]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark lesson complete');
    }
  };

  const handleSearch = () => {
    loadCourses();
  };

  const handleBackToView = (targetView: 'courses' | 'chapters') => {
    setView(targetView);
    if (targetView === 'courses') {
      setSelectedCourse(null);
      setChapters([]);
      setLessons([]);
      setSelectedChapter(null);
    } else if (targetView === 'chapters') {
      setLessons([]);
      setSelectedChapter(null);
    }
  };

  const getMasterschoolColor = (masterschool: string) => {
    switch (masterschool.toLowerCase()) {
      case 'ignition': return 'bg-orange-100 text-orange-800';
      case 'insight': return 'bg-blue-100 text-blue-800';
      case 'transformation': return 'bg-purple-100 text-purple-800';
      case 'god mode': return 'bg-gold-100 text-gold-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading && !courses.length) {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">Loading...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Course Flow Demo</h2>
          <p className="text-muted-foreground">
            {view === 'courses' && 'Browse available courses'}
            {view === 'chapters' && `Chapters in ${selectedCourse?.course_title}`}
            {view === 'lessons' && `Lessons in ${selectedChapter?.chapter_title}`}
          </p>
        </div>
        
        {/* Navigation */}
        <div className="flex gap-2">
          {view !== 'courses' && (
            <Button 
              variant="outline" 
              onClick={() => handleBackToView(view === 'lessons' ? 'chapters' : 'courses')}
            >
              ← Back
            </Button>
          )}
        </div>
      </div>

      {/* Search (only on courses view) */}
      {view === 'courses' && (
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-10"
            />
          </div>
          <Button onClick={handleSearch} disabled={loading}>
            <Search className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Content */}
      {view === 'courses' && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Card key={course.course_id} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg line-clamp-2">{course.course_title}</CardTitle>
                  <Badge className={getMasterschoolColor(course.masterschool)}>
                    {course.masterschool}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {course.course_description || 'No description available'}
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-4 h-4" />
                      {course.chapter_count || 0} chapters
                    </span>
                    <span className="flex items-center gap-1">
                      <PlayCircle className="w-4 h-4" />
                      {course.total_lessons || 0} lessons
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {course.duration_hours || 0}h
                    </span>
                    <span className="flex items-center gap-1">
                      <Star className="w-4 h-4" />
                      {course.xp_threshold || 0} XP req.
                    </span>
                  </div>
                  
                  <Button 
                    onClick={() => handleCourseSelect(course)}
                    className="w-full"
                    disabled={loading}
                  >
                    View Course <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {view === 'chapters' && (
        <div className="grid gap-4 md:grid-cols-2">
          {chapters.map((chapter) => (
            <Card key={chapter.chapter_id} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Chapter {chapter.chapter_order}: {chapter.chapter_title}</span>
                  <Badge variant="secondary">{chapter.lesson_count} lessons</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Lessons: {chapter.lesson_titles.split(' | ').join(', ')}
                  </p>
                  <Button 
                    onClick={() => handleChapterSelect(chapter)}
                    className="w-full"
                    disabled={loading}
                  >
                    View Lessons <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {view === 'lessons' && (
        <div className="space-y-4">
          {lessons.map((lesson) => {
            const isCompleted = completedLessons.includes(lesson.lesson_id);
            
            return (
              <Card key={lesson.lesson_id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      {isCompleted ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <PlayCircle className="w-5 h-5 text-blue-600" />
                      )}
                      {lesson.lesson_title}
                    </span>
                    {isCompleted && <Badge variant="default">Completed</Badge>}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                      {lesson.lesson_content || 'No content preview available'}
                    </p>
                    <div className="flex gap-2">
                      <Button 
                        onClick={() => navigate(`/app/courses/${lesson.course_id}/lesson/${lesson.lesson_id}`)}
                        className="flex-1"
                      >
                        {isCompleted ? 'Review Lesson' : 'Start Lesson'}
                      </Button>
                      {!isCompleted && user && (
                        <Button 
                          variant="outline"
                          onClick={() => handleLessonComplete(lesson.lesson_id)}
                        >
                          Mark Complete
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Empty States */}
      {!loading && (
        <>
          {view === 'courses' && courses.length === 0 && (
            <div className="text-center py-12">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No courses found</h3>
              <p className="text-muted-foreground">Try adjusting your search terms or check back later.</p>
            </div>
          )}
          
          {view === 'chapters' && chapters.length === 0 && (
            <div className="text-center py-12">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No chapters available</h3>
              <p className="text-muted-foreground">This course doesn't have any chapters yet.</p>
            </div>
          )}
          
          {view === 'lessons' && lessons.length === 0 && (
            <div className="text-center py-12">
              <PlayCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No lessons available</h3>
              <p className="text-muted-foreground">This chapter doesn't have any lessons yet.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};
