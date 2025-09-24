import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, Users, Star, ChevronRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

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

interface MinimalistCourseCardProps {
  course: Course;
  showProgress?: boolean;
}

export const MinimalistCourseCard: React.FC<MinimalistCourseCardProps> = ({ 
  course, 
  showProgress = false 
}) => {
  const {
    course_id,
    course_title,
    course_description,
    school_name,
    masterschool,
    difficulty_level,
    topic,
    duration_hours,
    chapter_count,
    total_lessons,
    progress_percentage = 0,
    completed_lessons = 0
  } = course;

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-0 bg-white/50 backdrop-blur-sm hover:bg-white/70">
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary" className="text-xs font-medium px-2 py-1">
                {masterschool}
              </Badge>
              <Badge variant="outline" className="text-xs px-2 py-1">
                {difficulty_level}
              </Badge>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-1 leading-tight">
              {course_title}
            </h3>
            <p className="text-sm text-gray-600 mb-2">{school_name}</p>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
        </div>

        {/* Description */}
        <p className="text-gray-700 text-sm leading-relaxed mb-4 line-clamp-2">
          {topic}
        </p>

        {/* Progress Bar */}
        {showProgress && progress_percentage > 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
              <span>Progress</span>
              <span>{Math.round(progress_percentage)}%</span>
            </div>
            <Progress value={progress_percentage} className="h-2" />
            <p className="text-xs text-gray-500 mt-1">
              {completed_lessons} of {total_lessons} lessons completed
            </p>
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <BookOpen className="w-4 h-4" />
              <span>{chapter_count} chapters</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{duration_hours}h</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>{total_lessons} lessons</span>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-4">
          <Link to={`/app/courses/${course_id}`}>
            <div className="w-full bg-gray-900 text-white py-3 px-4 rounded-lg text-sm font-medium text-center hover:bg-gray-800 transition-colors">
              {showProgress && progress_percentage > 0 ? 'Continue Learning' : 'Start Course'}
            </div>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};
