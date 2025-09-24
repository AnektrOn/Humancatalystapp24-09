import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useUserRole } from '@/hooks/useUserRole';
import { useNavigate } from 'react-router-dom';
import { 
  BookOpen, 
  Plus, 
  Edit3, 
  Trash2, 
  Eye, 
  EyeOff,
  Save,
  PlayCircle,
  FileText,
  HelpCircle,
  ArrowLeft
} from 'lucide-react';

interface Course {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  instructor: string;
  duration_hours: number;
  xp_reward: number;
  is_published: boolean;
  thumbnail_url?: string;
  created_at: string;
}

interface Lesson {
  id: string;
  title: string;
  content: string;
  video_url?: string;
  order_index: number;
  duration_minutes: number;
  xp_reward: number;
  course_id: string;
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  lesson_id: string;
  time_limit_minutes?: number;
  passing_score: number;
  xp_reward: number;
  questions: string[];
}

export default function AdminCourseCreator() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [activeTab, setActiveTab] = useState('courses');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Form states
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    difficulty: 'beginner',
    instructor: '',
    duration_hours: 0,
    xp_reward: 100,
    is_published: false,
    thumbnail_url: ''
  });

  const [lessonForm, setLessonForm] = useState({
    title: '',
    content: '',
    video_url: '',
    duration_minutes: 0,
    xp_reward: 25,
    order_index: 0
  });

  const [quizForm, setQuizForm] = useState({
    title: '',
    description: '',
    time_limit_minutes: 30,
    passing_score: 70,
    xp_reward: 50
  });

  const { toast } = useToast();
  const { isAdmin } = useUserRole();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAdmin) {
      navigate('/app');
      return;
    }
    loadCourses();
  }, [isAdmin, navigate]);

  const loadCourses = async () => {
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCourses(data || []);
    } catch (error) {
      console.error('Error loading courses:', error);
      toast({
        title: "Error",
        description: "Failed to load courses",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const loadCourseContent = async (courseId: string) => {
    try {
      // Load lessons
      const { data: lessonsData, error: lessonsError } = await supabase
        .from('lessons')
        .select('*')
        .eq('course_id', courseId)
        .order('order_index');

      if (lessonsError) throw lessonsError;
      setLessons(lessonsData || []);

      // Load quizzes
      const { data: quizzesData, error: quizzesError } = await supabase
        .from('quizzes')
        .select('*')
        .in('lesson_id', (lessonsData || []).map(l => l.id));

      if (quizzesError) throw quizzesError;
      setQuizzes(quizzesData || []);
    } catch (error) {
      console.error('Error loading course content:', error);
      toast({
        title: "Error",
        description: "Failed to load course content",
        variant: "destructive"
      });
    }
  };

  const saveCourse = async () => {
    setSaving(true);
    try {
      const { data: course, error } = await supabase
        .from('courses')
        .insert([courseForm])
        .select()
        .single();

      if (error) throw error;

      // Create a default chapter for the course
      const { error: chapterError } = await supabase
        .from('chapters')
        .insert([{
          course_id: course.id,
          title: 'Chapter 1',
          description: 'Introduction to the course',
          order_index: 1
        }]);

      if (chapterError) {
        console.error('Error creating default chapter:', chapterError);
        // Don't throw here, as the course was created successfully
      }

      toast({
        title: "Success",
        description: "Course created successfully with a default chapter"
      });

      setCourseForm({
        title: '',
        description: '',
        difficulty: 'beginner',
        instructor: '',
        duration_hours: 0,
        xp_reward: 100,
        is_published: false,
        thumbnail_url: ''
      });

      await loadCourses();
    } catch (error) {
      console.error('Error saving course:', error);
      toast({
        title: "Error",
        description: "Failed to save course",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const saveLesson = async () => {
    if (!selectedCourse) return;
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from('lessons')
        .insert([{
          ...lessonForm,
          course_id: selectedCourse.id
        }]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Lesson created successfully"
      });

      setLessonForm({
        title: '',
        content: '',
        video_url: '',
        duration_minutes: 0,
        xp_reward: 25,
        order_index: lessons.length
      });

      await loadCourseContent(selectedCourse.id);
    } catch (error) {
      console.error('Error saving lesson:', error);
      toast({
        title: "Error",
        description: "Failed to save lesson",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleCoursePublish = async (courseId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('courses')
        .update({ is_published: !currentStatus })
        .eq('id', courseId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Course ${!currentStatus ? 'published' : 'unpublished'}`
      });

      await loadCourses();
    } catch (error) {
      console.error('Error updating course:', error);
      toast({
        title: "Error",
        description: "Failed to update course",
        variant: "destructive"
      });
    }
  };

  const deleteCourse = async (courseId: string) => {
    if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('courses')
        .delete()
        .eq('id', courseId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Course deleted successfully"
      });

      if (selectedCourse?.id === courseId) {
        setSelectedCourse(null);
        setLessons([]);
        setQuizzes([]);
      }

      await loadCourses();
    } catch (error) {
      console.error('Error deleting course:', error);
      toast({
        title: "Error",
        description: "Failed to delete course",
        variant: "destructive"
      });
    }
  };

  if (!isAdmin) {
    return null;
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading course creator...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-6">
        <div className="flex items-center gap-4 mb-4">
          <Button variant="ghost" onClick={() => navigate('/admin')} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Admin
          </Button>
        </div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent mb-2">
          Course Creator
        </h1>
        <p className="text-muted-foreground text-lg">
          Create and manage courses, lessons, and quizzes
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="courses" className="gap-2">
            <BookOpen className="h-4 w-4" />
            Courses
          </TabsTrigger>
          <TabsTrigger value="lessons" className="gap-2" disabled={!selectedCourse}>
            <PlayCircle className="h-4 w-4" />
            Lessons
          </TabsTrigger>
          <TabsTrigger value="quizzes" className="gap-2" disabled={!selectedCourse}>
            <HelpCircle className="h-4 w-4" />
            Quizzes
          </TabsTrigger>
        </TabsList>

        {/* Courses Tab */}
        <TabsContent value="courses" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Create Course Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Create New Course
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Course Title</Label>
                  <Input
                    id="title"
                    value={courseForm.title}
                    onChange={(e) => setCourseForm(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter course title"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={courseForm.description}
                    onChange={(e) => setCourseForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Enter course description"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="difficulty">Difficulty</Label>
                    <Select
                      value={courseForm.difficulty}
                      onValueChange={(value) => setCourseForm(prev => ({ ...prev, difficulty: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beginner">Beginner</SelectItem>
                        <SelectItem value="intermediate">Intermediate</SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="instructor">Instructor</Label>
                    <Input
                      id="instructor"
                      value={courseForm.instructor}
                      onChange={(e) => setCourseForm(prev => ({ ...prev, instructor: e.target.value }))}
                      placeholder="Instructor name"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration (hours)</Label>
                    <Input
                      id="duration"
                      type="number"
                      value={courseForm.duration_hours}
                      onChange={(e) => setCourseForm(prev => ({ ...prev, duration_hours: parseInt(e.target.value) || 0 }))}
                      min="0"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="xp">XP Reward</Label>
                    <Input
                      id="xp"
                      type="number"
                      value={courseForm.xp_reward}
                      onChange={(e) => setCourseForm(prev => ({ ...prev, xp_reward: parseInt(e.target.value) || 0 }))}
                      min="0"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="thumbnail">Thumbnail URL (optional)</Label>
                  <Input
                    id="thumbnail"
                    value={courseForm.thumbnail_url}
                    onChange={(e) => setCourseForm(prev => ({ ...prev, thumbnail_url: e.target.value }))}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="published"
                    checked={courseForm.is_published}
                    onCheckedChange={(checked) => setCourseForm(prev => ({ ...prev, is_published: checked }))}
                  />
                  <Label htmlFor="published">Publish immediately</Label>
                </div>

                <Button 
                  onClick={saveCourse} 
                  disabled={saving || !courseForm.title}
                  className="w-full"
                >
                  {saving ? 'Creating...' : 'Create Course'}
                </Button>
              </CardContent>
            </Card>

            {/* Existing Courses */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Existing Courses ({courses.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {courses.map((course) => (
                    <div key={course.id} className="p-4 border rounded-lg space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-medium">{course.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">{course.description}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline">{course.difficulty}</Badge>
                            <Badge variant="secondary">{course.xp_reward} XP</Badge>
                            <Badge variant={course.is_published ? "default" : "secondary"}>
                              {course.is_published ? "Published" : "Draft"}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 ml-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedCourse(course);
                              loadCourseContent(course.id);
                              setActiveTab('lessons');
                            }}
                          >
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleCoursePublish(course.id, course.is_published)}
                          >
                            {course.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteCourse(course.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {courses.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No courses created yet. Create your first course using the form on the left.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Lessons Tab */}
        <TabsContent value="lessons" className="space-y-6">
          {selectedCourse && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    Course: {selectedCourse.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{selectedCourse.description}</p>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Add Lesson Form */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Plus className="h-5 w-5" />
                      Add New Lesson
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="lesson-title">Lesson Title</Label>
                      <Input
                        id="lesson-title"
                        value={lessonForm.title}
                        onChange={(e) => setLessonForm(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Enter lesson title"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="lesson-content">Content</Label>
                      <Textarea
                        id="lesson-content"
                        value={lessonForm.content}
                        onChange={(e) => setLessonForm(prev => ({ ...prev, content: e.target.value }))}
                        placeholder="Enter lesson content"
                        rows={4}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="video-url">Video URL (optional)</Label>
                      <Input
                        id="video-url"
                        value={lessonForm.video_url}
                        onChange={(e) => setLessonForm(prev => ({ ...prev, video_url: e.target.value }))}
                        placeholder="https://youtube.com/watch?v=..."
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="lesson-duration">Duration (minutes)</Label>
                        <Input
                          id="lesson-duration"
                          type="number"
                          value={lessonForm.duration_minutes}
                          onChange={(e) => setLessonForm(prev => ({ ...prev, duration_minutes: parseInt(e.target.value) || 0 }))}
                          min="0"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="lesson-xp">XP Reward</Label>
                        <Input
                          id="lesson-xp"
                          type="number"
                          value={lessonForm.xp_reward}
                          onChange={(e) => setLessonForm(prev => ({ ...prev, xp_reward: parseInt(e.target.value) || 0 }))}
                          min="0"
                        />
                      </div>
                    </div>

                    <Button 
                      onClick={saveLesson} 
                      disabled={saving || !lessonForm.title}
                      className="w-full"
                    >
                      {saving ? 'Adding...' : 'Add Lesson'}
                    </Button>
                  </CardContent>
                </Card>

                {/* Existing Lessons */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PlayCircle className="h-5 w-5" />
                      Course Lessons ({lessons.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {lessons.map((lesson, index) => (
                        <div key={lesson.id} className="p-4 border rounded-lg">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant="outline">Lesson {index + 1}</Badge>
                                <Badge variant="secondary">{lesson.xp_reward} XP</Badge>
                              </div>
                              <h3 className="font-medium">{lesson.title}</h3>
                              <p className="text-sm text-muted-foreground line-clamp-2">{lesson.content}</p>
                              {lesson.video_url && (
                                <p className="text-xs text-blue-500 mt-1">Has video content</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                      {lessons.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                          No lessons added yet. Add your first lesson using the form on the left.
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>

        {/* Quizzes Tab */}
        <TabsContent value="quizzes" className="space-y-6">
          {selectedCourse && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HelpCircle className="h-5 w-5" />
                    Course Quizzes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Quiz functionality is coming soon. This will allow you to create interactive quizzes for each lesson.
                  </p>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}