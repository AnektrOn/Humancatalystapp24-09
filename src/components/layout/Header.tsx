// src/components/layout/Header.tsx
import React, { useMemo } from 'react';
import { useDashboard } from '../../contexts/DashboardContext';
import { calculateLevelFromXp } from '../../utils/levelUtils';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Flame, Zap, Target, Award, Play, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const HeaderComponent = () => {
  const { profile, progress, videosWatched, habitsDone, loading } = useDashboard();

  if (loading || !profile || !progress) {
    return (
      <div className="header-loading animate-pulse mb-6">
        <div className="flex justify-between items-start">
          <div>
            <div className="h-8 bg-gray-200 rounded w-64 mb-4" />
            <div className="flex items-center gap-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-40">
                  <div className="h-3 bg-gray-200 rounded mb-2" />
                  <div className="h-2 bg-gray-200 rounded" />
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="text-center">
                <div className="h-8 bg-gray-200 rounded w-16 mb-1" />
                <div className="h-3 bg-gray-200 rounded w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Memoize expensive calculations to prevent unnecessary re-renders
  const headerData = useMemo(() => {
    const totalXp = progress.total_xp || 0;
    const currentLevel = calculateLevelFromXp(totalXp);
    const username = (profile as any).username || profile.display_name || profile.email?.split('@')[0] || 'Catalyst User';
    
    // Calculate progress stats
    const lessonsCompleted = progress.lessons_completed?.length || 0;
    const chaptersCompleted = progress.chapters_completed?.length || 0;
    const coursesCompleted = progress.courses_completed?.length || 0;
    const dailyStreak = progress.daily_streak || 0;
    
    // Static totals (could be made dynamic later)
    const totalLessons = 50;
    const totalChapters = 25;
    const totalCourses = 10;
    
    // Calculate progress percentages
    const lessonsProgress = totalLessons > 0 ? (lessonsCompleted / totalLessons) * 100 : 0;
    const chaptersProgress = totalChapters > 0 ? (chaptersCompleted / totalChapters) * 100 : 0;
    const coursesProgress = totalCourses > 0 ? (coursesCompleted / totalCourses) * 100 : 0;
    
    // Calculate level progress
    const nextLevelXP = currentLevel.level < 50 ? (currentLevel.level + 1) * 1000 : totalXp;
    const currentLevelXP = currentLevel.level * 1000;
    const levelProgress = nextLevelXP > currentLevelXP ? 
      ((totalXp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100 : 100;

    return {
      totalXp,
      currentLevel,
      username,
      lessonsCompleted,
      chaptersCompleted,
      coursesCompleted,
      dailyStreak,
      totalLessons,
      totalChapters,
      totalCourses,
      lessonsProgress,
      chaptersProgress,
      coursesProgress,
      levelProgress
    };
  }, [profile, progress]);

  const {
    totalXp,
    currentLevel,
    username,
    lessonsCompleted,
    chaptersCompleted,
    coursesCompleted,
    dailyStreak,
    totalLessons,
    totalChapters,
    totalCourses,
    lessonsProgress,
    chaptersProgress,
    coursesProgress,
    levelProgress
  } = headerData;

  return (
    <header className="main-header mb-6">
      <div className="flex justify-between items-start">
        <div className="welcome-message">
          <div className="flex items-center gap-4 mb-4">
            <h2 className="text-4xl font-light">Welcome, {username}</h2>
            <Badge 
              className={cn(
                'px-3 py-1 font-semibold flex items-center gap-1',
                currentLevel.level >= 40 ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white' :
                currentLevel.level >= 20 ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white' :
                currentLevel.level >= 10 ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' :
                'bg-gradient-to-r from-slate-500 to-slate-600 text-white'
              )}
            >
              <Zap className="w-4 h-4" />
              Level {currentLevel.level} • {currentLevel.title}
            </Badge>
          </div>
          
          <div className="flex items-center gap-8">
            <div className="w-40">
              <div className="flex justify-between items-center text-sm mb-1 text-muted-foreground">
                <span>Lessons</span>
                <span className="font-semibold text-foreground">{lessonsCompleted}/{totalLessons}</span>
              </div>
              <Progress value={lessonsProgress} className="h-1.5 bg-zinc-200" />
            </div>
            
            <div className="w-40">
              <div className="flex justify-between items-center text-sm mb-1 text-muted-foreground">
                <span>Chapters</span>
                <span className="font-semibold text-foreground">{chaptersCompleted}/{totalChapters}</span>
              </div>
              <Progress value={chaptersProgress} className="h-1.5 bg-zinc-200" />
            </div>
            
            <div className="w-40">
              <div className="flex justify-between items-center text-sm mb-1 text-muted-foreground">
                <span>Courses</span>
                <span className="font-semibold text-foreground">{coursesCompleted}/{totalCourses}</span>
              </div>
              <Progress value={coursesProgress} className="h-1.5 bg-zinc-200" />
            </div>
            
            <div className="w-40">
              <div className="flex justify-between items-center text-sm mb-1 text-muted-foreground">
                <span>Level Progress</span>
                <span className="font-semibold text-foreground">{Math.round(levelProgress)}%</span>
              </div>
              <Progress value={levelProgress} className="h-1.5 bg-zinc-200" />
            </div>
          </div>
        </div>
        
        <div className="core-stats flex items-center gap-8 text-center">
          <div className="stat-item">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Target className="w-4 h-4 text-primary" />
            </div>
            <p className="text-3xl font-semibold">{currentLevel.level}</p>
            <p className="text-sm text-zinc-400">Level</p>
          </div>
          
          <div className="stat-item">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Flame className={cn('w-4 h-4', dailyStreak > 0 ? 'text-orange-500' : 'text-gray-400')} />
            </div>
            <p className="text-3xl font-semibold">{dailyStreak}</p>
            <p className="text-sm text-zinc-400">Day Streak</p>
          </div>
          
          <div className="stat-item">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Play className="w-4 h-4 text-green-500" />
            </div>
            <p className="text-3xl font-semibold">{videosWatched}</p>
            <p className="text-sm text-zinc-400">Videos Watched</p>
          </div>
          
          <div className="stat-item">
            <div className="flex items-center justify-center gap-1 mb-1">
              <CheckCircle className="w-4 h-4 text-accent" />
            </div>
            <p className="text-3xl font-semibold">{habitsDone}</p>
            <p className="text-sm text-zinc-400">Habits Done</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export const Header = React.memo(HeaderComponent);