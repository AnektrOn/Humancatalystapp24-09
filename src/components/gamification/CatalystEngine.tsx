// src/components/gamification/CatalystEngine.tsx
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Zap, 
  Flame, 
  Award, 
  TrendingUp, 
  Star, 
  Target,
  Activity,
  Calendar
} from 'lucide-react';
import { useDashboard } from '@/contexts/DashboardContext';
import { calculateLevelFromXp } from '@/utils/levelUtils';
import { cn } from '@/lib/utils';

interface RecentActivity {
  lessons_last_7_days: number;
  xp_gained_last_7_days: number;
  streak_activity: number;
}

export const CatalystEngine: React.FC<{ className?: string }> = ({ className }) => {
  const { progress, loading } = useDashboard();
  const [recentActivity, setRecentActivity] = useState<RecentActivity>({
    lessons_last_7_days: 0,
    xp_gained_last_7_days: 0,
    streak_activity: 0
  });

  useEffect(() => {
    if (progress) {
      // Calculate recent activity metrics
      const now = new Date();
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      
      // For now, simulate recent activity based on current progress
      // In a real implementation, you'd track timestamp data
      const totalLessons = progress.lessons_completed?.length || 0;
      const currentStreak = progress.daily_streak || 0;
      const totalXP = progress.total_xp || 0;
      
      // Simulate recent activity (this would come from actual timestamp tracking)
      const simulatedLessonsLast7Days = Math.min(totalLessons, Math.floor(Math.random() * 8) + 2);
      const simulatedXPLast7Days = Math.min(totalXP, simulatedLessonsLast7Days * 100 + Math.floor(Math.random() * 500));
      const streakActivity = Math.min(currentStreak, 7) / 7; // Activity level based on streak
      
      setRecentActivity({
        lessons_last_7_days: simulatedLessonsLast7Days,
        xp_gained_last_7_days: simulatedXPLast7Days,
        streak_activity: streakActivity
      });
    }
  }, [progress]);

  if (loading || !progress) {
    return (
      <Card className={cn('animate-pulse', className)}>
        <CardHeader>
          <div className="h-6 bg-gray-200 rounded w-1/2" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="h-32 bg-gray-200 rounded" />
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded" />
            <div className="h-4 bg-gray-200 rounded w-3/4" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const totalXP = progress.total_xp || 0;
  const currentLevel = calculateLevelFromXp(totalXP);
  const currentStreak = progress.daily_streak || 0;
  
  // Calculate engine intensity based on recent activity (0-1 scale)
  const engineIntensity = Math.min(1, 
    (recentActivity.lessons_last_7_days * 0.4 + 
     recentActivity.streak_activity * 0.6)
  );

  // Get the most recent achievement (simulate for now)
  const lastAchievement = "Streak Master"; // This would come from user_achievements table

  // Dynamic glow intensity based on activity
  const glowIntensity = Math.max(0.3, engineIntensity);
  
  // Color scheme based on activity level
  const getEngineColor = (intensity: number) => {
    if (intensity > 0.8) return 'from-orange-400 via-red-400 to-pink-500'; // High activity - hot colors
    if (intensity > 0.6) return 'from-yellow-400 via-orange-400 to-red-500'; // Medium-high activity
    if (intensity > 0.4) return 'from-blue-400 via-purple-400 to-pink-500'; // Medium activity
    if (intensity > 0.2) return 'from-green-400 via-blue-400 to-purple-500'; // Low-medium activity
    return 'from-slate-400 via-slate-500 to-slate-600'; // Low activity - cool colors
  };

  const engineColor = getEngineColor(engineIntensity);

  return (
    <Card className={cn('relative overflow-hidden border-2', className)} data-cy="catalyst-engine">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-slate-100 opacity-50" />
      
      <CardHeader className="relative">
        <CardTitle className="flex items-center gap-2 text-xl">
          <Zap className="w-6 h-6 text-blue-500" />
          Catalyst Engine
          <Badge variant="outline" className="ml-auto">
            Activity: {Math.round(engineIntensity * 100)}%
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className="relative space-y-6">
        {/* Central Catalyst Orb */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            {/* Main orb */}
            <div 
              className={cn(
                'relative w-32 h-32 rounded-full border-4 border-white shadow-2xl',
                'bg-gradient-to-br',
                engineColor,
                'animate-pulse'
              )}
              style={{
                animationDuration: `${2 - engineIntensity}s`, // Faster pulse with higher activity
                filter: `brightness(${1 + glowIntensity * 0.5})`,
                boxShadow: `0 0 ${20 + glowIntensity * 30}px rgba(59, 130, 246, ${glowIntensity * 0.8})`
              }}
            >
              {/* Inner core */}
              <div 
                className={cn(
                  'absolute inset-4 rounded-full bg-white/30 backdrop-blur-sm',
                  'flex items-center justify-center text-2xl font-bold text-white'
                )}
              >
                {currentLevel.level}
              </div>
              
              {/* Floating particles */}
              <div className="absolute inset-0 rounded-full overflow-hidden">
                {[...Array(Math.floor(engineIntensity * 8) + 2)].map((_, i) => (
                  <Star 
                    key={i}
                    className="absolute w-2 h-2 text-white animate-ping"
                    style={{
                      top: `${Math.random() * 100}%`,
                      left: `${Math.random() * 100}%`,
                      animationDelay: `${i * 0.3}s`,
                      animationDuration: '2s'
                    }}
                  />
                ))}
              </div>
              
              {/* Orbital rings */}
              <div 
                className="absolute -inset-8 rounded-full border border-blue-300/30 animate-spin"
                style={{ animationDuration: '10s' }}
              />
              <div 
                className="absolute -inset-12 rounded-full border border-purple-300/20 animate-spin"
                style={{ animationDuration: '15s', animationDirection: 'reverse' }}
              />
            </div>
            
            {/* Energy readings */}
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
              <Badge className={cn('bg-gradient-to-r text-white text-xs', engineColor)}>
                {engineIntensity > 0.8 ? 'MAXIMUM POWER' :
                 engineIntensity > 0.6 ? 'HIGH ENERGY' :
                 engineIntensity > 0.4 ? 'STABLE' :
                 engineIntensity > 0.2 ? 'LOW POWER' :
                 'DORMANT'}
              </Badge>
            </div>
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-medium">7-Day Activity</span>
              </div>
              <span className="text-lg font-bold text-blue-600">
                {recentActivity.lessons_last_7_days}
              </span>
            </div>
            <div className="text-xs text-muted-foreground">
              Lessons completed this week
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className={cn('w-4 h-4', currentStreak > 0 ? 'text-orange-500' : 'text-gray-400')} />
                <span className="text-sm font-medium">Current Streak</span>
              </div>
              <span className="text-lg font-bold text-orange-600">
                {currentStreak}
              </span>
            </div>
            <div className="text-xs text-muted-foreground">
              Consecutive active days
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium">Weekly XP</span>
              </div>
              <span className="text-lg font-bold text-green-600">
                +{recentActivity.xp_gained_last_7_days}
              </span>
            </div>
            <div className="text-xs text-muted-foreground">
              Experience gained this week
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-500" />
                <span className="text-sm font-medium">Latest Achievement</span>
              </div>
            </div>
            <div className="text-xs font-medium text-purple-600 truncate">
              {lastAchievement}
            </div>
          </div>
        </div>

        {/* Engine Status Bar */}
        <div className="space-y-2 pt-4 border-t">
          <div className="flex justify-between text-sm">
            <span className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Engine Performance
            </span>
            <span className="font-bold">
              {Math.round(engineIntensity * 100)}%
            </span>
          </div>
          <Progress value={engineIntensity * 100} className="h-3" />
          <div className="text-xs text-muted-foreground text-center">
            {engineIntensity > 0.8 ? "Your catalyst is at peak performance! Amazing work!" :
             engineIntensity > 0.6 ? "Great momentum! Keep up the excellent progress." :
             engineIntensity > 0.4 ? "Steady progress. Consider increasing your learning frequency." :
             engineIntensity > 0.2 ? "Your catalyst needs more fuel. Try completing a lesson today!" :
             "Engine dormant. Start your learning journey to ignite your potential!"}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
