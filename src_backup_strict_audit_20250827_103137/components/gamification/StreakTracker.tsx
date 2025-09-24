import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Flame, Calendar, Target, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StreakData {
  currentStreak: number;
  longestStreak: number;
  totalDays: number;
  lastActivityDate: Date;
  weeklyActivity: boolean[];
}

interface StreakTrackerProps {
  streakData: StreakData;
  className?: string;
}

export const StreakTracker: React.FC<StreakTrackerProps> = ({
  streakData,
  className
}) => {
  const today = new Date();
  const isTodayActive = streakData.lastActivityDate.toDateString() === today.toDateString();
  
  const getStreakMessage = (streak: number) => {
    if (streak === 0) return "Start your learning journey!";
    if (streak === 1) return "Great start! Keep it up!";
    if (streak < 7) return "Building momentum!";
    if (streak < 30) return "Consistency is key!";
    if (streak < 100) return "You're on fire!";
    return "Unstoppable!";
  };

  const getStreakColor = (streak: number) => {
    if (streak === 0) return "text-muted-foreground";
    if (streak < 7) return "text-orange-500";
    if (streak < 30) return "text-red-500";
    if (streak < 100) return "text-purple-500";
    return "text-yellow-500";
  };

  return (
    <Card className={cn("glass-card", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-orange-500" />
          Learning Streak
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Streak */}
        <div className="text-center">
          <div className={cn("text-4xl font-bold mb-2", getStreakColor(streakData.currentStreak))}>
            {streakData.currentStreak}
          </div>
          <p className="text-sm text-muted-foreground">
            {getStreakMessage(streakData.currentStreak)}
          </p>
        </div>

        {/* Weekly Calendar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">This Week</span>
            <Badge variant="outline" className="text-xs">
              {streakData.weeklyActivity.filter(day => day).length}/7 days
            </Badge>
          </div>
          
          <div className="grid grid-cols-7 gap-1">
            {streakData.weeklyActivity.map((active, index) => (
              <div
                key={index}
                className={cn(
                  "w-8 h-8 rounded-md flex items-center justify-center text-xs",
                  active 
                    ? "bg-green-500 text-white" 
                    : "bg-muted text-muted-foreground"
                )}
              >
                {index + 1}
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 pt-2 border-t">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Target className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">Longest</span>
            </div>
            <div className="text-lg font-bold text-blue-500">
              {streakData.longestStreak}
            </div>
            <p className="text-xs text-muted-foreground">days</p>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Zap className="h-4 w-4 text-yellow-500" />
              <span className="text-sm font-medium">Total</span>
            </div>
            <div className="text-lg font-bold text-yellow-500">
              {streakData.totalDays}
            </div>
            <p className="text-xs text-muted-foreground">days</p>
          </div>
        </div>

        {/* Today's Status */}
        <div className={cn(
          "p-3 rounded-lg text-center",
          isTodayActive 
            ? "bg-green-500/10 border border-green-500/20" 
            : "bg-muted/50"
        )}>
          <div className="flex items-center justify-center gap-2">
            <Calendar className="h-4 w-4" />
            <span className="text-sm font-medium">
              {isTodayActive ? "Today's goal completed! 🎉" : "Complete today's goal"}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}; 