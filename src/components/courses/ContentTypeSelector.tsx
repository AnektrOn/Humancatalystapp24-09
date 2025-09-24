import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Star, MapPin, Sparkles } from 'lucide-react';

interface ContentTypeSelectorProps {
  activeTab: 'courses' | 'stellar-nexus' | 'roadmap';
  onTabChange: (tab: 'courses' | 'stellar-nexus' | 'roadmap') => void;
  courseCount?: number;
  postCount?: number;
}

export const ContentTypeSelector: React.FC<ContentTypeSelectorProps> = ({
  activeTab,
  onTabChange,
  courseCount = 0,
  postCount = 0
}) => {
  const tabs = [
    {
      id: 'courses' as const,
      label: 'Courses',
      icon: BookOpen,
      description: 'Educational content and lessons',
      count: courseCount,
      color: 'text-blue-600'
    },
    {
      id: 'stellar-nexus' as const,
      label: 'Stellar Nexus',
      icon: Star,
      description: 'Community posts and social content',
      count: postCount,
      color: 'text-purple-600'
    },
    {
      id: 'roadmap' as const,
      label: 'Roadmap',
      icon: MapPin,
      description: 'Learning path and progression',
      count: 0,
      color: 'text-green-600'
    }
  ];

  return (
    <div className="flex justify-center mb-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <Button
              key={tab.id}
              variant={isActive ? "default" : "outline"}
              className={`h-auto p-6 flex flex-col items-center gap-3 transition-all duration-200 ${
                isActive 
                  ? 'bg-gray-900 text-white shadow-lg' 
                  : 'hover:shadow-md hover:scale-105'
              }`}
              onClick={() => onTabChange(tab.id)}
            >
              <div className="flex items-center gap-2">
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : tab.color}`} />
                <span className="font-semibold text-lg">{tab.label}</span>
                {tab.count > 0 && (
                  <Badge variant={isActive ? "secondary" : "default"} className="ml-2">
                    {tab.count}
                  </Badge>
                )}
              </div>
              <p className={`text-sm text-center ${
                isActive ? 'text-gray-200' : 'text-gray-600'
              }`}>
                {tab.description}
              </p>
            </Button>
          );
        })}
      </div>
    </div>
  );
};
