import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useUserRoles } from '@/hooks/useUserRoles';
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Save, 
  X,
  BookOpen,
  FileText,
  Target,
  Clock,
  Zap,
  GraduationCap
} from 'lucide-react';

interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  difficulty: string;
  duration_hours: number;
  xp_reward: number;
  is_published: boolean;
  thumbnail_url?: string;
  created_at: string;
}

interface Chapter {
  id: string;
  title: string;
  description?: string;
  course_id: string;
  order_index: number;
  created_at: string;
}

interface Lesson {
  id: string;
  title: string;
  content: string;
  chapter_id: string;
  course_id: string;
  order_index: number;
  xp_reward: number;
  duration_minutes: number;
  completed: boolean;
  created_at: string;
}

interface CourseEditorProps {
  course: Course;
  onClose: () => void;
  onSave: () => void;
}

const initialLessonForm = {
  title: '',
  overview: '',
  learning_objectives: [] as Array<{id: string; description: string; category: string}>,
  duration_minutes: 30,
  xp_reward: 50,
  difficulty_level: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
  prerequisites: [] as string[],
  sections: [] as Array<{id: string; title: string; content: string}>,
  key_takeaways: [] as Array<{id: string; title: string; description: string; importance: string}>
};

const CourseEditor: React.FC<CourseEditorProps> = ({ course, onClose, onSave }) => {
  const [courseData, setCourseData] = useState<Course>(course);
  const [chapters, setChapters] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [lessonForm, setLessonForm] = useState(initialLessonForm);
  const { toast } = useToast();
  
  // Use the new role management hook for teachers
  const { allUsers } = useUserRoles();
  const teachers = allUsers?.filter(user => user.roles.includes('teacher')) || [];

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [showLessonForm, setShowLessonForm] = useState(false);

  useEffect(() => {
    loadCourseData();
  }, [course.id]);

  const loadCourseData = async () => {
    setLoading(true);
    try {
      // Load chapters
      const { data: chaptersData } = await supabase
        .from('chapters')
        .select('*')
        .eq('course_id', course.id)
        .order('order_index');

      // Load lessons
      const { data: lessonsData } = await supabase
        .from('lessons')
        .select('*')
        .eq('course_id', course.id)
        .order('order_index');

      setChapters(chaptersData || []);
      setLessons(lessonsData || []);
    } catch (error) {
      console.error('Error loading course data:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveCourse = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('courses')
        .update({
          title: courseData.title,
          description: courseData.description,
          instructor: courseData.instructor,
          difficulty: courseData.difficulty,
          duration_hours: courseData.duration_hours,
          xp_reward: courseData.xp_reward,
          is_published: courseData.is_published,
          thumbnail_url: courseData.thumbnail_url
        })
        .eq('id', courseData.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Course updated successfully"
      });

      onSave();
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

  const createChapter = async () => {
    try {
      console.log('Creating chapter for course:', course.id);
      console.log('Current chapters count:', chapters.length);
      
      // First, verify the course exists
      const { data: courseCheck, error: courseError } = await supabase
        .from('courses')
        .select('id, title')
        .eq('id', course.id)
        .single();

      if (courseError) {
        console.error('Course not found:', courseError);
        toast({
          title: "Error",
          description: "Course not found in database",
          variant: "destructive"
        });
        return;
      }

      console.log('Course found:', courseCheck);
      
      const chapterData = {
        course_id: course.id,
        title: `Chapter ${chapters.length + 1}`,
        description: 'New chapter',
        order_index: chapters.length + 1
      };
      
      console.log('Chapter data to insert:', chapterData);
      
      const { data: chapter, error } = await supabase
        .from('chapters')
        .insert([chapterData])
        .select()
        .single();

      if (error) {
        console.error('Supabase error creating chapter:', error);
        console.error('Error details:', error.details);
        console.error('Error hint:', error.hint);
        console.error('Error message:', error.message);
        throw error;
      }

      console.log('Chapter created successfully:', chapter);
      setChapters([...chapters, chapter]);
      toast({
        title: "Success",
        description: "Chapter created successfully"
      });
    } catch (error) {
      console.error('Error creating chapter:', error);
      toast({
        title: "Error",
        description: `Failed to create chapter: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive"
      });
    }
  };

  const createLesson = async () => {
    if (!selectedChapter) return;

    try {
      let content = `# ${lessonForm.title}\n\n`;
      content += `## Overview\n\n${lessonForm.overview}\n\n`;
      
      if (lessonForm.learning_objectives.length > 0) {
        content += `## Learning Objectives\n\n`;
        lessonForm.learning_objectives.forEach((obj, index) => {
          content += `${index + 1}. **${obj.description}**\n`;
        });
        content += '\n';
      }

      if (lessonForm.prerequisites.length > 0) {
        content += `## Prerequisites\n\n`;
        lessonForm.prerequisites.forEach((prereq, index) => {
          content += `${index + 1}. ${prereq}\n`;
        });
        content += '\n';
      }

      lessonForm.sections.forEach(section => {
        content += `## ${section.title}\n\n${section.content}\n\n`;
      });

      if (lessonForm.key_takeaways.length > 0) {
        content += `## Key Takeaways\n\n`;
        lessonForm.key_takeaways.forEach((takeaway, index) => {
          content += `${index + 1}. **${takeaway.title}:** ${takeaway.description}\n`;
        });
      }

      const { data: lesson, error } = await supabase
        .from('lessons')
        .insert([{
          course_id: course.id,
          chapter_id: selectedChapter.id,
          title: lessonForm.title,
          content: content,
          duration_minutes: lessonForm.duration_minutes,
          xp_reward: lessonForm.xp_reward,
          order_index: lessons.filter(l => l.chapter_id === selectedChapter.id).length + 1,
          completed: false
        }])
        .select()
        .single();

      if (error) throw error;

      setLessons([...lessons, lesson]);
      setShowLessonForm(false);
      resetLessonForm();

      toast({
        title: "Success",
        description: "Lesson created successfully"
      });
    } catch (error) {
      console.error('Error creating lesson:', error);
      toast({
        title: "Error",
        description: "Failed to create lesson",
        variant: "destructive"
      });
    }
  };

  const resetLessonForm = () => {
    setLessonForm(initialLessonForm);
  };

  const addLearningObjective = () => {
    setLessonForm(prev => ({
      ...prev,
      learning_objectives: [...prev.learning_objectives, {
        id: `obj-${Date.now()}`,
        description: '',
        category: 'knowledge'
      }]
    }));
  };

  const addPrerequisite = () => {
    setLessonForm(prev => ({
      ...prev,
      prerequisites: [...prev.prerequisites, '']
    }));
  };

  const addSection = () => {
    setLessonForm(prev => ({
      ...prev,
      sections: [...prev.sections, {
        id: `section-${Date.now()}`,
        title: '',
        content: ''
      }]
    }));
  };

  const addKeyTakeaway = () => {
    setLessonForm(prev => ({
      ...prev,
      key_takeaways: [...prev.key_takeaways, {
        id: `kt-${Date.now()}`,
        title: '',
        description: '',
        importance: 'medium'
      }]
    }));
  };

  const createSampleTeacher = async () => {
    try {
      // Get the first user from profiles
      const { data: users } = await supabase
        .from('profiles')
        .select('id, first_name, last_name')
        .limit(1);

      if (users && users.length > 0) {
        // Check if user already has teacher role
        const { data: existingRole } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', users[0].id)
          .eq('role', 'teacher')
          .single();

        if (existingRole) {
          toast({
            title: "Info",
            description: "User already has teacher role"
          });
          return;
        }

        const { error } = await supabase
          .from('user_roles')
          .insert([{
            user_id: users[0].id,
            role: 'teacher'
          }]);

        if (error) {
          console.error('Error creating teacher role:', error);
          toast({
            title: "Error",
            description: "Failed to create teacher role",
            variant: "destructive"
          });
        } else {
          toast({
            title: "Success",
            description: `Teacher role created for ${users[0].first_name || users[0].id}`
          });
          // Reload the component to get updated teachers list
          window.location.reload();
        }
      } else {
        toast({
          title: "Error",
          description: "No users found to assign teacher role",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error creating sample teacher:', error);
      toast({
        title: "Error",
        description: "Failed to create teacher role",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading course editor...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onClose}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Edit Course</h1>
            <p className="text-muted-foreground">Manage course content and structure</p>
          </div>
        </div>
        <Button onClick={saveCourse} disabled={saving}>
          <Save className="h-4 w-4 mr-2" />
          {saving ? "Saving..." : "Save Course"}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Course Details */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Course Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={courseData.title}
                  onChange={(e) => setCourseData(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={courseData.description}
                  onChange={(e) => setCourseData(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="instructor">Instructor</Label>
                {teachers.length > 0 ? (
                  <Select value={courseData.instructor} onValueChange={(value) => setCourseData(prev => ({ ...prev, instructor: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select an instructor" />
                    </SelectTrigger>
                    <SelectContent>
                      {teachers.map(teacher => (
                        <SelectItem key={teacher.id} value={teacher.full_name}>
                          {teacher.full_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="space-y-2">
                    <Input
                      id="instructor"
                      value={courseData.instructor}
                      onChange={(e) => setCourseData(prev => ({ ...prev, instructor: e.target.value }))}
                      placeholder="Enter instructor name"
                    />
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-muted-foreground">
                        No teachers found. You can assign a user the "teacher" role in the Users tab.
                      </p>
                      <Button variant="outline" size="sm" onClick={createSampleTeacher}>
                        Create Sample Teacher
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="difficulty">Difficulty</Label>
                  <Select value={courseData.difficulty} onValueChange={(value) => setCourseData(prev => ({ ...prev, difficulty: value }))}>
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

                <div>
                  <Label htmlFor="duration">Duration (hours)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={courseData.duration_hours}
                    onChange={(e) => setCourseData(prev => ({ ...prev, duration_hours: parseInt(e.target.value) || 0 }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="xp">XP Reward</Label>
                  <Input
                    id="xp"
                    type="number"
                    value={courseData.xp_reward}
                    onChange={(e) => setCourseData(prev => ({ ...prev, xp_reward: parseInt(e.target.value) || 0 }))}
                  />
                </div>

                <div>
                  <Label htmlFor="thumbnail">Thumbnail URL</Label>
                  <Input
                    id="thumbnail"
                    value={courseData.thumbnail_url || ''}
                    onChange={(e) => setCourseData(prev => ({ ...prev, thumbnail_url: e.target.value }))}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="published"
                  checked={courseData.is_published}
                  onCheckedChange={(checked) => setCourseData(prev => ({ ...prev, is_published: checked }))}
                />
                <Label htmlFor="published">Published</Label>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chapters and Lessons */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Chapters & Lessons
                </CardTitle>
                <Button onClick={createChapter}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Chapter
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {chapters.map((chapter) => (
                  <div key={chapter.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-medium">{chapter.title}</h3>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          {lessons.filter(l => l.chapter_id === chapter.id).length} lessons
                        </Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedChapter(chapter);
                            setShowLessonForm(true);
                          }}
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Add Lesson
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {lessons
                        .filter(lesson => lesson.chapter_id === chapter.id)
                        .sort((a, b) => a.order_index - b.order_index)
                        .map((lesson) => (
                          <div key={lesson.id} className="flex items-center justify-between p-2 bg-muted rounded">
                            <div className="flex items-center gap-3">
                              <FileText className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">{lesson.title}</span>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {lesson.duration_minutes}m
                              </div>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Zap className="h-3 w-3" />
                                {lesson.xp_reward} XP
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                ))}

                {chapters.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No chapters yet. Create your first chapter to get started.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Lesson Creation Modal */}
      {showLessonForm && selectedChapter && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Create Lesson for {selectedChapter.title}</h2>
              <Button variant="outline" onClick={() => setShowLessonForm(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-6">
              {/* Basic Lesson Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="lesson-title">Title</Label>
                    <Input
                      id="lesson-title"
                      value={lessonForm.title}
                      onChange={(e) => setLessonForm(prev => ({ ...prev, title: e.target.value }))}
                    />
                  </div>

                  <div>
                    <Label htmlFor="lesson-overview">Overview</Label>
                    <Textarea
                      id="lesson-overview"
                      value={lessonForm.overview}
                      onChange={(e) => setLessonForm(prev => ({ ...prev, overview: e.target.value }))}
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="lesson-duration">Duration (minutes)</Label>
                      <Input
                        id="lesson-duration"
                        type="number"
                        value={lessonForm.duration_minutes}
                        onChange={(e) => setLessonForm(prev => ({ ...prev, duration_minutes: parseInt(e.target.value) || 0 }))}
                      />
                    </div>

                    <div>
                      <Label htmlFor="lesson-xp">XP Reward</Label>
                      <Input
                        id="lesson-xp"
                        type="number"
                        value={lessonForm.xp_reward}
                        onChange={(e) => setLessonForm(prev => ({ ...prev, xp_reward: parseInt(e.target.value) || 0 }))}
                      />
                    </div>

                    <div>
                      <Label htmlFor="lesson-difficulty">Difficulty</Label>
                      <Select value={lessonForm.difficulty_level} onValueChange={(value: any) => setLessonForm(prev => ({ ...prev, difficulty_level: value }))}>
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
                  </div>
                </CardContent>
              </Card>

              {/* Learning Objectives */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      Learning Objectives
                    </CardTitle>
                    <Button variant="outline" size="sm" onClick={addLearningObjective}>
                      <Plus className="h-4 w-4 mr-1" />
                      Add Objective
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {lessonForm.learning_objectives.map((objective, index) => (
                      <div key={objective.id} className="flex items-center gap-3">
                        <Input
                          value={objective.description}
                          onChange={(e) => {
                            const updated = [...lessonForm.learning_objectives];
                            updated[index].description = e.target.value;
                            setLessonForm(prev => ({ ...prev, learning_objectives: updated }));
                          }}
                          placeholder="Learning objective description"
                        />
                        <Select value={objective.category} onValueChange={(value: any) => {
                          const updated = [...lessonForm.learning_objectives];
                          updated[index].category = value;
                          setLessonForm(prev => ({ ...prev, learning_objectives: updated }));
                        }}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="knowledge">Knowledge</SelectItem>
                            <SelectItem value="analysis">Analysis</SelectItem>
                            <SelectItem value="application">Application</SelectItem>
                            <SelectItem value="evaluation">Evaluation</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const updated = lessonForm.learning_objectives.filter((_, i) => i !== index);
                            setLessonForm(prev => ({ ...prev, learning_objectives: updated }));
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Prerequisites */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Prerequisites</CardTitle>
                    <Button variant="outline" size="sm" onClick={addPrerequisite}>
                      <Plus className="h-4 w-4 mr-1" />
                      Add Prerequisite
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {lessonForm.prerequisites.map((prereq, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <Input
                          value={prereq}
                          onChange={(e) => {
                            const updated = [...lessonForm.prerequisites];
                            updated[index] = e.target.value;
                            setLessonForm(prev => ({ ...prev, prerequisites: updated }));
                          }}
                          placeholder="Prerequisite requirement"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const updated = lessonForm.prerequisites.filter((_, i) => i !== index);
                            setLessonForm(prev => ({ ...prev, prerequisites: updated }));
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Content Sections */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Content Sections</CardTitle>
                    <Button variant="outline" size="sm" onClick={addSection}>
                      <Plus className="h-4 w-4 mr-1" />
                      Add Section
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {lessonForm.sections.map((section, index) => (
                      <div key={section.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <Input
                            value={section.title}
                            onChange={(e) => {
                              const updated = [...lessonForm.sections];
                              updated[index].title = e.target.value;
                              setLessonForm(prev => ({ ...prev, sections: updated }));
                            }}
                            placeholder="Section title"
                            className="max-w-xs"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const updated = lessonForm.sections.filter((_, i) => i !== index);
                              setLessonForm(prev => ({ ...prev, sections: updated }));
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <Textarea
                          value={section.content}
                          onChange={(e) => {
                            const updated = [...lessonForm.sections];
                            updated[index].content = e.target.value;
                            setLessonForm(prev => ({ ...prev, sections: updated }));
                          }}
                          placeholder="Section content (markdown supported)"
                          rows={4}
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Key Takeaways */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Key Takeaways</CardTitle>
                    <Button variant="outline" size="sm" onClick={addKeyTakeaway}>
                      <Plus className="h-4 w-4 mr-1" />
                      Add Takeaway
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {lessonForm.key_takeaways.map((takeaway, index) => (
                      <div key={takeaway.id} className="border rounded-lg p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <Input
                            value={takeaway.title}
                            onChange={(e) => {
                              const updated = [...lessonForm.key_takeaways];
                              updated[index].title = e.target.value;
                              setLessonForm(prev => ({ ...prev, key_takeaways: updated }));
                            }}
                            placeholder="Takeaway title"
                            className="flex-1"
                          />
                          <Select value={takeaway.importance} onValueChange={(value: any) => {
                            const updated = [...lessonForm.key_takeaways];
                            updated[index].importance = value;
                            setLessonForm(prev => ({ ...prev, key_takeaways: updated }));
                          }}>
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="low">Low</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="high">High</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const updated = lessonForm.key_takeaways.filter((_, i) => i !== index);
                              setLessonForm(prev => ({ ...prev, key_takeaways: updated }));
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <Textarea
                          value={takeaway.description}
                          onChange={(e) => {
                            const updated = [...lessonForm.key_takeaways];
                            updated[index].description = e.target.value;
                            setLessonForm(prev => ({ ...prev, key_takeaways: updated }));
                          }}
                          placeholder="Takeaway description"
                          rows={2}
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3">
                <Button variant="outline" onClick={() => setShowLessonForm(false)}>
                  Cancel
                </Button>
                <Button onClick={createLesson} disabled={!lessonForm.title}>
                  Create Lesson
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseEditor; 