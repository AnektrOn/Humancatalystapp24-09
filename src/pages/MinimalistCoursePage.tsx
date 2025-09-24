import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock, Users, Star, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MinimalistChapterCard } from '@/components/courses/MinimalistChapterCard';
import { courseServiceFixed } from '@/services/courseServiceFixed';

interface Course {
  course_id: number;
  course_title: string;
  course_description: string;
  school_name: string;
  masterschool: string;
  difficulty_level: string;
  topic: string;
  duration_hours: number;
  xp_threshold: number;
  status: string;
  created_at: string;
}

interface Chapter {
  course_id: number;
  course_title: string;
  chapter_id: string;
  chapter_title: string;
  chapter_order: number;
  lesson_count: number;
  lesson_titles: string;
}

const MinimalistCoursePage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (courseId) {
      loadCourseData();
    }
  }, [courseId]);

  const loadCourseData = async () => {
    try {
      setLoading(true);
      
      // Load course metadata
      const courseData = await courseServiceFixed.getCourse(parseInt(courseId!));
      if (!courseData) {
        throw new Error('Course not found');
      }
      setCourse(courseData);

      // Load chapters for this course
      const chaptersData = await courseServiceFixed.getChaptersForCourse(parseInt(courseId!));
      setChapters(chaptersData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load course');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-gray-900 rounded-full animate-spin mx-auto" />
          <div className="text-lg text-gray-600">Loading course...</div>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <div className="text-4xl mb-4">⚠️</div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Course Not Found</h2>
            <p className="text-gray-600 mb-4">
              {error || 'The course you\'re looking for doesn\'t exist.'}
            </p>
            <Button onClick={() => navigate('/app/courses')} className="w-full">
              Back to Courses
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalLessons = chapters.reduce((sum, chapter) => sum + chapter.lesson_count, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={() => navigate('/app/courses')}
            className="mb-6 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Courses
          </Button>

          {/* Course Header */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="secondary" className="text-sm px-3 py-1">
                  {course.masterschool}
                </Badge>
                <Badge variant="outline" className="text-sm px-3 py-1">
                  {course.difficulty_level}
                </Badge>
              </div>
              <h1 className="text-4xl font-bold text-gray-900 mb-3">
                {course.course_title}
              </h1>
              <p className="text-lg text-gray-600 mb-2">{course.school_name}</p>
              <p className="text-gray-700 leading-relaxed max-w-3xl">
                {course.topic}
              </p>
            </div>

            {/* Course Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <BookOpen className="w-6 h-6 text-gray-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{chapters.length}</div>
                <div className="text-sm text-gray-600">Chapters</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <Users className="w-6 h-6 text-gray-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{totalLessons}</div>
                <div className="text-sm text-gray-600">Lessons</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <Clock className="w-6 h-6 text-gray-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{course.duration_hours}h</div>
                <div className="text-sm text-gray-600">Duration</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <Star className="w-6 h-6 text-gray-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{course.xp_threshold}</div>
                <div className="text-sm text-gray-600">XP Reward</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chapters */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {chapters.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="text-6xl mb-4">📚</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Chapters Available</h3>
              <p className="text-gray-600">
                This course doesn't have any chapters yet.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Course Chapters</h2>
              <p className="text-gray-600">
                Explore the chapters below to start your learning journey
              </p>
            </div>

            <div className="space-y-6">
              {chapters.map((chapter) => (
                <MinimalistChapterCard 
                  key={chapter.chapter_id} 
                  chapter={chapter}
                  showLessonPreview={true}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MinimalistCoursePage;
