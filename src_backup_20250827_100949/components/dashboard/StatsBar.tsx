import React from 'react';
import { Users, Trophy, BookOpen } from 'lucide-react';

interface StatsBarProps {
  userStats: any;
  userData: any;
}

export default function StatsBar({ userStats, userData }: StatsBarProps) {
  // Calculate stats from real data
  const totalXP = userStats?.xp || 0;
  const currentStreak = userStats?.streak || 0;
  const achievementsCount = userData?.progress?.achievements_unlocked?.length || 0;

  const stats = [
    {
      icon: <Trophy className="w-5 h-5" />,
      value: totalXP.toLocaleString(),
      label: 'Total XP',
      color: 'text-amber-600'
    },
    {
      icon: <Users className="w-5 h-5" />,
      value: currentStreak,
      label: 'Day Streak',
      color: 'text-orange-600'
    },
    {
      icon: <BookOpen className="w-5 h-5" />,
      value: achievementsCount,
      label: 'Achievements',
      color: 'text-yellow-600'
    }
  ];

  return (
    <div className="grid grid-cols-3 gap-6 mb-8">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-3xl font-bold text-gray-800 mb-1">
                {stat.value}
              </div>
              <div className="text-sm font-medium text-gray-600">
                {stat.label}
              </div>
            </div>
            <div className={`${stat.color} opacity-80`}>
              {stat.icon}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
