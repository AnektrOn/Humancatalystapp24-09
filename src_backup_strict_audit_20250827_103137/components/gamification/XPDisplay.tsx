import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ProgressBar, CircularProgress } from '@/components/ui/loading';
import { Trophy, Star, Zap, Target } from 'lucide-react';
import { cn } from '@/lib/utils';

interface XPDisplayProps {
  currentXP: number;
  level: number;
  xpToNextLevel: number;
  totalXP: number;
  className?: string;
}

const levelNames = [
  'Ignition', 'Spark', 'Flame', 'Blaze', 'Inferno',
  'Nova', 'Supernova', 'Pulsar', 'Quasar', 'Cosmos',
  'Galaxy', 'Universe', 'Multiverse', 'Omniverse', 'Infinity'
];

const levelColors = [
  'bg-gray-500', 'bg-green-500', 'bg-blue-500', 'bg-purple-500', 'bg-pink-500',
  'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-lime-500', 'bg-emerald-500',
  'bg-teal-500', 'bg-cyan-500', 'bg-indigo-500', 'bg-violet-500', 'bg-fuchsia-500'
];

export const XPDisplay: React.FC<XPDisplayProps> = ({
  currentXP,
  level,
  xpToNextLevel,
  totalXP,
  className
}) => {
  const levelName = levelNames[Math.min(level - 1, levelNames.length - 1)];
  const levelColor = levelColors[Math.min(level - 1, levelColors.length - 1)];
  const progress = ((currentXP - (level - 1) * 1000) / 1000) * 100;

  return (
    <Card className={cn("glass-card", className)}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", levelColor)}>
              <Trophy className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Level {level}</h3>
              <p className="text-sm text-muted-foreground">{levelName}</p>
            </div>
          </div>
          <CircularProgress progress={progress} size={50} />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span>Progress to Level {level + 1}</span>
            <span className="font-medium">{Math.round(progress)}%</span>
          </div>
          <ProgressBar progress={progress} />
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-yellow-500" />
              <span>Current XP: {currentXP.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-blue-500" />
              <span>Next Level: {xpToNextLevel} XP</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-purple-500" />
            <span className="text-sm">Total XP Earned: {totalXP.toLocaleString()}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}; 