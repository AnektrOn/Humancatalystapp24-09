import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { 
  Users, 
  BookOpen, 
  PenTool, 
  Settings, 
  Shield,
  Crown,
  UserCheck,
  AlertTriangle,
  AlertCircle,
  FileText,
  GraduationCap,
  Edit,
  Zap
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ContentImporter } from '@/components/ContentImporter';
import LessonImporter from '@/components/LessonImporter';
import { importLessonFromJSON } from '@/utils/lessonImporter';
import CourseEditor from '@/components/CourseEditor';
import UserRoleManager from '@/components/UserRoleManager';
import BulkPostUploader from '@/components/BulkPostUploader';
import { AdminToolboxCreator } from '@/components/AdminToolboxCreator';
import { CourseStatusManager } from '@/components/admin/CourseStatusManager';
import { useUserRoles } from '@/hooks/useUserRoles';

interface Post {
  id: string;
  title: string;
  content: string;
  is_published: boolean;
  created_at: string;
  user_id: string;
}

interface Course {
  id: string;
  title: string;
  description: string;
  is_published: boolean;
  created_at: string;
}

const AdminPanel = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [chapters, setChapters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [selectedChapterId, setSelectedChapterId] = useState<string>('');
  const [lessonOrderIndex, setLessonOrderIndex] = useState<number>(1);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const { toast } = useToast();
  
  // Use the new role management hook
  const { currentUser, allUsers, loading: rolesLoading, error: rolesError } = useUserRoles();

  useEffect(() => {
    if (currentUser && currentUser.roles.includes('admin')) {
      loadData();
    }
  }, [currentUser]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load posts
      const { data: postsData } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

      setPosts(postsData || []);

      // Load courses
      const { data: coursesData } = await supabase
        .from('courses')
        .select('*')
        .order('created_at', { ascending: false });

      setCourses(coursesData || []);

    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Error",
        description: "Failed to load admin data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchChaptersForCourse = async (courseId: string) => {
    try {
      const { data: chaptersData, error } = await supabase
        .from('chapters')
        .select('*')
        .eq('course_id', courseId)
        .order('order_index');

      if (error) {
        console.error('Error fetching chapters:', error);
        setChapters([]);
      } else {
        setChapters(chaptersData || []);
      }
    } catch (error) {
      console.error('Error fetching chapters:', error);
      setChapters([]);
    }
  };

  const handleCourseSelection = (courseId: string) => {
    setSelectedCourseId(courseId);
    setSelectedChapterId(''); // Reset chapter selection
    fetchChaptersForCourse(courseId);
  };

  const handleLessonImport = async (lessonData: any) => {
    try {
      console.log('Starting lesson import with data:', lessonData);
      console.log('Selected course ID:', selectedCourseId);
      console.log('Selected chapter ID:', selectedChapterId);
      console.log('Order index:', lessonOrderIndex);

      // Use the importLessonFromJSON function to properly format the lesson
      const lessonId = `lesson-${Date.now()}`;
      console.log('Generated lesson ID:', lessonId);
      
      const { lesson, quiz } = importLessonFromJSON(lessonData, lessonId, selectedCourseId, selectedChapterId, lessonOrderIndex);
      console.log('Formatted lesson:', lesson);
      console.log('Formatted quiz:', quiz);

      // Remove metadata field as it's not in the database schema
      const { metadata, ...lessonForInsert } = lesson;
      console.log('Lesson for insert (without metadata):', lessonForInsert);

      // Create the lesson in Supabase
      const { data: createdLesson, error: lessonError } = await supabase
        .from('lessons')
        .insert(lessonForInsert)
        .select()
        .single();

      if (lessonError) {
        console.error('Supabase lesson insert error:', lessonError);
        throw lessonError;
      }

      console.log('Lesson created successfully:', createdLesson);

      // If there's a quiz, create it too
      if (quiz) {
        const { error: quizError } = await supabase
          .from('quizzes')
          .insert(quiz);

        if (quizError) {
          console.error('Error creating quiz:', quizError);
        } else {
          console.log('Quiz created successfully');
        }
      }

      toast({
        title: "Success",
        description: `Lesson "${lessonData.title}" imported successfully!`,
      });

      // Reload courses data
      await loadData();

    } catch (error) {
      console.error('Error importing lesson:', error);
      toast({
        title: "Error",
        description: "Failed to import lesson. Please try again.",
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
            <p className="text-muted-foreground">Loading admin panel...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser || (!currentUser.roles.includes('admin') && !currentUser.roles.includes('teacher') && !currentUser.roles.includes('ambassador'))) {
    return (
      <div className="container mx-auto px-4 py-6">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {!currentUser 
              ? "Please log in to access the admin panel." 
              : "You don't have admin privileges. Only administrators, teachers, and ambassadors can access this panel."
            }
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {editingCourse ? (
        <CourseEditor
          course={editingCourse}
          onClose={() => setEditingCourse(null)}
          onSave={() => {
            loadData();
            setEditingCourse(null);
          }}
        />
      ) : (
        <>
          <div className="mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent mb-2">
              {currentUser?.roles.includes('admin') ? 'Admin Panel' : 'Content Creator Panel'}
            </h1>
            <p className="text-muted-foreground text-lg">
              {currentUser?.roles.includes('admin') 
                ? 'Manage users, content, and system configuration'
                : 'Create and manage toolbox items and content'
              }
            </p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-8">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Users className="h-8 w-8 text-blue-500" />
                  <div>
                    <p className="text-2xl font-bold">{allUsers?.length || 0}</p>
                    <p className="text-sm text-muted-foreground">Total Users</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Debug: Current User Roles */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Shield className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="text-sm font-bold">Your Roles:</p>
                    <p className="text-xs text-muted-foreground">
                      {currentUser?.roles.length > 0 ? currentUser.roles.join(', ') : 'Loading...'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <PenTool className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="text-2xl font-bold">{posts.length}</p>
                    <p className="text-sm text-muted-foreground">Total Posts</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-8 w-8 text-purple-500" />
                  <div>
                    <p className="text-2xl font-bold">{courses.length}</p>
                    <p className="text-sm text-muted-foreground">Total Courses</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Shield className="h-8 w-8 text-orange-500" />
                  <div>
                    <p className="text-2xl font-bold">{allUsers?.filter(u => u.roles.includes('admin')).length || 0}</p>
                    <p className="text-sm text-muted-foreground">Admins</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <GraduationCap className="h-8 w-8 text-blue-500" />
                  <div>
                    <p className="text-2xl font-bold">{allUsers?.filter(u => u.roles.includes('teacher')).length || 0}</p>
                    <p className="text-sm text-muted-foreground">Teachers</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Zap className="h-8 w-8 text-purple-500" />
                  <div>
                    <p className="text-2xl font-bold">{allUsers?.filter(u => u.roles.includes('paid_user')).length || 0}</p>
                    <p className="text-sm text-muted-foreground">Paid Users</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue={currentUser?.roles.includes('admin') ? "users" : "toolbox"} className="space-y-6">
            <TabsList className={`grid w-full ${currentUser?.roles.includes('admin') ? 'grid-cols-8' : 'grid-cols-1'}`}>
              {currentUser?.roles.includes('admin') && (
                <>
                  <TabsTrigger value="users">Users</TabsTrigger>
                  <TabsTrigger value="posts">Posts</TabsTrigger>
                  <TabsTrigger value="bulk-upload">Bulk Upload</TabsTrigger>
                  <TabsTrigger value="courses">Courses</TabsTrigger>
                  <TabsTrigger value="course-status">Course Status</TabsTrigger>
                  <TabsTrigger value="content">Content</TabsTrigger>
                  <TabsTrigger value="lesson">Lesson Import</TabsTrigger>
                </>
              )}
              <TabsTrigger value="toolbox">Toolbox</TabsTrigger>
            </TabsList>

            {/* Users Tab - Admin Only */}
            {currentUser?.roles.includes('admin') && (
              <TabsContent value="users">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      User Management
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <UserRoleManager />
                  </CardContent>
                </Card>
              </TabsContent>
            )}

            {/* Posts Tab - Admin Only */}
            {currentUser?.roles.includes('admin') && (
              <TabsContent value="posts">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PenTool className="h-5 w-5" />
                      Post Management
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {posts.map((post) => (
                        <div key={post.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <p className="font-medium">{post.title}</p>
                            <p className="text-sm text-muted-foreground mb-1">
                              {post.content.substring(0, 100)}...
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Created: {new Date(post.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge variant={post.is_published ? "default" : "secondary"}>
                              {post.is_published ? "Published" : "Draft"}
                            </Badge>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={async () => {
                                try {
                                  const { error } = await supabase
                                    .from('posts')
                                    .update({ is_published: !post.is_published })
                                    .eq('id', post.id);
                                  
                                  if (error) {
                                    toast({
                                      title: "Error",
                                      description: "Failed to update post",
                                      variant: "destructive"
                                    });
                                  } else {
                                    toast({
                                      title: "Post updated",
                                      description: `Post has been ${post.is_published ? 'unpublished' : 'published'}`,
                                    });
                                    loadData();
                                  }
                                } catch (error) {
                                  console.error('Error updating post:', error);
                                  toast({
                                    title: "Error",
                                    description: "Failed to update post",
                                    variant: "destructive"
                                  });
                                }
                              }}
                            >
                              {post.is_published ? "Unpublish" : "Publish"}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            )}

            {/* Bulk Upload Tab - Admin Only */}
            {currentUser?.roles.includes('admin') && (
              <TabsContent value="bulk-upload">
                <BulkPostUploader onUploadComplete={loadData} />
              </TabsContent>
            )}

            {/* Courses Tab - Admin Only */}
            {currentUser?.roles.includes('admin') && (
              <TabsContent value="courses">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5" />
                      Course Management
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {courses.map((course) => (
                        <div key={course.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <p className="font-medium">{course.title}</p>
                            <p className="text-sm text-muted-foreground mb-1">{course.description}</p>
                            <p className="text-sm text-muted-foreground">
                              Created: {new Date(course.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge variant={course.is_published ? "default" : "secondary"}>
                              {course.is_published ? "Published" : "Draft"}
                            </Badge>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={async () => {
                                try {
                                  const { error } = await supabase
                                    .from('courses')
                                    .update({ is_published: !course.is_published })
                                    .eq('id', course.id);
                                  
                                  if (error) {
                                    toast({
                                      title: "Error",
                                      description: "Failed to update course",
                                      variant: "destructive"
                                    });
                                  } else {
                                    toast({
                                      title: "Course updated",
                                      description: `Course has been ${course.is_published ? 'unpublished' : 'published'}`,
                                    });
                                    loadData();
                                  }
                                } catch (error) {
                                  console.error('Error updating course:', error);
                                  toast({
                                    title: "Error",
                                    description: "Failed to update course",
                                    variant: "destructive"
                                  });
                                }
                              }}
                            >
                              {course.is_published ? "Unpublish" : "Publish"}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingCourse(course)}
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            )}

            {/* Course Status Tab - Admin Only */}
            {currentUser?.roles.includes('admin') && (
              <TabsContent value="course-status">
                <CourseStatusManager />
              </TabsContent>
            )}

            {/* Toolbox Tab */}
            <TabsContent value="toolbox">
              <AdminToolboxCreator />
            </TabsContent>

            {/* Content Tab - Admin Only */}
            {currentUser?.roles.includes('admin') && (
              <TabsContent value="content">
                <ContentImporter />
              </TabsContent>
            )}

            {/* Single Lesson Tab - Admin Only */}
            {currentUser?.roles.includes('admin') && (
              <TabsContent value="lesson">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Single Lesson Import
                    </CardTitle>
                    <CardDescription>
                      Import a single lesson with JSON data. First select a course and chapter, then paste or upload your lesson JSON.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Course and Chapter Selection */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="course-select">Course</Label>
                        <Select value={selectedCourseId} onValueChange={handleCourseSelection}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a course" />
                          </SelectTrigger>
                          <SelectContent>
                            {courses.map((course) => (
                              <SelectItem key={course.id} value={course.id}>
                                {course.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label htmlFor="chapter-select">Chapter</Label>
                        <Select value={selectedChapterId} onValueChange={setSelectedChapterId}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a chapter" />
                          </SelectTrigger>
                          <SelectContent>
                            {chapters.map((chapter) => (
                              <SelectItem key={chapter.id} value={chapter.id}>
                                {chapter.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {selectedCourseId && chapters.length === 0 && (
                          <div className="mt-2 text-sm text-muted-foreground">
                            No chapters found for this course. You may need to create chapters first.
                          </div>
                        )}
                      </div>

                      <div>
                        <Label htmlFor="order-index">Order Index</Label>
                        <Input
                          type="number"
                          value={lessonOrderIndex}
                          onChange={(e) => setLessonOrderIndex(parseInt(e.target.value) || 1)}
                          min="1"
                          placeholder="1"
                        />
                      </div>
                    </div>

                    {/* Lesson Importer Component */}
                    {selectedCourseId && selectedChapterId ? (
                      <LessonImporter
                        onImport={handleLessonImport}
                        courseId={selectedCourseId}
                        chapterId={selectedChapterId}
                        orderIndex={lessonOrderIndex}
                      />
                    ) : (
                      <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          Please select a course and chapter before importing a lesson.
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            )}
          </Tabs>
        </>
      )}
    </div>
  );
};

export default AdminPanel;