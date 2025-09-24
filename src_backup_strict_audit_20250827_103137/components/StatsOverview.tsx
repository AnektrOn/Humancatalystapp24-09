
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Zap, Target, Trophy, Flame } from 'lucide-react';
import { UserStats } from '@/pages/Index';

interface StatsOverviewProps {
  stats: UserStats;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ stats }) => {
  const xpPercentage = ((stats.xp % 100) / 100) * 100;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {/* Level & XP Card */}
      <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              <span className="font-semibold">Level {stats.level}</span>
            </div>
            <span className="text-sm opacity-90">{stats.xp % 100}/100 XP</span>
          </div>
          <Progress 
            value={xpPercentage} 
            className="h-2 bg-purple-400"
          />
          <p className="text-xs mt-2 opacity-90">
            {100 - (stats.xp % 100)} XP to next level
          </p>
        </CardContent>
      </Card>

      {/* Total Habits */}
      <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <Target className="h-8 w-8" />
            <div>
              <p className="text-2xl font-bold">{stats.totalHabits}</p>
              <p className="text-sm opacity-90">Total Habits</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Today's Progress */}
      <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <Trophy className="h-8 w-8" />
            <div>
              <p className="text-2xl font-bold">{stats.completedToday}</p>
              <p className="text-sm opacity-90">Completed Today</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Longest Streak */}
      <Card className="bg-gradient-to-br from-orange-500 to-red-500 text-white border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <Flame className="h-8 w-8" />
            <div>
              <p className="text-2xl font-bold">{stats.longestStreak}</p>
              <p className="text-sm opacity-90">Longest Streak</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
