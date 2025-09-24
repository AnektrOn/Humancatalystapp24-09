import React from 'react';
import { Progress } from '@/components/ui/progress';
import { Section } from '@/types/progressMap';

interface MiniMapProps {
  sections: Section[];
}

export const MiniMap: React.FC<MiniMapProps> = ({ sections }) => {
  return (
    <div className="fixed top-20 right-4 z-40 bg-white rounded-lg shadow-xl border p-4 w-64">
      <h4 className="text-sm font-bold mb-3">Progress Overview</h4>
      <div className="space-y-3">
        {sections.map(section => {
          const completedLessons = section.lessons.filter(l => l.completed).length;
          const totalLessons = section.lessons.length;
          const progressPercent = completedLessons / totalLessons * 100;
          
          return (
            <div key={section.id} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">{section.title}</span>
                <span className="text-gray-500">{completedLessons}/{totalLessons}</span>
              </div>
              <Progress value={progressPercent} className="h-2" />
            </div>
          );
        })}
      </div>
    </div>
  );
};