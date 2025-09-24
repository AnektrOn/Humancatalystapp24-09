import React from 'react';
import { Zap, Star, TrendingUp } from 'lucide-react';

interface CatalystEngineProps {
  userStats: any;
  userData: any;
}

export default function CatalystEngine({ userStats, userData }: CatalystEngineProps) {
  const xp = userStats?.xp || 0;
  const level = userStats?.level || 1;
  const title = userStats?.title || 'Novice';
  const xpToNext = userStats?.xpToNext || 100;
  
  // Calculate level progress percentage
  const currentLevelXP = (level - 1) * 100;
  const nextLevelXP = level * 100;
  const progressInLevel = xp - currentLevelXP;
  const progressPercentage = (progressInLevel / 100) * 100;

  return (
    <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
          <Zap className="w-5 h-5 text-yellow-300" />
        </div>
        <div>
          <h3 className="font-semibold">Catalyst Engine</h3>
          <p className="text-sm text-blue-100">Your Power Level</p>
        </div>
      </div>

      {/* Level Display */}
      <div className="text-center mb-6">
        <div className="text-4xl font-bold mb-2">
          Level {level}
        </div>
        <div className="text-lg text-blue-100 mb-4">
          {title}
        </div>
        
        {/* Progress Bar */}
        <div className="relative">
          <div className="w-full bg-white/20 rounded-full h-3 mb-2">
            <div 
              className="bg-gradient-to-r from-yellow-400 to-orange-400 h-3 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(progressPercentage, 100)}%` }}
            />
          </div>
          <div className="text-sm text-blue-100">
            {progressInLevel} / 100 XP
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center">
          <div className="text-xl font-bold">{xp.toLocaleString()}</div>
          <div className="text-xs text-blue-100">Total XP</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold">{xpToNext}</div>
          <div className="text-xs text-blue-100">XP to Next</div>
        </div>
      </div>

      {/* Power Orb Visual */}
      <div className="flex justify-center mt-4">
        <div className="relative">
          <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center animate-pulse">
            <Star className="w-6 h-6 text-white" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full animate-ping opacity-20"></div>
        </div>
      </div>
    </div>
  );
}