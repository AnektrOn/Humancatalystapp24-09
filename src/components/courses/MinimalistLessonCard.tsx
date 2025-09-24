import React from 'react';
import { Link } from 'react-router-dom';
import { Play, BookOpen, Clock, CheckCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Lesson {
  lesson_id: string;
  lesson_title: string;
  lesson_content: string;
  attached_to_chapter: string;
  chapter_id: string;
  course_id: number;
  course_title: string;
  school_name: string;
  masterschool: string;
  difficulty_level: string;
  chapter_title: string;
  chapter_order: number;
}

interface MinimalistLessonCardProps {
  lesson: Lesson;
  isCompleted?: boolean;
  showChapterInfo?: boolean;
}

export const MinimalistLessonCard: React.FC<MinimalistLessonCardProps> = ({ 
  lesson, 
  isCompleted = false,
  showChapterInfo = true 
}) => {
  const {
    lesson_id,
    lesson_title,
    lesson_content,
    chapter_title,
    chapter_order,
    course_title,
    school_name,
    masterschool,
    difficulty_level
  } = lesson;

  return (
    <Card className={`group hover:shadow-lg transition-all duration-300 border-0 ${
      isCompleted 
        ? 'bg-green-50/50 backdrop-blur-sm hover:bg-green-50/70' 
        : 'bg-white/50 backdrop-blur-sm hover:bg-white/70'
    }`}>
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              {showChapterInfo && (
                <Badge variant="outline" className="text-xs font-medium px-2 py-1">
                  Chapter {chapter_order}
                </Badge>
              )}
              <Badge variant="secondary" className="text-xs px-2 py-1">
                {masterschool}
              </Badge>
              {isCompleted && (
                <Badge variant="default" className="text-xs px-2 py-1 bg-green-600">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Completed
                </Badge>
              )}
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1 leading-tight">
              {lesson_title}
            </h3>
            {showChapterInfo && (
              <p className="text-sm text-gray-600">{chapter_title}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isCompleted ? (
              <CheckCircle className="w-5 h-5 text-green-600" />
            ) : (
              <Play className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
            )}
          </div>
        </div>

        {/* Content Preview */}
        <div className="mb-4">
          <p className="text-gray-700 text-sm leading-relaxed line-clamp-3">
            {lesson_content}
          </p>
        </div>

        {/* Course Info */}
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <BookOpen className="w-4 h-4" />
            <span className="font-medium">{course_title}</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">{school_name}</p>
        </div>

        {/* Action Button */}
        <div className="mt-4">
          <Link to={`/app/courses/${lesson.course_id}/lesson/${lesson_id}`}>
            <div className={`w-full py-3 px-4 rounded-lg text-sm font-medium text-center transition-colors flex items-center justify-center gap-2 ${
              isCompleted
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-gray-900 text-white hover:bg-gray-800'
            }`}>
              {isCompleted ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Mastered
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Begin Quest
                </>
              )}
            </div>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};
