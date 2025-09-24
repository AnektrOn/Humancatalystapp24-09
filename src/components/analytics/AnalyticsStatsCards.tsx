import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, Activity, Clock, Target, Zap, Trophy, Users, BookOpen } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  subtitle?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

interface AnalyticsStatsCardsProps {
  stats: StatsCardProps[];
  className?: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon, color, subtitle, trend }) => {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 ${color} rounded-lg`}>
            {icon}
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {subtitle && (
              <p className="text-sm opacity-90">{subtitle}</p>
            )}
            {trend && (
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp 
                  className={`w-3 h-3 ${trend.isPositive ? 'text-green-500' : 'text-red-500'}`} 
                />
                <span className={`text-xs ${trend.isPositive ? 'text-green-500' : 'text-red-500'}`}>
                  {trend.isPositive ? '+' : ''}{trend.value}%
                </span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export const AnalyticsStatsCards: React.FC<AnalyticsStatsCardsProps> = ({ stats, className = '' }) => {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
      {stats.map((stat, index) => (
        <StatsCard key={index} {...stat} />
      ))}
    </div>
  );
};

// Predefined stats configurations
export const createUserStatsCards = (data: {
  totalXP?: number;
  level?: number;
  streak?: number;
  totalMinutes?: number;
  totalVideos?: number;
  totalLessons?: number;
  reachCount?: number;
  habitsCompleted?: number;
}) => {
  const stats: StatsCardProps[] = [];

  if (data.totalXP !== undefined) {
    stats.push({
      title: 'Total XP',
      value: data.totalXP.toLocaleString(),
      icon: <Zap className="h-5 w-5 text-green-500" />,
      color: 'bg-green-500/10',
      subtitle: 'XP Earned'
    });
  }

  if (data.level !== undefined) {
    stats.push({
      title: 'Level',
      value: data.level,
      icon: <Trophy className="h-5 w-5 text-blue-500" />,
      color: 'bg-blue-500/10'
    });
  }

  if (data.streak !== undefined) {
    stats.push({
      title: 'Current Streak',
      value: `${data.streak} days`,
      icon: <Activity className="h-5 w-5 text-orange-500" />,
      color: 'bg-orange-500/10'
    });
  }

  if (data.totalMinutes !== undefined) {
    stats.push({
      title: 'Study Time',
      value: formatTime(data.totalMinutes),
      icon: <Clock className="h-5 w-5 text-purple-500" />,
      color: 'bg-purple-500/10'
    });
  }

  if (data.totalVideos !== undefined) {
    stats.push({
      title: 'Videos Watched',
      value: data.totalVideos,
      icon: <Target className="h-5 w-5 text-red-500" />,
      color: 'bg-red-500/10'
    });
  }

  if (data.totalLessons !== undefined) {
    stats.push({
      title: 'Lessons Completed',
      value: data.totalLessons,
      icon: <BookOpen className="h-5 w-5 text-indigo-500" />,
      color: 'bg-indigo-500/10'
    });
  }

  if (data.reachCount !== undefined) {
    stats.push({
      title: 'Reach',
      value: data.reachCount,
      icon: <Users className="h-5 w-5 text-pink-500" />,
      color: 'bg-pink-500/10'
    });
  }

  if (data.habitsCompleted !== undefined) {
    stats.push({
      title: 'Habits Completed',
      value: data.habitsCompleted,
      icon: <Target className="h-5 w-5 text-emerald-500" />,
      color: 'bg-emerald-500/10'
    });
  }

  return stats;
};

// Time formatting utility
export const formatTime = (minutes: number): string => {
  if (minutes < 60) {
    return `${Math.round(minutes)}m`;
  } else if (minutes < 1440) { // Less than 24 hours
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);
    return `${hours}h ${remainingMinutes}m`;
  } else {
    const days = Math.floor(minutes / 1440);
    const hours = Math.floor((minutes % 1440) / 60);
    return `${days}d ${hours}h`;
  }
};

// Relative time formatting utility
export const formatRelativeTime = (timestamp: string | Date): string => {
  const now = new Date();
  const time = new Date(timestamp);
  const diffInHours = Math.floor((now.getTime() - time.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours < 1) return 'Just now';
  if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
};

export default AnalyticsStatsCards;
