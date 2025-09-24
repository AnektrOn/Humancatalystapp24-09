import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Eye, 
  Edit, 
  Archive, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  Search,
  Filter
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { CourseMetadata } from '@/types/courseNew';

type CourseStatus = 'draft' | 'published' | 'archived' | 'waiting_review';

interface CourseWithStatus extends CourseMetadata {
  status: CourseStatus;
  created_at: string;
  updated_at: string;
}

const STATUS_CONFIG = {
  draft: {
    label: 'Draft',
    color: 'bg-gray-100 text-gray-800',
    icon: Edit,
    description: 'Course is being created or edited'
  },
  waiting_review: {
    label: 'Waiting Review',
    color: 'bg-yellow-100 text-yellow-800',
    icon: Clock,
    description: 'Course is ready for admin review'
  },
  published: {
    label: 'Published',
    color: 'bg-green-100 text-green-800',
    icon: CheckCircle,
    description: 'Course is live and available to students'
  },
  archived: {
    label: 'Archived',
    color: 'bg-red-100 text-red-800',
    icon: Archive,
    description: 'Course is no longer available'
  }
};

export const CourseStatusManager: React.FC = () => {
  const [courses, setCourses] = useState<CourseWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<CourseStatus | 'all'>('all');
  const [selectedCourse, setSelectedCourse] = useState<CourseWithStatus | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('courses_metadata')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setCourses(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const updateCourseStatus = async (courseId: number, newStatus: CourseStatus, reviewNote?: string) => {
    try {
      const { error } = await supabase
        .from('courses_metadata')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString(),
          // Add review note if provided (you might want to add this column)
        })
        .eq('course_id', courseId);

      if (error) throw error;
      
      // Reload courses to reflect changes
      await loadCourses();
      setSelectedCourse(null);
    } catch (err) {
      console.error('Failed to update course status:', err);
    }
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.course_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.school_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.topic?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || course.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusCounts = () => {
    return {
      total: courses.length,
      draft: courses.filter(c => c.status === 'draft').length,
      waiting_review: courses.filter(c => c.status === 'waiting_review').length,
      published: courses.filter(c => c.status === 'published').length,
      archived: courses.filter(c => c.status === 'archived').length,
    };
  };

  const statusCounts = getStatusCounts();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-2" />
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">Course Status Management</h2>
        <p className="text-gray-600 mt-1">Manage the publication status of all courses</p>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-foreground">{statusCounts.total}</div>
            <div className="text-sm text-gray-600">Total Courses</div>
          </CardContent>
        </Card>
        
        {Object.entries(STATUS_CONFIG).map(([status, config]) => (
          <Card key={status}>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-foreground">
                {statusCounts[status as keyof typeof statusCounts]}
              </div>
              <div className="text-sm text-gray-600">{config.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search courses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-48">
              <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as CourseStatus | 'all')}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {Object.entries(STATUS_CONFIG).map(([status, config]) => (
                    <SelectItem key={status} value={status}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Courses List */}
      <div className="grid gap-4">
        {filteredCourses.map((course) => {
          const StatusIcon = STATUS_CONFIG[course.status].icon;
          
          return (
            <Card key={course.course_id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-foreground">
                        {course.course_title}
                      </h3>
                      <Badge className={STATUS_CONFIG[course.status].color}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {STATUS_CONFIG[course.status].label}
                      </Badge>
                    </div>
                    
                    <div className="text-sm text-gray-600 space-y-1">
                      <p><strong>School:</strong> {course.school_name}</p>
                      <p><strong>Masterschool:</strong> {course.masterschool}</p>
                      <p><strong>Topic:</strong> {course.topic}</p>
                      <p><strong>Difficulty:</strong> {course.difficulty_level}</p>
                      <p><strong>Duration:</strong> {course.duration_hours} hours</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedCourse(course)}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Manage
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Course Management Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Manage Course Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold text-lg">{selectedCourse.course_title}</h4>
                <p className="text-gray-600">{selectedCourse.school_name}</p>
              </div>
              
              <div>
                <Label>Current Status</Label>
                <div className="mt-1">
                  <Badge className={STATUS_CONFIG[selectedCourse.status].color}>
                    {STATUS_CONFIG[selectedCourse.status].label}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {STATUS_CONFIG[selectedCourse.status].description}
                </p>
              </div>

              <div>
                <Label>Change Status To</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {Object.entries(STATUS_CONFIG).map(([status, config]) => {
                    if (status === selectedCourse.status) return null;
                    
                    const StatusIcon = config.icon;
                    return (
                      <Button
                        key={status}
                        variant="outline"
                        className="justify-start"
                        onClick={() => updateCourseStatus(selectedCourse.course_id, status as CourseStatus)}
                      >
                        <StatusIcon className="w-4 h-4 mr-2" />
                        {config.label}
                      </Button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={() => setSelectedCourse(null)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
