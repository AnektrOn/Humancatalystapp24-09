import React from 'react';
import { Star, Trophy, Award } from 'lucide-react';

interface AchievementShowcaseProps {
  userData: any;
}

export default function AchievementShowcase({ userData }: AchievementShowcaseProps) {
  const achievementsUnlocked = userData?.progress?.achievements_unlocked || [];
  const totalAchievements = achievementsUnlocked.length;

  // Mock recent achievements (you can replace with real achievement data)
  const recentAchievements = [
    { id: 1, name: 'First Steps', icon: '🎯', rarity: 'common', earnedAt: '2 days ago' },
    { id: 2, name: 'Quick Learner', icon: '⚡', rarity: 'rare', earnedAt: '1 week ago' },
    { id: 3, name: 'Streak Master', icon: '🔥', rarity: 'epic', earnedAt: '2 weeks ago' }
  ].slice(0, Math.min(3, totalAchievements));

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-600 bg-gray-100';
      case 'rare': return 'text-blue-600 bg-blue-100';
      case 'epic': return 'text-purple-600 bg-purple-100';
      case 'legendary': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
          <Trophy className="w-5 h-5 text-yellow-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-800">Achievements</h3>
          <p className="text-sm text-gray-600">Recent Unlocks</p>
        </div>
      </div>

      {/* Achievement Count */}
      <div className="text-center mb-6">
        <div className="text-3xl font-bold text-gray-800 mb-1">
          {totalAchievements}
        </div>
        <div className="text-sm text-gray-600">
          Achievements Earned
        </div>
      </div>

      {/* Recent Achievements */}
      {recentAchievements.length > 0 ? (
        <div className="space-y-3">
          {recentAchievements.map((achievement) => (
            <div key={achievement.id} className="flex items-center gap-3 p-3 bg-white/50 rounded-lg">
              <div className="text-2xl">
                {achievement.icon}
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-800">
                  {achievement.name}
                </div>
                <div className="text-xs text-gray-500">
                  {achievement.earnedAt}
                </div>
              </div>
              <div className={`px-2 py-1 rounded-full text-xs font-medium ${getRarityColor(achievement.rarity)}`}>
                {achievement.rarity}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6">
          <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <div className="text-sm text-gray-500">
            Complete activities to earn your first achievement!
          </div>
        </div>
      )}

      {/* Next Achievement Preview */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="text-xs text-gray-600 mb-2">Next Achievement</div>
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-700">Habit Builder</span>
        </div>
        <div className="text-xs text-gray-500 mt-1">
          Complete 7 days of habits
        </div>
      </div>
    </div>
  );
}
