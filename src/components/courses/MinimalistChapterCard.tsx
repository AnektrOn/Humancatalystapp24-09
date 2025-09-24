import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight, Play } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Chapter {
  course_id: number;
  course_title: string;
  chapter_id: string;
  chapter_title: string;
  chapter_order: number;
  lesson_count: number;
  lesson_titles: string;
}

interface MinimalistChapterCardProps {
  chapter: Chapter;
  showLessonPreview?: boolean;
}

export const MinimalistChapterCard: React.FC<MinimalistChapterCardProps> = ({ 
  chapter, 
  showLessonPreview = true 
}) => {
  const {
    course_id,
    course_title,
    chapter_id,
    chapter_title,
    chapter_order,
    lesson_count,
    lesson_titles
  } = chapter;

  // Parse lesson titles for preview
  const lessonTitlesArray = lesson_titles ? lesson_titles.split(' | ').slice(0, 3) : [];

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-0 bg-white/50 backdrop-blur-sm hover:bg-white/70">
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="text-xs font-medium px-2 py-1">
                Chapter {chapter_order}
              </Badge>
              <Badge variant="secondary" className="text-xs px-2 py-1">
                {lesson_count} lessons
              </Badge>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1 leading-tight">
              {chapter_title}
            </h3>
            <p className="text-sm text-gray-600">{course_title}</p>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
        </div>

        {/* Lesson Preview */}
        {showLessonPreview && lessonTitlesArray.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-gray-500 mb-2">Lessons in this chapter:</p>
            <div className="space-y-1">
              {lessonTitlesArray.map((title, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-gray-700">
                  <Play className="w-3 h-3 text-gray-400" />
                  <span className="truncate">{title}</span>
                </div>
              ))}
              {lesson_count > 3 && (
                <p className="text-xs text-gray-500 ml-5">
                  +{lesson_count - 3} more lessons
                </p>
              )}
            </div>
          </div>
        )}

        {/* Action Button */}
        <div className="mt-4">
          <Link to={`/app/courses/${course_id}/chapter/${chapter_id}`}>
            <div className="w-full bg-gray-900 text-white py-3 px-4 rounded-lg text-sm font-medium text-center hover:bg-gray-800 transition-colors flex items-center justify-center gap-2">
              <BookOpen className="w-4 h-4" />
              View Chapter
            </div>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};
