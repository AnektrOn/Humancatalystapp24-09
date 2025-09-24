import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, BookOpen, Clock, Users, Star } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MinimalistCourseCard } from '@/components/courses/MinimalistCourseCard';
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
  chapter_count: number;
  total_lessons: number;
  progress_percentage?: number;
  completed_lessons?: number;
}

const MinimalistCoursesList: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMasterschool, setSelectedMasterschool] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      
      // Use the fixed course service
      const coursesData = await courseServiceFixed.getCourses();
      
      // Add default values for chapter_count and total_lessons
      const coursesWithDefaults = coursesData.map(course => ({
        ...course,
        chapter_count: 0, // Will be calculated when needed
        total_lessons: 0  // Will be calculated when needed
      }));
      
      setCourses(coursesWithDefaults);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  // Filter courses based on search and filters
  const filteredCourses = courses.filter(course => {
    const matchesSearch = searchTerm === '' || 
      course.course_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.school_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesMasterschool = selectedMasterschool === 'all' || 
      course.masterschool === selectedMasterschool;
    
    const matchesDifficulty = selectedDifficulty === 'all' || 
      course.difficulty_level === selectedDifficulty;

    return matchesSearch && matchesMasterschool && matchesDifficulty;
  });

  // Get unique masterschools and difficulty levels for filters
  const masterschools = [...new Set(courses.map(c => c.masterschool))];
  const difficultyLevels = [...new Set(courses.map(c => c.difficulty_level))];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-gray-900 rounded-full animate-spin mx-auto" />
          <div className="text-lg text-gray-600">Loading courses...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <div className="text-4xl mb-4">⚠️</div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Courses</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={loadCourses} className="w-full">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Learning Journey
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Discover courses that will transform your understanding and skills
            </p>
          </div>


          {/* Search and Filters */}
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search courses, topics, or schools..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 py-3 text-lg border-gray-300 focus:border-gray-900 focus:ring-gray-900"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4 justify-center">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">Filter by:</span>
              </div>
              
              <select
                value={selectedMasterschool}
                onChange={(e) => setSelectedMasterschool(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              >
                <option value="all">All Masterschools</option>
                {masterschools.map(school => (
                  <option key={school} value={school}>{school}</option>
                ))}
              </select>

              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              >
                <option value="all">All Levels</option>
                {difficultyLevels.map(level => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {filteredCourses.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="text-6xl mb-4">📚</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Courses Found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || selectedMasterschool !== 'all' || selectedDifficulty !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'No courses are available at the moment'
                }
              </p>
              <Button 
                onClick={() => {
                  setSearchTerm('');
                  setSelectedMasterschool('all');
                  setSelectedDifficulty('all');
                }}
                variant="outline"
              >
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Results Count */}
            <div className="mb-8 text-center">
              <p className="text-gray-600">
                Showing {filteredCourses.length} of {courses.length} courses
              </p>
            </div>

            {/* Courses Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredCourses.map((course) => (
                <MinimalistCourseCard 
                  key={course.course_id} 
                  course={course} 
                  showProgress={false}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MinimalistCoursesList;
