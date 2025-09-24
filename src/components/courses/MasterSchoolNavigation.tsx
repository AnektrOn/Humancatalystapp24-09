import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { 
  Flame, 
  Eye, 
  Crown, 
  Sparkles, 
  Lock, 
  Search, 
  Filter,
  BookOpen,
  Clock,
  Trophy,
  Star,
  ChevronRight
} from 'lucide-react';
import { courseServiceNew, MASTERSCHOOL_CONFIG } from '@/services/courseServiceNew';
import { useAuth } from '@/hooks/useAuth';
import { 
  MasterSchool, 
  MasterSchoolProgression, 
  ProcessedCourse, 
  CourseFilters,
  CourseSearchResult 
} from '@/types/courseNew';

const SCHOOL_ICONS = {
  'Ignition': Flame,
  'Insight': Eye,
  'Transformation': Crown,
  'God mode': Sparkles
};

interface MasterSchoolNavigationProps {
  onCourseSelect?: (courseId: number) => void;
}

export const MasterSchoolNavigation: React.FC<MasterSchoolNavigationProps> = ({
  onCourseSelect
}) => {
  const { user } = useAuth();
  const [progression, setProgression] = useState<MasterSchoolProgression | null>(null);
  const [searchResults, setSearchResults] = useState<CourseSearchResult | null>(null);
  const [selectedSchool, setSelectedSchool] = useState<MasterSchool | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<CourseFilters>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadCourses();
    }
  }, [user, selectedSchool, searchQuery, filters]);

  const loadData = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const progressionData = await courseServiceNew.getMasterSchoolProgression(user.id);
      setProgression(progressionData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load progression data');
    } finally {
      setLoading(false);
    }
  };

  const loadCourses = async () => {
    if (!user) return;

    try {
      const courseFilters: CourseFilters = {
        ...filters,
        search: searchQuery || undefined,
        masterschool: selectedSchool !== 'all' ? [selectedSchool] : undefined
      };

      const results = await courseServiceNew.getCourses(user.id, courseFilters);
      setSearchResults(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load courses');
    }
  };

  const handleSchoolSelect = (school: MasterSchool | 'all') => {
    setSelectedSchool(school);
  };

  const handleCourseClick = (courseId: number) => {
    if (onCourseSelect) {
      onCourseSelect(courseId);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading your learning journey...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-8">
        <div className="text-red-600 mb-2">⚠️ Error</div>
        <p className="text-gray-600">{error}</p>
        <Button onClick={loadData} className="mt-4">Try Again</Button>
      </div>
    );
  }

  if (!progression || !searchResults) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-600">No data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* XP Progress Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Your Learning Journey</span>
            <Badge variant="secondary" className="text-lg px-3 py-1">
              {progression.current_xp.toLocaleString()} XP
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="text-sm text-gray-600">
              Current School: <span className="font-semibold text-gray-900">
                {MASTERSCHOOL_CONFIG[progression.current_school].name}
              </span>
            </div>
            
            {progression.next_unlock && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Next: {MASTERSCHOOL_CONFIG[progression.next_unlock.school].name}</span>
                  <span>{progression.next_unlock.xp_needed.toLocaleString()} XP needed</span>
                </div>
                <Progress 
                  value={Math.max(0, 100 - (progression.next_unlock.xp_needed / MASTERSCHOOL_CONFIG[progression.next_unlock.school].xpRequired) * 100)}
                  className="h-2"
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Master Schools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(MASTERSCHOOL_CONFIG).map(([key, config]) => {
          const school = key as MasterSchool;
          const schoolData = progression.schools.find(s => s.school === school);
          const Icon = SCHOOL_ICONS[school];
          const isSelected = selectedSchool === school;
          const isUnlocked = schoolData?.unlocked || false;

          return (
            <Card 
              key={school}
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                isSelected ? `ring-2 ring-blue-500 ${config.bgColor}` : ''
              } ${!isUnlocked ? 'opacity-60' : ''}`}
              onClick={() => handleSchoolSelect(school)}
            >
              <CardContent className="p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <div className={`p-2 rounded-lg ${config.bgColor}`}>
                    {isUnlocked ? (
                      <Icon className={`h-5 w-5 ${config.color}`} />
                    ) : (
                      <Lock className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm truncate">{config.name}</h3>
                    <p className="text-xs text-gray-500 truncate">{config.description}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span>Courses: {schoolData?.course_count || 0}</span>
                    {!isUnlocked && (
                      <span className="text-gray-500">
                        {config.xpRequired.toLocaleString()} XP
                      </span>
                    )}
                  </div>
                  
                  {schoolData && (
                    <Progress 
                      value={schoolData.progress_percentage} 
                      className="h-1"
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* All Schools Option */}
      <Card 
        className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
          selectedSchool === 'all' ? 'ring-2 ring-blue-500 bg-blue-50' : ''
        }`}
        onClick={() => handleSchoolSelect('all')}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-gray-100">
                <BookOpen className="h-5 w-5 text-gray-600" />
              </div>
              <div>
                <h3 className="font-semibold">All Schools</h3>
                <p className="text-sm text-gray-500">Browse all available courses</p>
              </div>
            </div>
            <Badge variant="outline">
              {searchResults.total_count} courses
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search courses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" size="sm">
          <Filter className="h-4 w-4 mr-2" />
          Filters
        </Button>
      </div>

      {/* Course Results */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">
            {selectedSchool === 'all' 
              ? 'All Courses' 
              : `${MASTERSCHOOL_CONFIG[selectedSchool].name} Courses`
            }
          </h3>
          <span className="text-sm text-gray-500">
            {searchResults.filtered_count} of {searchResults.total_count} courses
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {searchResults.courses.map((course) => (
            <CourseCard 
              key={course.metadata.course_id}
              course={course}
              onClick={() => handleCourseClick(course.metadata.course_id)}
            />
          ))}
        </div>

        {searchResults.courses.length === 0 && (
          <div className="text-center py-8">
            <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No courses found</h3>
            <p className="text-gray-500">
              {selectedSchool === 'all' 
                ? 'Try adjusting your search or filters'
                : 'No courses available in this school yet'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// Course Card Component
interface CourseCardProps {
  course: ProcessedCourse;
  onClick: () => void;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, onClick }) => {
  const config = MASTERSCHOOL_CONFIG[course.metadata.masterschool];
  const Icon = SCHOOL_ICONS[course.metadata.masterschool];

  return (
    <Card 
      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
        !course.unlocked ? 'opacity-60' : ''
      }`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className={`p-2 rounded-lg ${config.bgColor}`}>
              {course.unlocked ? (
                <Icon className={`h-4 w-4 ${config.color}`} />
              ) : (
                <Lock className="h-4 w-4 text-gray-400" />
              )}
            </div>
            <Badge 
              variant="outline" 
              className={`text-xs ${config.color} ${config.borderColor}`}
            >
              {course.metadata.masterschool}
            </Badge>
          </div>

          {/* Content */}
          <div>
            <h4 className="font-semibold text-sm line-clamp-2 mb-1">
              {course.metadata.course_title}
            </h4>
            <p className="text-xs text-gray-500 mb-2">
              {course.metadata.school_name}
            </p>
            
            {course.metadata.topic && (
              <Badge variant="secondary" className="text-xs">
                {course.metadata.topic}
              </Badge>
            )}
          </div>

          {/* Progress */}
          {course.progress && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span>Progress</span>
                <span>{course.overall_progress_percentage}%</span>
              </div>
              <Progress value={course.overall_progress_percentage} className="h-1" />
            </div>
          )}

          {/* Stats */}
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-3">
              <span className="flex items-center">
                <BookOpen className="h-3 w-3 mr-1" />
                {course.total_lessons} lessons
              </span>
              <span className="flex items-center">
                <Clock className="h-3 w-3 mr-1" />
                {course.metadata.duration_hours}h
              </span>
            </div>
            
            {!course.unlocked && (
              <span className="text-orange-500 font-medium">
                {course.xp_needed} XP needed
              </span>
            )}
          </div>

          {/* Action */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">
              {course.metadata.difficulty_level}
            </span>
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
