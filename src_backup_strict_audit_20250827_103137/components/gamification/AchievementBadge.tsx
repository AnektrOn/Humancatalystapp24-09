import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Trophy, 
  Star, 
  Target, 
  Zap, 
  BookOpen, 
  Brain, 
  Clock, 
  Flame,
  Crown,
  Award,
  Medal,
  Gem
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  type: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  unlocked: boolean;
  unlockedAt?: Date;
  progress?: number;
  maxProgress?: number;
}

interface AchievementBadgeProps {
  achievement: Achievement;
  className?: string;
  showProgress?: boolean;
  onClick?: () => void;
}

const achievementStyles = {
  bronze: {
    bg: 'bg-amber-100 dark:bg-amber-900/20',
    border: 'border-amber-200 dark:border-amber-800',
    text: 'text-amber-800 dark:text-amber-200',
    icon: 'text-amber-600'
  },
  silver: {
    bg: 'bg-gray-100 dark:bg-gray-900/20',
    border: 'border-gray-200 dark:border-gray-800',
    text: 'text-gray-800 dark:text-gray-200',
    icon: 'text-gray-600'
  },
  gold: {
    bg: 'bg-yellow-100 dark:bg-yellow-900/20',
    border: 'border-yellow-200 dark:border-yellow-800',
    text: 'text-yellow-800 dark:text-yellow-200',
    icon: 'text-yellow-600'
  },
  platinum: {
    bg: 'bg-blue-100 dark:bg-blue-900/20',
    border: 'border-blue-200 dark:border-blue-800',
    text: 'text-blue-800 dark:text-blue-200',
    icon: 'text-blue-600'
  },
  diamond: {
    bg: 'bg-purple-100 dark:bg-purple-900/20',
    border: 'border-purple-200 dark:border-purple-800',
    text: 'text-purple-800 dark:text-purple-200',
    icon: 'text-purple-600'
  }
};

export const AchievementBadge: React.FC<AchievementBadgeProps> = ({
  achievement,
  className,
  showProgress = false,
  onClick
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const styles = achievementStyles[achievement.type];

  return (
    <Card
      className={cn(
        "glass-card cursor-pointer transition-all duration-300",
        achievement.unlocked ? styles.bg : "bg-muted/50",
        achievement.unlocked ? styles.border : "border-muted",
        isHovered && achievement.unlocked && "scale-105 shadow-lg",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300",
            achievement.unlocked ? styles.bg : "bg-muted",
            isHovered && achievement.unlocked && "scale-110"
          )}>
            <achievement.icon className={cn(
              "h-6 w-6",
              achievement.unlocked ? styles.icon : "text-muted-foreground"
            )} />
          </div>
          
          <div className="flex-1">
            <h3 className={cn(
              "font-semibold text-sm",
              achievement.unlocked ? styles.text : "text-muted-foreground"
            )}>
              {achievement.title}
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              {achievement.description}
            </p>
            
            {showProgress && achievement.progress !== undefined && (
              <div className="mt-2">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Progress</span>
                  <span>{achievement.progress}/{achievement.maxProgress}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-1">
                  <div 
                    className="bg-primary h-1 rounded-full transition-all duration-500"
                    style={{ 
                      width: `${Math.min(100, (achievement.progress / (achievement.maxProgress || 1)) * 100)}%` 
                    }}
                  />
                </div>
              </div>
            )}
            
            {achievement.unlocked && achievement.unlockedAt && (
              <p className="text-xs text-muted-foreground mt-1">
                Unlocked {achievement.unlockedAt.toLocaleDateString()}
              </p>
            )}
          </div>
          
          {achievement.unlocked && (
            <Badge variant="outline" className={cn("text-xs", styles.text, styles.border)}>
              {achievement.type.toUpperCase()}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

// Achievement grid component
export const AchievementGrid: React.FC<{ achievements: Achievement[] }> = ({ achievements }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {achievements.map((achievement) => (
        <AchievementBadge
          key={achievement.id}
          achievement={achievement}
          showProgress={true}
        />
      ))}
    </div>
  );
};

// Predefined achievements
export const defaultAchievements: Achievement[] = [
  {
    id: 'first-course',
    title: 'First Steps',
    description: 'Complete your first course',
    icon: BookOpen,
    type: 'bronze',
    unlocked: false
  },
  {
    id: 'course-master',
    title: 'Course Master',
    description: 'Complete 10 courses',
    icon: Crown,
    type: 'gold',
    unlocked: false,
    progress: 0,
    maxProgress: 10
  },
  {
    id: 'quiz-champion',
    title: 'Quiz Champion',
    description: 'Score 100% on 5 quizzes',
    icon: Brain,
    type: 'silver',
    unlocked: false,
    progress: 0,
    maxProgress: 5
  },
  {
    id: 'streak-master',
    title: 'Streak Master',
    description: 'Maintain a 7-day learning streak',
    icon: Flame,
    type: 'platinum',
    unlocked: false
  },
  {
    id: 'xp-collector',
    title: 'XP Collector',
    description: 'Earn 10,000 total XP',
    icon: Zap,
    type: 'diamond',
    unlocked: false,
    progress: 0,
    maxProgress: 10000
  },
  {
    id: 'speed-learner',
    title: 'Speed Learner',
    description: 'Complete 3 lessons in one day',
    icon: Clock,
    type: 'bronze',
    unlocked: false
  }
]; 