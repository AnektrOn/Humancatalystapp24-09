import React from 'react';
import { Sparkles } from 'lucide-react';

interface AchievementCelebrationProps {
  visible: boolean;
}

export const AchievementCelebration: React.FC<AchievementCelebrationProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center">
      <div className="relative">
        <div className="text-6xl animate-bounce">🎉</div>
        <div className="absolute inset-0 animate-ping">
          <Sparkles className="w-16 h-16 text-yellow-500" />
        </div>
        <div className="mt-4 text-center">
          <h3 className="text-2xl font-bold text-yellow-600 animate-pulse">Achievement Unlocked!</h3>
          <p className="text-lg text-yellow-500">Perfect Boss Battle Score!</p>
        </div>
      </div>
    </div>
  );
};