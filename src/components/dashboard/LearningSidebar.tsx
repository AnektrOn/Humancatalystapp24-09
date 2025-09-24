import React, { useState } from 'react';
import { 
  X, 
  ChevronDown, 
  ChevronRight, 
  BookOpen, 
  Settings, 
  Award, 
  BarChart3,
  Laptop,
  Users
} from 'lucide-react';

interface LearningSidebarProps {
  userData: any;
  onClose: () => void;
}

export default function LearningSidebar({ userData, onClose }: LearningSidebarProps) {
  const [expandedSections, setExpandedSections] = useState<string[]>(['learning-paths']);

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const sidebarSections = [
    {
      id: 'learning-paths',
      title: 'Learning Paths',
      icon: <BookOpen className="w-5 h-5" />,
      items: [
        { name: 'Frontend Development', progress: 65, color: 'blue' },
        { name: 'Data Science', progress: 30, color: 'green' },
        { name: 'Digital Marketing', progress: 80, color: 'purple' }
      ]
    },
    {
      id: 'study-tools',
      title: 'Study Tools',
      icon: <Laptop className="w-5 h-5" />,
      items: [
        { name: 'Flashcards', available: true },
        { name: 'Mind Maps', available: true },
        { name: 'Practice Tests', available: false },
        { name: 'Study Groups', available: true }
      ]
    },
    {
      id: 'progress-summary',
      title: 'Progress Summary',
      icon: <BarChart3 className="w-5 h-5" />,
      items: []
    },
    {
      id: 'achievements-rewards',
      title: 'Achievements & Rewards',
      icon: <Award className="w-5 h-5" />,
      items: []
    }
  ];

  const getProgressColor = (color: string) => {
    switch (color) {
      case 'blue': return 'bg-blue-500';
      case 'green': return 'bg-green-500';
      case 'purple': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg h-fit">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800">Learning Hub</h3>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {sidebarSections.map((section) => {
          const isExpanded = expandedSections.includes(section.id);
          
          return (
            <div key={section.id} className="border-b border-gray-200 last:border-b-0 pb-4 last:pb-0">
              <button
                onClick={() => toggleSection(section.id)}
                className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-white/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="text-gray-600">
                    {section.icon}
                  </div>
                  <span className="font-medium text-gray-800">{section.title}</span>
                </div>
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                )}
              </button>

              {isExpanded && (
                <div className="mt-3 ml-6 space-y-2">
                  {section.id === 'learning-paths' && section.items.map((item: any, index) => (
                    <div key={index} className="p-3 bg-white/50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-800">{item.name}</span>
                        <span className="text-xs text-gray-600">{item.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(item.color)}`}
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    </div>
                  ))}

                  {section.id === 'study-tools' && section.items.map((item: any, index) => (
                    <div key={index} className="flex items-center justify-between p-2 rounded-lg">
                      <span className="text-sm text-gray-700">{item.name}</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        item.available 
                          ? 'bg-green-100 text-green-600' 
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        {item.available ? 'Available' : 'Locked'}
                      </span>
                    </div>
                  ))}

                  {section.id === 'progress-summary' && (
                    <div className="space-y-3">
                      <div className="p-3 bg-white/50 rounded-lg">
                        <div className="text-sm font-medium text-gray-800 mb-1">This Week</div>
                        <div className="text-xs text-gray-600">
                          {userData?.progress?.lessons_completed?.length || 0} lessons completed
                        </div>
                        <div className="text-xs text-gray-600">
                          {userData?.progress?.total_watch_time_minutes || 0} minutes studied
                        </div>
                      </div>
                      <div className="p-3 bg-white/50 rounded-lg">
                        <div className="text-sm font-medium text-gray-800 mb-1">All Time</div>
                        <div className="text-xs text-gray-600">
                          {userData?.progress?.total_xp || 0} total XP
                        </div>
                        <div className="text-xs text-gray-600">
                          {userData?.progress?.achievements_unlocked?.length || 0} achievements
                        </div>
                      </div>
                    </div>
                  )}

                  {section.id === 'achievements-rewards' && (
                    <div className="space-y-2">
                      <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                        <div className="text-sm font-medium text-amber-800 mb-1">
                          🏆 Latest Achievement
                        </div>
                        <div className="text-xs text-amber-600">
                          "First Steps" - Completed your first lesson
                        </div>
                      </div>
                      <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="text-sm font-medium text-blue-800 mb-1">
                          🎯 Next Goal
                        </div>
                        <div className="text-xs text-blue-600">
                          "Streak Master" - Maintain a 7-day streak
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Actions */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <button className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/50 transition-colors">
          <Settings className="w-5 h-5 text-gray-600" />
          <span className="text-sm font-medium text-gray-800">Settings</span>
        </button>
      </div>
    </div>
  );
}
