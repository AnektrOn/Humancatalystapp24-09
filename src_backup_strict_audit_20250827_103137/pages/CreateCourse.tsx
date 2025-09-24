import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useUserProgress } from '@/hooks/useUserProgress';
import { supabase } from '@/integrations/supabase/client';
import { 
  BookOpen, 
  Plus, 
  Upload, 
  Save, 
  Eye, 
  Clock, 
  Star,
  Users,
  Zap,
  Image as ImageIcon
} from 'lucide-react';

interface Lesson {
  id: string;
  title: string;
  description: string;
  content: string;
  duration: number;
  order: number;
}

const CreateCourse = () => {
  const [courseData, setCourseData] = useState({
    title: '',
    description: '',
    instructor: '',
    difficulty: 'beginner',
    duration_hours: 1,
    xp_reward: 100,
    thumbnail_url: '',
    is_published: false,
    category: 'mindfulness'
  });

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [currentLesson, setCurrentLesson] = useState<Lesson>({
    id: '',
    title: '',
    description: '',
    content: '',
    duration: 30,
    order: 0
  });

  const [loading, setLoading] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  
  const { toast } = useToast();
  const { addXP } = useUserProgress();

  const difficulties = [
    { value: 'beginner', label: 'Beginner' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'advanced', label: 'Advanced' }
  ];

  const categories = [
    { value: 'mindfulness', label: 'Mindfulness' },
    { value: 'productivity', label: 'Productivity' },
    { value: 'emotional-intelligence', label: 'Emotional Intelligence' },
    { value: 'goal-setting', label: 'Goal Setting' },
    { value: 'health-wellness', label: 'Health & Wellness' }
  ];

  const handleInputChange = (field: string, value: any) => {
    setCourseData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleLessonChange = (field: string, value: any) => {
    setCurrentLesson(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addLesson = () => {
    if (!currentLesson.title.trim()) {
      toast({
        title: "Missing lesson title",
        description: "Please provide a title for the lesson",
        variant: "destructive"
      });
      return;
    }

    const newLesson: Lesson = {
      ...currentLesson,
      id: Date.now().toString(),
      order: lessons.length
    };

    setLessons([...lessons, newLesson]);
    setCurrentLesson({
      id: '',
      title: '',
      description: '',
      content: '',
      duration: 30,
      order: 0
    });

    toast({
      title: "Lesson added!",
      description: "Lesson has been added to your course",
    });
  };

  const removeLesson = (lessonId: string) => {
    setLessons(lessons.filter(lesson => lesson.id !== lessonId));
    toast({
      title: "Lesson removed",
      description: "Lesson has been removed from your course",
    });
  };

  const saveCourse = async () => {
    if (!courseData.title.trim() || !courseData.description.trim()) {
      toast({
        title: "Missing required fields",
        description: "Please fill in the course title and description",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      // Create course in Supabase
      const { data: course, error: courseError } = await supabase
        .from('courses')
        .insert([{
          title: courseData.title,
          description: courseData.description,
          instructor: courseData.instructor,
          difficulty: courseData.difficulty,
          duration_hours: courseData.duration_hours,
          xp_reward: courseData.xp_reward,
          thumbnail_url: courseData.thumbnail_url,
          is_published: courseData.is_published
        }])
        .select()
        .single();

      if (courseError) throw courseError;

      // Always create a default chapter for the course
      const { data: chapter, error: chapterError } = await supabase
        .from('chapters')
        .insert([{
          course_id: course.id,
          title: 'Chapter 1',
          description: 'Introduction to the course',
          order_index: 1
        }])
        .select()
        .single();

      if (chapterError) throw chapterError;

      // Create lessons with chapter_id if we have any
      if (lessons.length > 0) {
        const lessonsData = lessons.map(lesson => ({
          course_id: course.id,
          chapter_id: chapter.id,
          title: lesson.title,
          content: lesson.content,
          duration_minutes: lesson.duration,
          order_index: lesson.order
        }));

        const { error: lessonsError } = await supabase
          .from('lessons')
          .insert(lessonsData);

        if (lessonsError) throw lessonsError;
      }

      addXP(50, 'course-creation');
      
      toast({
        title: "🎉 Course created successfully!",
        description: `"${courseData.title}" has been created with a default chapter${lessons.length > 0 ? ` and ${lessons.length} lessons` : ''}. +50 XP!`,
      });

      // Reset form
      setCourseData({
        title: '',
        description: '',
        instructor: '',
        difficulty: 'beginner',
        duration_hours: 1,
        xp_reward: 100,
        thumbnail_url: '',
        is_published: false,
        category: 'mindfulness'
      });
      setLessons([]);

    } catch (error) {
      console.error('Error creating course:', error);
      toast({
        title: "Error creating course",
        description: "Please try again later",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const totalDuration = lessons.reduce((total, lesson) => total + lesson.duration, 0);
  const estimatedHours = Math.ceil(totalDuration / 60);

  if (previewMode) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Course Preview</h1>
          <Button onClick={() => setPreviewMode(false)} variant="outline">
            <Eye className="h-4 w-4 mr-2" />
            Exit Preview
          </Button>
        </div>

        <Card className="glass-card">
          <div className="relative h-64 bg-gradient-to-r from-primary/20 to-primary/10 rounded-t-lg flex items-center justify-center">
            {courseData.thumbnail_url ? (
              <img src={courseData.thumbnail_url} alt={courseData.title} className="w-full h-full object-cover rounded-t-lg" />
            ) : (
              <ImageIcon className="h-16 w-16 text-muted-foreground" />
            )}
          </div>
          
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold mb-2">{courseData.title || 'Course Title'}</h2>
                <p className="text-muted-foreground mb-4">{courseData.description || 'Course description'}</p>
                
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{courseData.instructor || 'Instructor'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{estimatedHours}h</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <span>{courseData.xp_reward} XP</span>
                  </div>
                </div>
              </div>
              
              <Badge variant="secondary">{courseData.difficulty}</Badge>
            </div>

            {lessons.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-3">Course Content ({lessons.length} lessons)</h3>
                <div className="space-y-2">
                  {lessons.map((lesson, index) => (
                    <div key={lesson.id} className="flex items-center gap-3 p-3 border rounded-lg bg-card/50">
                      <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{lesson.title}</h4>
                        <p className="text-sm text-muted-foreground">{lesson.description}</p>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {lesson.duration} min
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent mb-2">
          Create New Course
        </h1>
        <p className="text-muted-foreground text-lg">
          Design an engaging learning experience for your students
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Course Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Course Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Course Title *</Label>
                  <Input
                    id="title"
                    value={courseData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="Enter course title"
                  />
                </div>
                <div>
                  <Label htmlFor="instructor">Instructor *</Label>
                  <Input
                    id="instructor"
                    value={courseData.instructor}
                    onChange={(e) => handleInputChange('instructor', e.target.value)}
                    placeholder="Enter instructor name"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={courseData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Describe what students will learn"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="difficulty">Difficulty</Label>
                  <Select value={courseData.difficulty} onValueChange={(value) => handleInputChange('difficulty', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {difficulties.map((difficulty) => (
                        <SelectItem key={difficulty.value} value={difficulty.value}>
                          {difficulty.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="duration">Duration (hours)</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="1"
                    max="100"
                    value={courseData.duration_hours}
                    onChange={(e) => handleInputChange('duration_hours', parseInt(e.target.value) || 1)}
                  />
                </div>
                <div>
                  <Label htmlFor="xp">XP Reward</Label>
                  <Input
                    id="xp"
                    type="number"
                    min="10"
                    max="1000"
                    value={courseData.xp_reward}
                    onChange={(e) => handleInputChange('xp_reward', parseInt(e.target.value) || 100)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="thumbnail">Thumbnail URL</Label>
                <Input
                  id="thumbnail"
                  value={courseData.thumbnail_url}
                  onChange={(e) => handleInputChange('thumbnail_url', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="published"
                  checked={courseData.is_published}
                  onCheckedChange={(checked) => handleInputChange('is_published', checked)}
                />
                <Label htmlFor="published">Publish immediately</Label>
              </div>
            </CardContent>
          </Card>

          {/* Lessons Section */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Course Lessons
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="lesson-title">Lesson Title</Label>
                  <Input
                    id="lesson-title"
                    value={currentLesson.title}
                    onChange={(e) => handleLessonChange('title', e.target.value)}
                    placeholder="Enter lesson title"
                  />
                </div>
                <div>
                  <Label htmlFor="lesson-duration">Duration (minutes)</Label>
                  <Input
                    id="lesson-duration"
                    type="number"
                    min="5"
                    max="180"
                    value={currentLesson.duration}
                    onChange={(e) => handleLessonChange('duration', parseInt(e.target.value) || 30)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="lesson-description">Lesson Description</Label>
                <Input
                  id="lesson-description"
                  value={currentLesson.description}
                  onChange={(e) => handleLessonChange('description', e.target.value)}
                  placeholder="Brief description of the lesson"
                />
              </div>

              <div>
                <Label htmlFor="lesson-content">Lesson Content</Label>
                <Textarea
                  id="lesson-content"
                  value={currentLesson.content}
                  onChange={(e) => handleLessonChange('content', e.target.value)}
                  placeholder="Enter the full lesson content..."
                  rows={4}
                />
              </div>

              <Button onClick={addLesson} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add Lesson
              </Button>

              {lessons.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium">Added Lessons ({lessons.length})</h4>
                  {lessons.map((lesson, index) => (
                    <div key={lesson.id} className="flex items-center justify-between p-3 border rounded-lg bg-card/50">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{lesson.title}</p>
                          <p className="text-sm text-muted-foreground">{lesson.duration} minutes</p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeLesson(lesson.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Course Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Lessons:</span>
                <span className="font-medium">{lessons.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Duration:</span>
                <span className="font-medium">{Math.floor(totalDuration / 60)}h {totalDuration % 60}m</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">XP Reward:</span>
                <span className="font-medium">{courseData.xp_reward} XP</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status:</span>
                <Badge variant={courseData.is_published ? "default" : "secondary"}>
                  {courseData.is_published ? "Published" : "Draft"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            <Button 
              onClick={() => setPreviewMode(true)} 
              variant="outline" 
              className="w-full"
              disabled={!courseData.title}
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview Course
            </Button>
            
            <Button 
              onClick={saveCourse} 
              className="w-full"
              disabled={loading || !courseData.title || !courseData.description}
            >
              <Save className="h-4 w-4 mr-2" />
              {loading ? "Creating..." : "Create Course"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateCourse;