// src/components/gamification/PlayerRankRefactored.tsx
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Crown, Star, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { calculateLevelFromXp, calculateLevelProgress } from '@/utils/levelUtils';
import { Database } from '@/integrations/supabase/types';

type Profile = Database['public']['Tables']['profiles']['Row'];
type Progress = Database['public']['Tables']['user_progress']['Row'];

interface PlayerRankCardProps {
  profile: Profile;
  progress: Progress;
  variant?: 'compact' | 'card' | 'inline' | 'detailed';
  showProgress?: boolean;
  className?: string;
}

export const PlayerRankCard: React.FC<PlayerRankCardProps> = ({ 
  profile, 
  progress, 
  variant = 'inline',
  showProgress = false,
  className 
}) => {
  // Data now comes from props, no fetching inside the component
  const totalXp = progress.total_xp || 0;
  
  // The logic is now clean and simple
  const currentLevel = calculateLevelFromXp(totalXp);
  const levelProgress = calculateLevelProgress(totalXp);
  
  // Get appropriate icon based on level ranges
  const getLevelIcon = (level: number) => {
    if (level >= 40) return Crown;
    if (level >= 20) return Star;
    return Zap;
  };

  const Icon = getLevelIcon(currentLevel.level);

  // Get level-based styling
  const getLevelStyling = (level: number) => {
    if (level >= 40) return {
      badge: 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-yellow-300',
      icon: 'text-yellow-400',
      glow: 'shadow-lg shadow-yellow-400/20'
    };
    if (level >= 30) return {
      badge: 'bg-gradient-to-r from-purple-500 to-pink-500 text-white border-purple-300',
      icon: 'text-purple-400',
      glow: 'shadow-lg shadow-purple-400/20'
    };
    if (level >= 20) return {
      badge: 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-blue-300',
      icon: 'text-blue-400',
      glow: 'shadow-lg shadow-blue-400/20'
    };
    if (level >= 10) return {
      badge: 'bg-gradient-to-r from-green-500 to-emerald-600 text-white border-green-300',
      icon: 'text-green-400',
      glow: 'shadow-lg shadow-green-400/20'
    };
    return {
      badge: 'bg-gradient-to-r from-slate-500 to-slate-600 text-white border-slate-300',
      icon: 'text-slate-400',
      glow: ''
    };
  };

  const styling = getLevelStyling(currentLevel.level);

  if (variant === 'compact') {
    return (
      <div className={cn('flex items-center gap-2', className)} data-cy="player-rank">
        <Badge className={cn('px-2 py-1 text-xs font-semibold', styling.badge, styling.glow)} data-cy="level-badge">
          <Icon className="w-3 h-3 mr-1" />
          Lvl {currentLevel.level}
        </Badge>
        <span className="text-sm font-medium text-muted-foreground truncate" data-cy="level-title">
          {currentLevel.title}
        </span>
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <div className={cn('flex items-center gap-2', className)} data-cy="player-rank">
        <Badge className={cn('px-3 py-1 font-semibold flex items-center gap-1', styling.badge, styling.glow)} data-cy="level-badge">
          <Icon className="w-4 h-4" />
          Lvl {currentLevel.level}
        </Badge>
        <span className="font-medium" data-cy="level-title">{currentLevel.title}</span>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <Card className={cn('border-2', styling.glow, className)}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Icon className={cn('w-6 h-6', styling.icon)} />
              <div>
                <div className="text-sm text-muted-foreground">Level</div>
                <div className="text-2xl font-bold">{currentLevel.level}</div>
              </div>
            </div>
            <Badge className={cn('px-3 py-1 font-semibold', styling.badge)}>
              {currentLevel.title}
            </Badge>
          </div>
          
          {showProgress && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress to next level</span>
                <span>{Math.round(levelProgress.progressPercentage)}%</span>
              </div>
              <Progress value={levelProgress.progressPercentage} className="h-2" data-cy="progress-bar" />
              {levelProgress.nextLevel && (
                <div className="text-xs text-muted-foreground text-center">
                  {levelProgress.xpNeeded.toLocaleString()} XP needed for "{levelProgress.nextLevel.title}"
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  if (variant === 'detailed') {
    return (
      <div className={cn('space-y-4', className)}>
        <div className="flex items-center gap-4">
          <div className={cn('p-3 rounded-full border-2', styling.glow)}>
            <Icon className={cn('w-8 h-8', styling.icon)} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <Badge className={cn('px-4 py-2 text-lg font-bold', styling.badge, styling.glow)}>
                Level {currentLevel.level}
              </Badge>
              <div className="text-xl font-semibold">{currentLevel.title}</div>
            </div>
            <div className="text-sm text-muted-foreground">
              {totalXp.toLocaleString()} Total XP
            </div>
          </div>
        </div>

        {showProgress && (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-medium">Progress to Next Level</span>
              <span className="text-lg font-bold">{Math.round(levelProgress.progressPercentage)}%</span>
            </div>
            <Progress value={levelProgress.progressPercentage} className="h-3" data-cy="progress-bar" />
            {levelProgress.nextLevel ? (
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Next: {levelProgress.nextLevel.title}</span>
                <span>{levelProgress.xpNeeded.toLocaleString()} XP needed</span>
              </div>
            ) : (
              <div className="text-center text-sm text-muted-foreground">
                🎉 Maximum level reached! You are The Human Catalyst! 🎉
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="player-card">
      <div className="player-avatar">...</div>
      <div className="player-info">
        <h3>{profile.display_name || 'Catalyst User'}</h3>
        {/* Render the dynamic, correct data */}
        <p>
          Lvl {currentLevel.level} {currentLevel.title}
        </p>
        <span>{totalXp.toLocaleString()} XP</span>
      </div>
    </div>
  );
};
