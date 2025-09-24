
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Trophy, Star, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AchievementToastProps {
  title: string;
  description: string;
  type: 'streak' | 'level' | 'milestone';
  visible: boolean;
  onClose: () => void;
}

export const AchievementToast: React.FC<AchievementToastProps> = ({
  title,
  description,
  type,
  visible,
  onClose,
}) => {
  const getIcon = () => {
    switch (type) {
      case 'streak':
        return <Flame className="h-6 w-6 text-orange-500" />;
      case 'level':
        return <Star className="h-6 w-6 text-yellow-500" />;
      case 'milestone':
        return <Trophy className="h-6 w-6 text-purple-500" />;
      default:
        return <Trophy className="h-6 w-6 text-purple-500" />;
    }
  };

  const getBgGradient = () => {
    switch (type) {
      case 'streak':
        return 'from-orange-500 to-red-500';
      case 'level':
        return 'from-yellow-500 to-orange-500';
      case 'milestone':
        return 'from-purple-500 to-pink-500';
      default:
        return 'from-purple-500 to-pink-500';
    }
  };

  if (!visible) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-fade-in">
      <Card className={cn(
        "bg-gradient-to-r text-white border-0 shadow-2xl transform animate-scale-in max-w-sm",
        getBgGradient()
      )}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            {getIcon()}
            <div className="flex-1">
              <h4 className="font-bold text-lg">{title}</h4>
              <p className="text-sm opacity-90">{description}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white/70 hover:text-white text-xl leading-none"
            >
              ×
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
