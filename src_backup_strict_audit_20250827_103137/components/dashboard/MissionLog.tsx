import React from 'react';
import { Scroll, Target, Clock, Gift } from 'lucide-react';

interface MissionLogProps {
  userData: any;
}

export default function MissionLog({ userData }: MissionLogProps) {
  // Extract real task data (you can enhance this with actual task queries)
  const coursesCompleted = userData?.progress?.courses_completed?.length || 0;
  const lessonsCompleted = userData?.progress?.lessons_completed?.length || 0;
  const currentStreak = userData?.progress?.daily_streak || 0;

  // Define missions based on real progress
  const missions = [
    {
      id: 1,
      title: 'Daily Scholar',
      description: 'Complete 1 lesson today',
      type: 'daily',
      progress: Math.min(lessonsCompleted, 1),
      target: 1,
      reward: '50 XP',
      timeLeft: '18h',
      completed: lessonsCompleted >= 1
    },
    {
      id: 2,
      title: 'Consistency Master',
      description: 'Maintain a 7-day streak',
      type: 'weekly',
      progress: Math.min(currentStreak, 7),
      target: 7,
      reward: '200 XP + Badge',
      timeLeft: '3d',
      completed: currentStreak >= 7
    },
    {
      id: 3,
      title: 'Course Conqueror',
      description: 'Complete 3 courses',
      type: 'main',
      progress: Math.min(coursesCompleted, 3),
      target: 3,
      reward: '500 XP + Title',
      timeLeft: null,
      completed: coursesCompleted >= 3
    }
  ];

  const getMissionIcon = (type: string) => {
    switch (type) {
      case 'daily': return <Clock className="w-4 h-4" />;
      case 'weekly': return <Target className="w-4 h-4" />;
      case 'main': return <Scroll className="w-4 h-4" />;
      default: return <Target className="w-4 h-4" />;
    }
  };

  const getMissionColor = (type: string) => {
    switch (type) {
      case 'daily': return 'from-blue-500 to-blue-600';
      case 'weekly': return 'from-purple-500 to-purple-600';
      case 'main': return 'from-orange-500 to-orange-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
          <Scroll className="w-5 h-5 text-orange-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-800">Mission Log</h3>
          <p className="text-sm text-gray-600">Active Quests</p>
        </div>
      </div>

      <div className="space-y-4">
        {missions.map((mission) => {
          const progressPercentage = (mission.progress / mission.target) * 100;
          
          return (
            <div 
              key={mission.id} 
              className={`p-4 rounded-xl bg-gradient-to-r ${getMissionColor(mission.type)} text-white`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  {getMissionIcon(mission.type)}
                  <span className="text-xs font-medium uppercase tracking-wider opacity-80">
                    {mission.type} Quest
                  </span>
                </div>
                {mission.timeLeft && (
                  <div className="text-xs opacity-80">
                    {mission.timeLeft}
                  </div>
                )}
              </div>

              <div className="mb-3">
                <h4 className="font-semibold mb-1">{mission.title}</h4>
                <p className="text-sm opacity-90">{mission.description}</p>
              </div>

              {/* Progress Bar */}
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs opacity-80">Progress</span>
                  <span className="text-xs font-medium">
                    {mission.progress}/{mission.target}
                  </span>
                </div>
                <div className="w-full bg-white/20 rounded-full h-2">
                  <div 
                    className="bg-white h-2 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>

              {/* Reward */}
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4 opacity-80" />
                <span className="text-sm font-medium">{mission.reward}</span>
                {mission.completed && (
                  <span className="ml-auto text-xs bg-white/20 px-2 py-1 rounded-full">
                    ✓ Completed
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="mt-4 pt-4 border-t border-gray-200 text-center">
        <div className="text-xs text-gray-600">
          {missions.filter(m => m.completed).length} of {missions.length} missions completed
        </div>
      </div>
    </div>
  );
}