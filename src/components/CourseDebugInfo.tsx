import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface CourseDebugInfoProps {
  userId: string;
}

export const CourseDebugInfo: React.FC<CourseDebugInfoProps> = ({ userId }) => {
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDebugInfo();
  }, [userId]);

  const loadDebugInfo = async () => {
    try {
      setLoading(true);

      // Get all courses metadata
      const { data: coursesMetadata, error: coursesError } = await supabase
        .from('courses_metadata')
        .select('*')
        .order('created_at', { ascending: false });

      // Get all course structures
      const { data: courseStructures, error: structuresError } = await supabase
        .from('course_structure')
        .select('*');

      // Get all course content
      const { data: courseContent, error: contentError } = await supabase
        .from('course_content')
        .select('*');

      setDebugInfo({
        coursesMetadata: coursesMetadata || [],
        courseStructures: courseStructures || [],
        courseContent: courseContent || [],
        errors: {
          courses: coursesError,
          structures: structuresError,
          content: contentError
        }
      });
    } catch (error) {
      console.error('Error loading debug info:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Course Debug Info - Loading...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center">Loading debug information...</div>
        </CardContent>
      </Card>
    );
  }

  if (!debugInfo) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Course Debug Info - Error</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-red-600">Failed to load debug information</div>
        </CardContent>
      </Card>
    );
  }

  const { coursesMetadata, courseStructures, courseContent, errors } = debugInfo;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Course Debug Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{coursesMetadata.length}</div>
            <div className="text-sm text-blue-800">Total Courses</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{courseStructures.length}</div>
            <div className="text-sm text-green-800">Course Structures</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{courseContent.length}</div>
            <div className="text-sm text-purple-800">Lesson Content</div>
          </div>
        </div>

        {/* Errors */}
        {(errors.courses || errors.structures || errors.content) && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <h3 className="font-semibold text-red-800 mb-2">Errors:</h3>
            {errors.courses && <div className="text-sm text-red-600">Courses: {errors.courses.message}</div>}
            {errors.structures && <div className="text-sm text-red-600">Structures: {errors.structures.message}</div>}
            {errors.content && <div className="text-sm text-red-600">Content: {errors.content.message}</div>}
          </div>
        )}

        {/* Courses Details */}
        <div>
          <h3 className="font-semibold mb-3">Course Details:</h3>
          <div className="space-y-3">
            {coursesMetadata.map((course: any) => {
              const structure = courseStructures.find((s: any) => s.course_id === course.course_id);
              const content = courseContent.filter((c: any) => c.course_id === course.course_id);
              
              return (
                <div key={course.course_id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{course.course_title}</h4>
                    <div className="flex space-x-2">
                      <Badge variant={course.status === 'published' ? 'default' : 'secondary'}>
                        {course.status}
                      </Badge>
                      <Badge variant="outline">{course.masterschool}</Badge>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>Course ID: {course.course_id}</div>
                    <div>School: {course.school_name}</div>
                    <div>Difficulty: {course.difficulty_level}</div>
                    <div>XP Threshold: {course.xp_threshold}</div>
                    <div className="flex items-center space-x-4">
                      <span className={structure ? 'text-green-600' : 'text-red-600'}>
                        Structure: {structure ? '✅' : '❌'}
                      </span>
                      <span className="text-blue-600">
                        Content: {content.length} lessons
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Missing Structures */}
        {coursesMetadata.filter((course: any) => 
          !courseStructures.find((s: any) => s.course_id === course.course_id)
        ).length > 0 && (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h3 className="font-semibold text-yellow-800 mb-2">Courses Missing Structure:</h3>
            <div className="space-y-1">
              {coursesMetadata
                .filter((course: any) => !courseStructures.find((s: any) => s.course_id === course.course_id))
                .map((course: any) => (
                  <div key={course.course_id} className="text-sm text-yellow-700">
                    • {course.course_title} (ID: {course.course_id})
                  </div>
                ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
