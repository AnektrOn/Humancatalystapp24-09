import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  BookOpen, 
  Clock, 
  Users, 
  Star, 
  Play,
  ChevronRight,
  Trophy,
  Zap,
  Lock,
  CheckCircle,
  Circle,
  ArrowLeft,
  GraduationCap,
  Flame,
  Eye,
  Crown,
  Sparkles
} from 'lucide-react';
import { Course, Chapter, Lesson } from '@/types/elearning';
import { useUserProgress } from '@/hooks/useUserProgress';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

// School Level Configuration
const SCHOOL_LEVELS = {
  ignition: {
    name: 'School of Ignition',
    icon: Flame,
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/10',
    gradient: 'from-orange-500 to-red-500'
  },
  insight: {
    name: 'School of Insight',
    icon: Eye,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
    gradient: 'from-blue-500 to-indigo-500'
  },
  transformation: {
    name: 'School of Transformation',
    icon: Crown,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
    gradient: 'from-purple-500 to-pink-500'
  },
  godhood: {
    name: 'School of Godhood',
    icon: Sparkles,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
    gradient: 'from-yellow-500 to-amber-500'
  }
};

const CourseSingle = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());

  const { progress } = useUserProgress();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Mock data for demonstration
  const mockCourse: Course = {
    id: courseId || 'ign-1',
    title: 'Foundation of Awareness',
    description: 'Learn the basics of psychological manipulation recognition and defense. This comprehensive course will teach you how to identify manipulation tactics, protect yourself from psychological attacks, and develop a strong foundation of self-awareness.',
    difficulty: 'beginner',
    duration_hours: 2,
    xp_reward: 500,
    is_published: true,
    order_index: 1,
    completed: false,
    school: 'ignition',
    instructor: 'Master Veilkeeper',
    thumbnail_url: '/api/placeholder/800/400',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  const mockChapters: Chapter[] = [
    {
      id: 'ch-1',
      title: 'Introduction to Manipulation',
      description: 'Understanding the basics of psychological manipulation',
      course_id: courseId || 'ign-1',
      order_index: 1,
      completed: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'ch-2',
      title: 'Recognizing Manipulation Tactics',
      description: 'Learn to identify common manipulation techniques',
      course_id: courseId || 'ign-1',
      order_index: 2,
      completed: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'ch-3',
      title: 'Building Defenses',
      description: 'Develop psychological defenses and boundaries',
      course_id: courseId || 'ign-1',
      order_index: 3,
      completed: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  const mockLessons: Lesson[] = [
    {
      id: 'l-1',
      title: 'What is Psychological Manipulation?',
      content: 'Introduction to the concept of psychological manipulation and its prevalence in modern society.',
      chapter_id: 'ch-1',
      course_id: courseId || 'ign-1',
      order_index: 1,
      xp_reward: 50,
      completed: false,
      duration_minutes: 15,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'l-2',
      title: 'Common Manipulation Techniques',
      content: 'Explore the most common manipulation techniques used by manipulators.',
      chapter_id: 'ch-1',
      course_id: courseId || 'ign-1',
      order_index: 2,
      xp_reward: 75,
      completed: false,
      duration_minutes: 20,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'l-3',
      title: 'Gaslighting Recognition',
      content: 'Learn to identify gaslighting and other subtle manipulation tactics.',
      chapter_id: 'ch-2',
      course_id: courseId || 'ign-1',
      order_index: 1,
      xp_reward: 100,
      completed: false,
      duration_minutes: 25,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'l-4',
      title: 'Emotional Blackmail',
      content: 'Understanding emotional blackmail and how to respond to it.',
      chapter_id: 'ch-2',
      course_id: courseId || 'ign-1',
      order_index: 2,
      xp_reward: 100,
      completed: false,
      duration_minutes: 30,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'l-5',
      title: 'Setting Boundaries',
      content: 'Learn how to set and maintain healthy psychological boundaries.',
      chapter_id: 'ch-3',
      course_id: courseId || 'ign-1',
      order_index: 1,
      xp_reward: 125,
      completed: false,
      duration_minutes: 35,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'l-6',
      title: 'Building Self-Awareness',
      content: 'Develop self-awareness as your primary defense against manipulation.',
      chapter_id: 'ch-3',
      course_id: courseId || 'ign-1',
      order_index: 2,
      xp_reward: 150,
      completed: false,
      duration_minutes: 40,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  useEffect(() => {
    const fetchCourseData = async () => {
      setLoading(true);
      try {
        // Fetch course data from Supabase
        const { data: courseData, error: courseError } = await supabase
          .from('courses')
          .select('*')
          .eq('id', courseId)
          .single();

        if (courseError) {
          console.error('Error fetching course:', courseError);
          // Use mock data as fallback
          setCourse(mockCourse);
        } else {
          setCourse(courseData);
        }

        // Fetch chapters
        const { data: chaptersData, error: chaptersError } = await supabase
          .from('chapters')
          .select('*')
          .eq('course_id', courseId)
          .order('order_index');

        if (chaptersError) {
          console.error('Error fetching chapters:', chaptersError);
          setChapters(mockChapters);
        } else {
          setChapters(chaptersData || mockChapters);
        }

        // Fetch lessons
        const { data: lessonsData, error: lessonsError } = await supabase
          .from('lessons')
          .select('*')
          .eq('course_id', courseId)
          .order('order_index');

        if (lessonsError) {
          console.error('Error fetching lessons:', lessonsError);
          setLessons(mockLessons);
        } else {
          setLessons(lessonsData || mockLessons);
        }

      } catch (error) {
        console.error('Error fetching course data:', error);
        // Use mock data as fallback
        setCourse(mockCourse);
        setChapters(mockChapters);
        setLessons(mockLessons);
      } finally {
        setLoading(false);
      }
    };

    if (courseId) {
      fetchCourseData();
    }
  }, [courseId]);

  const toggleChapter = (chapterId: string) => {
    const newExpanded = new Set(expandedChapters);
    if (newExpanded.has(chapterId)) {
      newExpanded.delete(chapterId);
    } else {
      newExpanded.add(chapterId);
    }
    setExpandedChapters(newExpanded);
  };

  const getLessonsForChapter = (chapterId: string) => {
    return lessons.filter(lesson => lesson.chapter_id === chapterId);
  };

  const getCourseProgress = () => {
    const totalLessons = lessons.length;
    const completedLessons = lessons.filter(lesson => lesson.completed).length;
    return totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;
  };

  const getSchoolInfo = (school: string) => {
    return SCHOOL_LEVELS[school as keyof typeof SCHOOL_LEVELS] || SCHOOL_LEVELS.ignition;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Course Not Found</h1>
          <p className="text-muted-foreground mb-4">The course you're looking for doesn't exist.</p>
          <Button asChild>
            <Link to="/courses">Back to Courses</Link>
          </Button>
        </div>
      </div>
    );
  }

  const schoolInfo = getSchoolInfo(course.school);
  const Icon = schoolInfo.icon;
  const progressPercentage = getCourseProgress();

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <Button variant="ghost" asChild className="mb-4">
          <Link to="/courses" className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Courses
          </Link>
        </Button>
        
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center bg-gradient-to-r ${schoolInfo.gradient}`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">{course.title}</h1>
            <p className="text-muted-foreground">{schoolInfo.name}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Course Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Course Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">{course.description}</p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{chapters.length}</div>
                  <div className="text-sm text-muted-foreground">Chapters</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{lessons.length}</div>
                  <div className="text-sm text-muted-foreground">Lessons</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{course.duration_hours}h</div>
                  <div className="text-sm text-muted-foreground">Duration</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{course.xp_reward}</div>
                  <div className="text-sm text-muted-foreground">XP Reward</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Course Content */}
          <Card>
            <CardHeader>
              <CardTitle>Course Content</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {chapters.map((chapter) => {
                  const chapterLessons = getLessonsForChapter(chapter.id);
                  const completedLessons = chapterLessons.filter(lesson => lesson.completed).length;
                  const isExpanded = expandedChapters.has(chapter.id);
                  
                  return (
                    <div key={chapter.id} className="border rounded-lg">
                      <button
                        onClick={() => toggleChapter(chapter.id)}
                        className="w-full p-4 text-left flex items-center justify-between hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            completedLessons === chapterLessons.length ? 'bg-green-100 text-green-600' : 'bg-muted'
                          }`}>
                            {completedLessons === chapterLessons.length ? (
                              <CheckCircle className="w-4 h-4" />
                            ) : (
                              <span className="text-sm font-medium">{chapter.order_index}</span>
                            )}
                          </div>
                          <div>
                            <h3 className="font-medium">{chapter.title}</h3>
                            <p className="text-sm text-muted-foreground">{chapter.description}</p>
                            <p className="text-xs text-muted-foreground">
                              {completedLessons} of {chapterLessons.length} lessons completed
                            </p>
                          </div>
                        </div>
                        <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                      </button>
                      
                      {isExpanded && (
                        <div className="border-t bg-muted/20">
                          {chapterLessons.map((lesson) => (
                            <div key={lesson.id} className="p-4 border-b last:border-b-0">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                                    lesson.completed ? 'bg-green-100 text-green-600' : 'bg-muted'
                                  }`}>
                                    {lesson.completed ? (
                                      <CheckCircle className="w-3 h-3" />
                                    ) : (
                                      <Circle className="w-3 h-3" />
                                    )}
                                  </div>
                                  <div>
                                    <h4 className="font-medium">{lesson.title}</h4>
                                    <p className="text-sm text-muted-foreground">{lesson.content}</p>
                                    <div className="flex items-center gap-4 mt-1">
                                      <span className="text-xs text-muted-foreground">
                                        <Clock className="w-3 h-3 inline mr-1" />
                                        {lesson.duration_minutes} min
                                      </span>
                                      <span className="text-xs text-muted-foreground">
                                        <Zap className="w-3 h-3 inline mr-1" />
                                        {lesson.xp_reward} XP
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <Button
                                  size="sm"
                                  variant={lesson.completed ? "outline" : "default"}
                                  onClick={() => navigate(`/lessons/${lesson.id}`)}
                                >
                                  {lesson.completed ? 'Review' : 'Start'}
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Progress Card */}
          <Card>
            <CardHeader>
              <CardTitle>Your Progress</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Course Progress</span>
                  <span>{Math.round(progressPercentage)}%</span>
                </div>
                <Progress value={progressPercentage} className="w-full" />
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary">
                    {lessons.filter(l => l.completed).length}
                  </div>
                  <div className="text-xs text-muted-foreground">Completed</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary">
                    {lessons.filter(l => !l.completed).length}
                  </div>
                  <div className="text-xs text-muted-foreground">Remaining</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Course Info */}
          <Card>
            <CardHeader>
              <CardTitle>Course Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">{course.instructor}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">{course.duration_hours} hours total</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">{course.xp_reward} XP available</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">Difficulty: {course.difficulty}</span>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardContent className="p-4">
              <Button 
                className="w-full mb-3"
                onClick={() => {
                  const firstLesson = lessons.find(l => !l.completed) || lessons[0];
                  if (firstLesson) {
                    navigate(`/lessons/${firstLesson.id}`);
                  }
                }}
                disabled={lessons.length === 0}
              >
                <Play className="w-4 h-4 mr-2" />
                {lessons.some(l => !l.completed) ? 'Continue Learning' : 'Review Course'}
              </Button>
              <Button 
                variant="outline" 
                className="w-full"
                disabled={!course.completed}
              >
                <Trophy className="w-4 h-4 mr-2" />
                View Certificate
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CourseSingle;